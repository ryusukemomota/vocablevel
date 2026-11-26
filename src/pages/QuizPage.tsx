import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuizContext } from '../context/QuizContext';
import { canVibrate, loadEffectsEnabled, saveEffectsEnabled, vibrateWrong } from '../lib/feedbackEffects';

export default function QuizPage() {
  const { currentQuestion, progress, feedback, isLoading, isComplete, sessionId, submitAnswer } = useQuizContext();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);

  const [effectsOn, setEffectsOn] = useState(loadEffectsEnabled);
  const toggleEffects = () => {
    setEffectsOn((v) => {
      saveEffectsEnabled(!v);
      return !v;
    });
  };
  useEffect(() => {
    if (feedback && !feedback.isCorrect && effectsOn) vibrateWrong();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback]);
  useEffect(() => {
    if (isComplete && sessionId) {
      navigate(`/results/${sessionId}`);
    }
  }, [isComplete, sessionId, navigate]);

  if (!currentQuestion) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  const isEnToJp = currentQuestion.questionType === 'EN_TO_JP';

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      {/* Progress Bar */}
      <div className="mb-6" data-testid="quiz-progress">
        <div className="mb-2 flex justify-between text-sm text-gray-500">
          <span>{progress.current} / {progress.total}問</span>
          <span>正解: {progress.correctCount}</span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-primary-500 transition-all duration-300"
            style={{ width: `${(progress.current / progress.total) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Type Label */}
      <div className="relative mb-4 text-center">
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
          {isEnToJp ? '英語 → 日本語' : '日本語 → 英語'}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={effectsOn}
          onClick={toggleEffects}
          data-testid="quiz-effects-toggle"
          title={canVibrate() ? '不正解時の揺れと振動' : '不正解時の揺れ（この端末は振動非対応）'}
          className="absolute right-0 top-1/2 flex -translate-y-1/2 items-center gap-1 text-xs text-gray-600"
        >
          <span aria-hidden="true">{effectsOn ? '📳' : '🔕'}</span>
          <span>{canVibrate() ? '揺れ・振動' : '揺れ'}</span>
          <span
            aria-hidden="true"
            className={`relative inline-block h-4 w-7 rounded-full transition-colors ${effectsOn ? 'bg-primary-500' : 'bg-gray-300'}`}
          >
            <span
              className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${effectsOn ? 'left-3.5' : 'left-0.5'}`}
            />
          </span>
        </button>
      </div>

      {/* Question Word */}
      <div className="mb-8 text-center" data-testid="quiz-question">
        <p className="text-sm text-gray-500">
          {isEnToJp ? 'この単語の意味は？' : 'この意味の英単語は？'}
        </p>
        <p className="mt-2 text-3xl font-bold text-gray-800">
          {isEnToJp ? currentQuestion.word : currentQuestion.meaning}
        </p>
      </div>

      {/* Feedback for screen readers (visual feedback is shown on the choices, so layout does not shift) */}
      <div data-testid="quiz-feedback" role="status" className="sr-only">
        {feedback ? (feedback.isCorrect ? '正解！' : `不正解 正解: ${feedback.correctAnswer}`) : ''}
      </div>
      {/* Choices */}
      <div className="space-y-3" data-testid="quiz-choices">
        {currentQuestion.choices.map((choice, index) => {
          const isAnswer = feedback !== null && choice === feedback.correctAnswer;
          const isWrongPick = feedback !== null && !feedback.isCorrect && choice === selected && !isAnswer;
          const state = isAnswer
            ? 'border-green-500 bg-green-50 text-green-800'
            : isWrongPick
              ? `border-red-500 bg-red-50 text-red-800 ${effectsOn ? 'motion-safe:animate-shake-strong' : ''}`
              : feedback !== null
                ? 'border-gray-200 bg-white opacity-60'
                : 'border-gray-200 bg-white hover:border-primary-300 hover:bg-primary-50 active:scale-[0.98]';
          return (
            <button
              key={`${progress.current}-${index}`}
              data-testid={`quiz-choice-${index}`}
              onClick={() => {
                setSelected(choice);
                submitAnswer(choice);
              }}
              disabled={isLoading || feedback !== null}
              className={`flex w-full items-center justify-between gap-2 rounded-lg border-2 p-4 text-left text-lg transition disabled:cursor-not-allowed ${state}`}
            >
              <span>{choice}</span>
              {(isAnswer || isWrongPick) && (
                <span aria-hidden="true" className="shrink-0 text-sm font-bold">
                  {isAnswer ? (feedback.isCorrect ? '✓ 正解' : '✓ 正解はこちら') : '✗ 不正解'}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
