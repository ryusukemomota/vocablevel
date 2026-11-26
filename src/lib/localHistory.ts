const KEY = 'vocablevel.history.v1';
const MAX = 50;

export interface StoredResult {
  id: string;
  sessionId: string;
  estimatedVocabulary: number;
  accuracy: number;
  confidenceScore: number;
  levelBreakdown: { level: number; correct: number; total: number; accuracy: number }[];
  weakCategories: string[];
  advice: { summary: string; weakPoints: string[]; recommendations: { title: string; description: string }[] };
  completedAt: string;
}

export function loadHistory(): StoredResult[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveResult(r: Omit<StoredResult, 'id' | 'completedAt'>) {
  try {
    const entry: StoredResult = { ...r, id: r.sessionId, completedAt: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify([entry, ...loadHistory()].slice(0, MAX)));
  } catch (err) {
    console.warn('could not save history', err);
  }
}
