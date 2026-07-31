import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuizContext } from '../context/QuizContext';

const LEVEL_DESCRIPTIONS: Record<number, { label: string; example: string }> = {
  1: { label: '中学1年', example: 'apple, book' },
  2: { label: '中学卒業', example: 'decide, experience' },
  3: { label: '高校基礎', example: 'opportunity, significant' },
  4: { label: '高校標準', example: 'contemporary, predominant' },
  5: { label: '大学入試', example: 'acknowledge, sophisticated' },
  6: { label: '英検2級', example: 'inevitable, comprehensive' },
  7: { label: '英検準1級', example: 'ambiguous, deteriorate' },
  8: { label: 'TOEIC 800', example: 'feasible, subordinate' },
  9: { label: '英検準1〜1級', example: 'eloquent, repercussion' },
  10: { label: '英検1級', example: 'ubiquitous, dichotomy' },
  11: { label: '英検1級上位', example: 'obstreperous, perspicacious' },
  12: { label: '超上級', example: 'sesquipedalian, defenestration' },
};

export default function SelfAssessmentPage() {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const { startQuiz, isLoading } = useQuizContext();
  const navigate = useNavigate();

  const handleStart = async () => {
    if (selectedLevel === null) return;
    await startQuiz(selectedLevel);
    navigate('/quiz');
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)] flex-col">
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-4 pb-24 pt-4">
        <h1 className="mb-1 text-xl font-bold text-gray-800">レベルを選択</h1>
        <p className="mb-4 text-xs text-gray-500">
          あなたの英語レベルに最も近いものを選んでください
        </p>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((level) => (
            <button
              key={level}
              data-testid={`level-select-${level}`}
              onClick={() => setSelectedLevel(level)}
              className={`rounded-lg border-2 p-3 text-left transition ${
                selectedLevel === level
                  ? 'border-primary-500 bg-primary-50 shadow-md'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-baseline gap-1">
                <span className={`text-lg font-bold ${selectedLevel === level ? 'text-primary-600' : 'text-gray-700'}`}>
                  {level}
                </span>
                <span className={`text-xs ${selectedLevel === level ? 'text-primary-600' : 'text-gray-500'}`}>
                  {LEVEL_DESCRIPTIONS[level].label}
                </span>
              </div>
              <p className="mt-1 truncate text-[10px] text-gray-400">
                {LEVEL_DESCRIPTIONS[level].example}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Fixed bottom button */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white px-4 py-3 shadow-lg">
        <button
          data-testid="start-assessment-button"
          onClick={handleStart}
          disabled={selectedLevel === null || isLoading}
          className="w-full rounded-lg bg-primary-600 px-6 py-3.5 text-base font-semibold text-white shadow-md transition hover:bg-primary-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isLoading ? '準備中...' : selectedLevel ? `Level ${selectedLevel} でテスト開始` : 'レベルを選択してください'}
        </button>
      </div>
    </div>
  );
}
