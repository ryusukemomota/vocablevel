"""
Build vocabulary data v3: JMdict_e (priority-aware scoring) + Norvig frequency list.

Usage (from repo root):
    python3 scripts/build-vocabulary-v3.py [--cache DIR] [--out PATH] [--threshold N]

Standard library only. Deterministic. Downloads sources into --cache
(default /tmp/vocablevel-src). Words without a good translation are dropped
instead of keeping a poor one. See scripts/data/meaning-overrides.json.
"""
import argparse
import gzip
import json
import os
import re
import shutil
import urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict

JMDICT_URL = "http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz"
FREQ_URL = "https://norvig.com/ngrams/count_1w.txt"
MAX_RANK = 40000
MAX_LEVELS = 12
MAX_MEANING_LEN = 10
# Quality gate: every non-override candidate must be a strong-priority entry (news1/ichi1/spec1/gai1)
# whose first gloss is the word. Weaker candidates produced archaic or unrelated meanings.
STRICT_RANK = 40000
XML_LANG = '{http://www.w3.org/XML/1998/namespace}lang'

# v2 exclusions (Japanese loanwords) and stopword-style words.
EXCLUDE_WORDS = {
    'anime', 'manga', 'karate', 'judo', 'sumo', 'sake', 'tofu', 'ramen',
    'sushi', 'tempura', 'wasabi', 'samurai', 'ninja', 'geisha', 'kimono',
    'tsunami', 'kaizen', 'origami', 'bonsai', 'futon', 'emoji',
    'otaku', 'sensei', 'dojo', 'shogun', 'haiku', 'zen', 'shinto',
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had',
    'her', 'was', 'one', 'our', 'out', 'has', 'his', 'how', 'its', 'may',
    'who', 'did', 'got', 'let', 'say', 'she', 'too', 'use',
}
BAD_MISC = ('archaism', 'obsolete', 'slang', 'vulgar', 'derogatory',
            'colloquial', 'historical', 'rare', 'obscure', 'jocular',
            'poetical', 'familiar', 'dated', 'abbreviation', 'onomatopoeic',
            'sensitive', 'euphemistic', 'children')
HONORIFIC_MISC = ('honorific', 'humble', 'polite')
PRI_STRONG = ('news1', 'ichi1', 'spec1', 'gai1')
KATAKANA_ONLY = re.compile(r'^[ァ-ヺー・]+$')
LATIN_GREEK = re.compile(r'[A-Za-zΑ-Ωα-ω0-9０-９Ａ-Ｚａ-ｚ]')
ARTICLES = ('to ', 'a ', 'an ', 'the ')


