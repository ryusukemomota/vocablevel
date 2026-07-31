"""
Build vocabulary data from JMdict.
Extracts English words with Japanese translations and assigns difficulty levels
based on word frequency (approximated by entry position and common markers).

Output: data/vocabulary/words.json
"""

import xml.etree.ElementTree as ET
import json
import re
from collections import defaultdict

JMDICT_PATH = "/tmp/JMdict_e"
OUTPUT_PATH = "data/vocabulary/words.json"
TARGET_PER_LEVEL = 1000
MAX_LEVELS = 12

def parse_jmdict(path):
    """Parse JMdict XML and extract English single-word entries with Japanese glosses."""
    print("Parsing JMdict XML (this may take a minute)...")
    
    entries = []
    context = ET.iterparse(path, events=('end',))
    
    for event, elem in context:
        if elem.tag != 'entry':
            continue
        
        # Get kanji/kana readings (Japanese)
        keb = elem.find('.//keb')  # kanji
        reb = elem.find('.//reb')  # reading (kana)
        japanese = keb.text if keb is not None else (reb.text if reb is not None else None)
        
        if not japanese:
            elem.clear()
            continue
        
        # Get English glosses
        senses = elem.findall('.//sense')
        for sense in senses:
            # Get part of speech
            pos_elements = sense.findall('pos')
            pos = ''
            for p in pos_elements:
                t = p.text or ''
                if 'noun' in t: pos = 'noun'
                elif 'verb' in t: pos = 'verb'
                elif 'adjective' in t: pos = 'adjective'
                elif 'adverb' in t: pos = 'adverb'
            
            glosses = sense.findall('gloss')
            for gloss in glosses:
                if gloss.get('{http://www.w3.org/XML/1998/namespace}lang', 'eng') != 'eng':
                    continue
                eng = gloss.text
                if not eng:
                    continue
                # Only single English words (no spaces, no special chars)
                eng_clean = eng.strip().lower()
                if ' ' in eng_clean or not re.match(r'^[a-z]+$', eng_clean):
                    continue
                if len(eng_clean) < 3 or len(eng_clean) > 20:
                    continue
                
                entries.append({
                    'word': eng_clean,
                    'meaning': japanese,
                    'pos': pos or 'noun',
                })
        
        elem.clear()
    
    print(f"  Extracted {len(entries)} raw entries")
    return entries


def deduplicate_and_rank(entries):
    """Deduplicate by English word, keep first (most common) meaning."""
    seen = {}
    for e in entries:
        if e['word'] not in seen:
            seen[e['word']] = e
    
    # Sort alphabetically for now, assign levels by position
    unique_words = list(seen.values())
    print(f"  Unique English words: {len(unique_words)}")
    return unique_words


def assign_levels(words, target_per_level=TARGET_PER_LEVEL, max_levels=MAX_LEVELS):
    """
    Assign difficulty levels based on word length and commonality heuristics.
    Shorter, more common words = lower level.
    """
    # Heuristic scoring: shorter words and common patterns = easier
    # This is a rough approximation; real frequency data would be better
    common_words = set([
        # Level 1-2 indicators (very common)
        'go', 'come', 'see', 'do', 'make', 'get', 'take', 'say', 'know', 'think',
        'good', 'new', 'big', 'small', 'old', 'young', 'long', 'short', 'high', 'low',
        'man', 'woman', 'child', 'day', 'time', 'year', 'way', 'thing', 'world', 'life',
        'hand', 'eye', 'head', 'face', 'water', 'food', 'house', 'room', 'door', 'car',
        'eat', 'drink', 'sleep', 'walk', 'run', 'sit', 'stand', 'open', 'close', 'read',
        'write', 'speak', 'listen', 'watch', 'play', 'work', 'live', 'die', 'love', 'hate',
        'buy', 'sell', 'give', 'send', 'call', 'tell', 'ask', 'answer', 'help', 'try',
        'start', 'stop', 'move', 'turn', 'fall', 'hold', 'keep', 'leave', 'bring', 'show',
        'white', 'black', 'red', 'blue', 'green', 'hot', 'cold', 'fast', 'slow', 'hard',
        'easy', 'happy', 'sad', 'rich', 'poor', 'strong', 'weak', 'clean', 'dirty', 'dark',
    ])
    
    def score_word(w):
        """Lower score = easier word."""
        s = len(w['word'])  # Base: word length
        if w['word'] in common_words:
            s -= 5  # Common words are easier
        if len(w['word']) <= 4:
            s -= 2
        elif len(w['word']) >= 10:
            s += 3
        elif len(w['word']) >= 13:
            s += 5
        return s
    
    # Score and sort
    scored = [(score_word(w), w) for w in words]
    scored.sort(key=lambda x: x[0])
    
    # Assign levels
    total_target = target_per_level * max_levels
    selected = scored[:total_target]
    
    result = []
    for i, (score, word) in enumerate(selected):
        level = min((i // target_per_level) + 1, max_levels)
        result.append({
            'word': word['word'],
            'meaning': word['meaning'],
            'level': level,
            'category': categorize(word['pos']),
            'partOfSpeech': word['pos'],
        })
    
    return result


def categorize(pos):
    """Simple category assignment."""
    categories = {
        'noun': 'daily',
        'verb': 'daily', 
        'adjective': 'daily',
        'adverb': 'daily',
    }
    return categories.get(pos, 'daily')


def main():
    entries = parse_jmdict(JMDICT_PATH)
    unique = deduplicate_and_rank(entries)
    leveled = assign_levels(unique)
    
    # Stats
    level_counts = defaultdict(int)
    for w in leveled:
        level_counts[w['level']] += 1
    
    print(f"\nFinal vocabulary: {len(leveled)} words")
    for lvl in sorted(level_counts.keys()):
        print(f"  Level {lvl}: {level_counts[lvl]} words")
    
    # Save
    with open(OUTPUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(leveled, f, ensure_ascii=False, indent=None)
    
    print(f"\nSaved to {OUTPUT_PATH}")


if __name__ == '__main__':
    main()
