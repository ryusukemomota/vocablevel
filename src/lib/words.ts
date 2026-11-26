export interface WordData { id: string; word: string; meaning: string; level: number; }

let cache: Map<number, WordData[]> | null = null;

// words.json (~1.2MB) is split into its own chunk and only fetched when a quiz starts.
export async function loadWordsByLevel(): Promise<Map<number, WordData[]>> {
  if (cache) return cache;
  const mod = await import('../../data/vocabulary/words.json');
  const raw = mod.default as { word: string; meaning: string; level: number }[];
  const seen = new Set<string>();
  const byLevel = new Map<number, WordData[]>();
  for (const w of raw) {
    const key = w.word.toLowerCase();
    if (seen.has(key)) continue; // same spelling never appears twice in a quiz
    seen.add(key);
    if (!byLevel.has(w.level)) byLevel.set(w.level, []);
    byLevel.get(w.level)!.push({ id: key, word: w.word, meaning: w.meaning, level: w.level });
  }
  cache = byLevel;
  return byLevel;
}
