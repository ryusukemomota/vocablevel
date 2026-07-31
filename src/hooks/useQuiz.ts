import { useState, useCallback } from 'react';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const client = generateClient<Schema>();

interface Question {
  word: string;
  meaning: string;
  choices: string[];
  questionType: 'EN_TO_JP' | 'JP_TO_EN';
  wordId: string;
}

interface Progress {
  current: number;
  total: number;
  correctCount: number;
}

interface Feedback {
  isCorrect: boolean;
  correctAnswer: string;
}

interface QuizResult {
  sessionId: string;
  estimatedVocabulary: number;
  accuracy: number;
  confidenceScore: number;
  levelBreakdown: { level: number; correct: number; total: number; accuracy: number }[];
  weakCategories: string[];
  advice: {
    summary: string;
    weakPoints: string[];
    recommendations: { title: string; description: string; url?: string }[];
  };
}

export function useQuiz() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [progress, setProgress] = useState<Progress>({ current: 0, total: 50, correctCount: 0 });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);

  const startQuiz = useCallback(async (selfAssessedLevel: number) => {
    setIsLoading(true);
    try {
      const response = await client.mutations.startQuizSession({
        selfAssessedLevel,
      });

      if (response.data) {
        setSessionId(response.data.sessionId);
        setCurrentQuestion({
          word: response.data.questionWord,
          meaning: response.data.questionMeaning,
          choices: response.data.choices as string[],
          questionType: response.data.questionType as 'EN_TO_JP' | 'JP_TO_EN',
          wordId: response.data.wordId,
        });
        setProgress({ current: 1, total: 50, correctCount: 0 });
        setIsComplete(false);
        setResult(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const submitAnswer = useCallback(
    async (selectedChoice: string) => {
      if (!sessionId) return;

      setIsLoading(true);
      try {
        const response = await client.mutations.submitQuizAnswer({
          sessionId,
          selectedAnswer: selectedChoice,
        });

        if (response.data) {
          const data = response.data;

          // Show feedback
          setFeedback({
            isCorrect: data.isCorrect,
            correctAnswer: data.correctAnswer,
          });

          // Update progress
          const progressData = JSON.parse(data.progress as string);
          setProgress(progressData);

          // After feedback delay, show next question or complete
          setTimeout(() => {
            setFeedback(null);

            if (data.isComplete) {
              setIsComplete(true);
              completeQuiz();
            } else if (data.nextQuestionWord) {
              setCurrentQuestion({
                word: data.nextQuestionWord,
                meaning: data.nextQuestionMeaning || '',
                choices: (data.nextChoices as string[]) || [],
                questionType: (data.nextQuestionType as 'EN_TO_JP' | 'JP_TO_EN') || 'EN_TO_JP',
                wordId: data.nextWordId || '',
              });
            }
          }, 1200);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [sessionId],
  );

  const completeQuiz = useCallback(async () => {
    if (!sessionId) return;

    setIsLoading(true);
    try {
      const response = await client.mutations.completeQuizSession({ sessionId });

      if (response.data) {
        const data = response.data;
        setResult({
          sessionId: data.sessionId,
          estimatedVocabulary: data.estimatedVocabulary,
          accuracy: data.accuracy,
          confidenceScore: data.confidenceScore,
          levelBreakdown: JSON.parse(data.levelBreakdown as string),
          weakCategories: (data.weakCategories as string[]) || [],
          advice: JSON.parse(data.advice as string),
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  return {
    sessionId,
    currentQuestion,
    progress,
    feedback,
    isLoading,
    isComplete,
    result,
    startQuiz,
    submitAnswer,
  };
}
