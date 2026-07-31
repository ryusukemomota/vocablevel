import { useState, useCallback } from 'react';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

function getClient() {
  return generateClient<Schema>();
}

interface QuizResultSummary {
  id: string;
  sessionId: string;
  estimatedVocabulary: number;
  accuracy: number;
  completedAt: string;
}

interface ProgressDataPoint {
  date: string;
  estimatedVocabulary: number;
}

export function useResults() {
  const [history, setHistory] = useState<QuizResultSummary[]>([]);
  const [progressData, setProgressData] = useState<ProgressDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getClient().models.UserResult.list({
        // Sorted by completedAt descending via GSI
      });

      if (response.data) {
        const results: QuizResultSummary[] = response.data
          .filter((r) => r.completedAt)
          .map((r) => ({
            id: r.id,
            sessionId: r.sessionId,
            estimatedVocabulary: r.estimatedVocabulary,
            accuracy: r.accuracy,
            completedAt: r.completedAt!,
          }))
          .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

        setHistory(results);
        setProgressData(
          results
            .reverse()
            .map((r) => ({
              date: new Date(r.completedAt).toLocaleDateString('ja-JP'),
              estimatedVocabulary: r.estimatedVocabulary,
            })),
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    history,
    progressData,
    isLoading,
    fetchHistory,
  };
}
