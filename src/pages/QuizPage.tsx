import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuizContext } from '../context/QuizContext';

export default function QuizPage() {
  const { currentQuestion, progress, feedback, isLoading, isComplete, sessionId, submitAnswer } = useQuizContext();
  const navigate = useNavigate();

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
      <div className="mb-4 text-center">
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
          {isEnToJp ? '英語 → 日本語' : '日本語 → 英語'}
        </span>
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

      {/* Feedback Overlay */}
      {feedback && (
        <div
          data-testid="quiz-feedback"
          className={`mb-4 animate-fade-in rounded-lg p-4 text-center ${
            feedback.isCorrect ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}
        >
          <p className="text-lg font-bold">{feedback.isCorrect ? '正解！' : '不正解'}</p>
          {!feedback.isCorrect && (
            <p className="mt-1 text-sm">正解: {feedback.correctAnswer}</p>
          )}
        </div>
      )}

      {/* Choices */}
      <div className="space-y-3" data-testid="quiz-choices">
        {currentQuestion.choices.map((choice, index) => (
          <button
            key={`${progress.current}-${index}`}
            data-testid={`quiz-choice-${index}`}
            onClick={() => submitAnswer(choice)}
            disabled={isLoading || feedback !== null}
            className="w-full rounded-lg border-2 border-gray-200 bg-white p-4 text-left text-lg transition hover:border-primary-300 hover:bg-primary-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}
