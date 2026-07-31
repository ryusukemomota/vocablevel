"""
Build vocabulary data v2: JMdict + Google frequency data.
- Only include words that appear in English frequency list
- Level assignment based on frequency rank
- Filter out non-standard words
"""

import xml.etree.ElementTree as ET
import json
import re
from collections import defaultdict

JMDICT_PATH = "/tmp/JMdict_e"
FREQ_PATH = "/tmp/count_1w.txt"
OUTPUT_PATH = "data/vocabulary/words.json"
TARGET_PER_LEVEL = 1000
MAX_LEVELS = 12

# Words to exclude (Japanese loanwords, abbreviations, etc.)
EXCLUDE_PATTERNS = [
    r'^[a-z]{1,2}$',  # Too short (1-2 chars)
    r'^\d',           # Starts with number
]

EXCLUDE_WORDS = {
    'anime', 'manga', 'karate', 'judo', 'sumo', 'sake', 'tofu', 'ramen',
    'sushi', 'tempura', 'wasabi', 'samurai', 'ninja', 'geisha', 'kimono',
    'tsunami', 'kaizen', 'origami', 'bonsai', 'futon', 'emoji',
    'otaku', 'sensei', 'dojo', 'shogun', 'haiku', 'zen', 'shinto',
    # Common non-vocabulary words
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had',
    'her', 'was', 'one', 'our', 'out', 'has', 'his', 'how', 'its', 'may',
    'who', 'did', 'got', 'let', 'say', 'she', 'too', 'use',
}


def load_frequency_data(path):
    """Load word frequency ranks from Norvig's data."""
    print("Loading frequency data...")
    freq = {}
    rank = 0
    with open(path, 'r') as f:
        for line in f:
            parts = line.strip().split('\t')
            if len(parts) >= 2:
                word = parts[0].lower()
                if re.match(r'^[a-z]+$', word) and len(word) >= 3:
                    rank += 1
                    freq[word] = rank
    print(f"  Loaded {len(freq)} words with frequency ranks")
    return freq


def parse_jmdict(path):
    """Parse JMdict XML and extract English single-word entries with Japanese glosses."""
    print("Parsing JMdict XML...")
    entries = []
    context = ET.iterparse(path, events=('end',))
    
    for event, elem in context:
        if elem.tag != 'entry':
            continue
        
        keb = elem.find('.//keb')
        reb = elem.find('.//reb')
        japanese = keb.text if keb is not None else (reb.text if reb is not None else None)
        
        if not japanese:
            elem.clear()
            continue
        
        senses = elem.findall('.//sense')
        for sense in senses:
            pos_elements = sense.findall('pos')
            pos = ''
            for p in pos_elements:
                t = p.text or ''
                if 'noun' in t.lower(): pos = 'noun'
                elif 'verb' in t.lower(): pos = 'verb'
                elif 'adjective' in t.lower(): pos = 'adjective'
                elif 'adverb' in t.lower(): pos = 'adverb'
            
            glosses = sense.findall('gloss')
            for gloss in glosses:
                if gloss.get('{http://www.w3.org/XML/1998/namespace}lang', 'eng') != 'eng':
                    continue
                eng = gloss.text
                if not eng:
                    continue
                eng_clean = eng.strip().lower()
                if ' ' in eng_clean or not re.match(r'^[a-z]+$', eng_clean):
                    continue
                if len(eng_clean) < 3 or len(eng_clean) > 18:
                    continue
                
                entries.append({
                    'word': eng_clean,
                    'meaning': japanese,
                    'pos': pos or 'noun',
                })
        elem.clear()
    
    print(f"  Extracted {len(entries)} raw entries")
    return entries


def filter_and_rank(entries, freq_data):
    """Filter entries to only include words in frequency list, rank by frequency."""
    # Deduplicate: keep first meaning for each English word
    seen = {}
    for e in entries:
        w = e['word']
        if w in EXCLUDE_WORDS:
            continue
        skip = False
        for pattern in EXCLUDE_PATTERNS:
            if re.match(pattern, w):
                skip = True
                break
        if skip:
            continue
        if w not in freq_data:
            continue  # Not in frequency list = not a real English word
        if w not in seen:
            seen[w] = e
    
    # Sort by frequency rank (lower rank = more common = easier)
    words_with_rank = [(freq_data[w], data) for w, data in seen.items()]
    words_with_rank.sort(key=lambda x: x[0])
    
    print(f"  After filtering: {len(words_with_rank)} words in frequency list")
    return words_with_rank


def assign_levels(ranked_words, target_per_level=TARGET_PER_LEVEL, max_levels=MAX_LEVELS):
    """Assign levels based on frequency rank (most common = level 1)."""
    total_target = target_per_level * max_levels
    selected = ranked_words[:total_target]
    
    result = []
    for i, (rank, word) in enumerate(selected):
        level = min((i // target_per_level) + 1, max_levels)
        # Categorize based on typical usage
        category = 'daily'
        if level >= 7:
            category = 'academic'
        elif level >= 4 and word['pos'] in ('noun', 'verb'):
            category = 'business' if i % 5 == 0 else 'daily'
        
        result.append({
            'word': word['word'],
            'meaning': word['meaning'],
            'level': level,
            'category': category,
            'partOfSpeech': word['pos'],
        })
    
    return result


def main():
    freq_data = load_frequency_data(FREQ_PATH)
    entries = parse_jmdict(JMDICT_PATH)
    ranked = filter_and_rank(entries, freq_data)
    leveled = assign_levels(ranked)
    
    # Stats
    level_counts = defaultdict(int)
    for w in leveled:
        level_counts[w['level']] += 1
    
    print(f"\nFinal vocabulary: {len(leveled)} words")
    for lvl in sorted(level_counts.keys()):
        print(f"  Level {lvl}: {level_counts[lvl]} words")
    
    # Show samples
    print("\nSamples per level:")
    for lvl in range(1, max(level_counts.keys()) + 1):
        samples = [w for w in leveled if w['level'] == lvl][:5]
        words_str = ', '.join(f"{w['word']}({w['meaning']})" for w in samples)
        print(f"  Level {lvl}: {words_str}")
    
    with open(OUTPUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(leveled, f, ensure_ascii=False)
    
    print(f"\nSaved to {OUTPUT_PATH}")


if __name__ == '__main__':
    main()