def download(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return
    print(f"Downloading {url} ...")
    req = urllib.request.Request(url, headers={'User-Agent': 'vocablevel-build'})
    with urllib.request.urlopen(req, timeout=120) as r, open(dest + '.tmp', 'wb') as f:
        shutil.copyfileobj(r, f)
    os.replace(dest + '.tmp', dest)


def prepare_sources(cache):
    os.makedirs(cache, exist_ok=True)
    gz = os.path.join(cache, 'JMdict_e.gz')
    xml = os.path.join(cache, 'JMdict_e')
    freq = os.path.join(cache, 'count_1w.txt')
    if not (os.path.exists(xml) and os.path.getsize(xml) > 0):
        download(JMDICT_URL, gz)
        with gzip.open(gz, 'rb') as src, open(xml + '.tmp', 'wb') as dst:
            shutil.copyfileobj(src, dst)
        os.replace(xml + '.tmp', xml)
    download(FREQ_URL, freq)
    return xml, freq


def load_frequency(path):
    freq = {}
    rank = 0
    with open(path, 'r', encoding='utf-8') as f:
        for line in f:
            parts = line.strip().split('\t')
            if len(parts) < 2:
                continue
            w = parts[0].lower()
            if re.match(r'^[a-z]+$', w) and len(w) >= 3 and w not in freq:
                rank += 1
                freq[w] = rank
    return freq


def pos_of(texts):
    pos = ''
    for t in texts:
        t = t.lower()
        if 'noun' in t:
            pos = 'noun'
        elif 'verb' in t:
            pos = 'verb'
        elif 'adjective' in t or 'adjectival' in t:
            pos = 'adjective'
        elif 'adverb' in t:
            pos = 'adverb'
    return pos


def parse_jmdict(path, freq):
    """Return {english word: {japanese: candidate dict}} keeping best score per form."""
    cands = defaultdict(dict)
    for _, elem in ET.iterparse(path, events=('end',)):
        if elem.tag != 'entry':
            continue
        kebs = []
        for k in elem.findall('k_ele'):
            kebs.append((k.findtext('keb'),
                         [p.text for p in k.findall('ke_pri')],
                         [i.text for i in k.findall('ke_inf')]))
        rebs = [(r.findtext('reb'), [p.text for p in r.findall('re_pri')])
                for r in elem.findall('r_ele')]
        if not rebs:
            elem.clear()
            continue
        all_pri = [p for _, ps, _ in kebs for p in ps] + [p for _, ps in rebs for p in ps]
        for si, sense in enumerate(elem.findall('sense')):
            pos_texts = [p.text or '' for p in sense.findall('pos')]
            if any('proper noun' in t.lower() for t in pos_texts):
                continue
            misc = ' '.join((m.text or '').lower() for m in sense.findall('misc'))
            usually_kana = 'usually written using kana' in misc
            glosses = [g for g in sense.findall('gloss')
                       if g.get(XML_LANG, 'eng') == 'eng' and g.text]
            for gi, g in enumerate(glosses):
                eng = g.text.strip().lower()
                for a in ARTICLES:
                    if eng.startswith(a):
                        eng = eng[len(a):]
                        break
                if not re.match(r'^[a-z]{3,}$', eng) or eng not in freq:
                    continue
                # choose Japanese form
                form = None
                if kebs and not usually_kana:
                    pri = [k for k in kebs if k[1]]
                    clean = [k for k in kebs if not k[2]]
                    form = (pri or clean or [None])[0]
                    form = form[0] if form else None
                if form is None:
                    pri = [r for r in rebs if r[1]]
                    form = (pri or rebs)[0][0]
                score = 0
                if all_pri:
                    score += 5
                    if any(p in PRI_STRONG for p in all_pri):
                        score += 3
                if gi == 0:
                    score += 3
                if len(glosses) == 1:
                    score += 2
                score -= si
                if any(b in misc for b in BAD_MISC):
                    score -= 10
                if any(h in misc for h in HONORIFIC_MISC):
                    score -= 10
                c = cands[eng].get(form)
                if c is None or score > c['score']:
                    cands[eng][form] = {'meaning': form, 'score': score,
                                        'pos': pos_of(pos_texts) or 'noun',
                                        'strong': any(p in PRI_STRONG for p in all_pri) and gi == 0 and si == 0}
        elem.clear()
    return cands


def reject_reason(c):
    m = c['meaning']
    if len(m) > MAX_MEANING_LEN:
        return 'too_long'
    if LATIN_GREEK.search(m):
        return 'latin_greek'
    if KATAKANA_ONLY.match(m):
        return 'katakana_only'
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache', default='/tmp/vocablevel-src')
    ap.add_argument('--out', default='data/vocabulary/words.json')
    ap.add_argument('--threshold', type=int, default=8)
    ap.add_argument('--overrides', default='scripts/data/meaning-overrides.json')
    ap.add_argument('--report', default='scripts/data/last-build-report.txt')
    args = ap.parse_args()

    xml, freqp = prepare_sources(args.cache)
    freq = load_frequency(freqp)
    print(f"Frequency words: {len(freq)}")
    cands = parse_jmdict(xml, freq)
    print(f"English words with candidates: {len(cands)}")
    with open(args.overrides, encoding='utf-8') as f:
        overrides = {k.lower(): v for k, v in json.load(f).items() if not k.startswith('_')}

    reasons = defaultdict(list)
    chosen = []  # (rank, word, ranked candidate list)
    for w, rank in sorted(freq.items(), key=lambda x: x[1]):
        if rank > MAX_RANK:
            break
        if w in overrides:
            if overrides[w] is None:
                reasons['override_excluded'].append(w)
                continue
            pos = 'noun'
            for c in cands.get(w, {}).values():
                pos = c['pos']
                break
            chosen.append((rank, w, [{'meaning': overrides[w], 'score': 99, 'pos': pos}], True))
            continue
        if w in EXCLUDE_WORDS:
            reasons['stopword_or_loanword'].append(w)
            continue
        if w not in cands:
            reasons['no_jmdict_entry'].append(w)
            continue
        ok = []
        rr = set()
        for c in cands[w].values():
            r = reject_reason(c)
            if r:
                rr.add(r)
            else:
                ok.append(c)
        ok.sort(key=lambda c: (-c['score'], c['meaning']))
        good = [c for c in ok if c['score'] >= args.threshold]
        if rank <= STRICT_RANK:
            good = [c for c in good if c['strong']]
        if not good:
            reasons['low_score' if ok else ('rejected_' + sorted(rr)[0])].append(w)
            continue
        chosen.append((rank, w, good, False))
    print(f"Candidates passing score/filters: {len(chosen)}")

    used = set()
    final = []
    for rank, w, good, is_ov in chosen:
        pick = None
        for c in good:
            if c['meaning'] not in used:
                pick = c
                break
        if pick is None:
            reasons['duplicate_meaning'].append(w)
            continue
        used.add(pick['meaning'])
        final.append((rank, w, pick))
    print(f"After unique-meaning rule: {len(final)}")

    n = len(final)
    per, extra = divmod(n, MAX_LEVELS)
    # first `extra` levels get one more word, so level sizes differ by at most 1
    bounds = []
    acc = 0
    for l in range(MAX_LEVELS):
        acc += per + (1 if l < extra else 0)
        bounds.append(acc)
    out = []
    for i, (rank, w, c) in enumerate(final):
        level = next(l + 1 for l, b in enumerate(bounds) if i < b)
        category = 'daily'
        if level >= 7:
            category = 'academic'
        elif level >= 4 and c['pos'] in ('noun', 'verb'):
            category = 'business' if i % 5 == 0 else 'daily'
        out.append({'word': w, 'meaning': c['meaning'], 'level': level,
                    'category': category, 'partOfSpeech': c['pos']})

    counts = defaultdict(int)
    for r in out:
        counts[r['level']] += 1
    os.makedirs(os.path.dirname(args.out) or '.', exist_ok=True)
    with open(args.out, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False)

    drops = {w: r for r, ws in reasons.items() for w in ws}
    with open(os.path.join(args.cache, 'drops.json'), 'w', encoding='utf-8') as f:
        json.dump(drops, f, ensure_ascii=False)

    lines = [f"threshold={args.threshold} max_rank={MAX_RANK}", f"total={n}"]
    lines += [f"level {l}: {counts[l]}" for l in sorted(counts)]
    lines.append("drops by reason (rank<=%d):" % MAX_RANK)
    lines += [f"  {r}: {len(ws)}" for r, ws in sorted(reasons.items())]
    by_word = {r['word']: r['meaning'] for r in out}
    lines.append("problem examples:")
    for w in ['information', 'see', 'now', 'page', 'can', 'free', 'corrupt',
              'damned', 'affected', 'trips', 'chi', 'wording']:
        lines.append(f"  {w}: {by_word.get(w, '(excluded: ' + drops.get(w, 'not in range') + ')')}")
    os.makedirs(os.path.dirname(args.report), exist_ok=True)
    with open(args.report, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')
    print('\n'.join(lines))
    print(f"Saved to {args.out}")


if __name__ == '__main__':
    main()
