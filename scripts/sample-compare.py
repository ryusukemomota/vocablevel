"""
Before/after sample comparison for words.json.

    python3 scripts/sample-compare.py --before OLD.json --after NEW.json \
        [--drops /tmp/vocablevel-src/drops.json] [--out scripts/data/sample-compare.md]

Draws 30 random words per level (seed 42) from the new file and 20 dropped
words per level-range of the old file, with the drop reason.
"""
import argparse
import json
import random


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--before', required=True)
    ap.add_argument('--after', required=True)
    ap.add_argument('--drops', default='/tmp/vocablevel-src/drops.json')
    ap.add_argument('--out', default='scripts/data/sample-compare.md')
    a = ap.parse_args()
    before = {r['word']: r for r in json.load(open(a.before, encoding='utf-8'))}
    after = json.load(open(a.after, encoding='utf-8'))
    try:
        drops = json.load(open(a.drops, encoding='utf-8'))
    except OSError:
        drops = {}
    rng = random.Random(42)
    L = ['# Sample comparison (seed 42)', '']
    for lvl in range(1, 13):
        rows = [r for r in after if r['level'] == lvl]
        L += [f'## Level {lvl} ({len(rows)} words)', '', '| word | old | new |', '|---|---|---|']
        for r in sorted(rng.sample(rows, min(30, len(rows))), key=lambda r: r['word']):
            old = before[r['word']]['meaning'] if r['word'] in before else '(not in old)'
            L.append(f"| {r['word']} | {old} | {r['meaning']} |")
        L.append('')
    kept = {r['word'] for r in after}
    L += ['## Dropped words (old level range -> reason)', '']
    for lo, hi in ((1, 4), (5, 8), (9, 12)):
        gone = sorted(w for w, r in before.items() if lo <= r['level'] <= hi and w not in kept)
        L += [f'### Old levels {lo}-{hi}: {len(gone)} dropped', '', '| word | old meaning | reason |', '|---|---|---|']
        for w in sorted(rng.sample(gone, min(20, len(gone)))):
            L.append(f"| {w} | {before[w]['meaning']} | {drops.get(w, 'n/a')} |")
        L.append('')
    open(a.out, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f'wrote {a.out}')


if __name__ == '__main__':
    main()
