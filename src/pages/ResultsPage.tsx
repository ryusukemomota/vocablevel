import { useNavigate, useParams } from 'react-router-dom';
import { useQuizContext } from '../context/QuizContext';
import { loadHistory } from '../lib/localHistory';

export default function ResultsPage() {
  const { result: liveResult, isLoading } = useQuizContext();
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const result = sessionId ? loadHistory().find((r) => r.sessionId === sessionId) ?? null : liveResult;

  if (isLoading || !result) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-4xl">📊</div>
          <p className="text-gray-500">結果を計算中...</p>
        </div>
      </div>
    );
  }

  const accuracyPercent = Math.round(result.accuracy * 100);

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">テスト結果</h1>

      {/* Vocabulary Estimate */}
      <div className="mb-6 rounded-xl bg-white p-6 shadow-sm" data-testid="results-summary">
        <p className="mb-1 text-center text-sm text-gray-500">推定語彙数</p>
        <p className="text-center text-5xl font-bold text-primary-600">
          {result.estimatedVocabulary.toLocaleString()}
        </p>
        <p className="mt-1 text-center text-lg text-gray-600">語</p>

        <div className="mt-4 flex justify-center gap-4">
          <div className="rounded-lg bg-gray-50 px-4 py-2 text-center">
            <p className="text-xs text-gray-500">正答率</p>
            <p className="text-lg font-semibold text-gray-700">{accuracyPercent}%</p>
          </div>
          <div className="rounded-lg bg-gray-50 px-4 py-2 text-center">
            <p className="text-xs text-gray-500">信頼度</p>
            <p className="text-lg font-semibold text-gray-700">
              {Math.round(result.confidenceScore * 100)}%
            </p>
          </div>
        </div>

        {result.confidenceScore < 0.5 && (
          <p className="mt-3 text-center text-xs text-amber-600">
            ※ 精度が低い可能性があります。もう一度テストすることをおすすめします。
          </p>
        )}
      </div>

      {/* Advice */}
      <div className="mb-6 rounded-xl bg-white p-6 shadow-sm" data-testid="results-advice">
        <h2 className="mb-3 text-lg font-semibold text-gray-800">学習アドバイス</h2>
        <p className="mb-4 text-sm text-gray-600">{result.advice.summary}</p>

        {result.advice.weakPoints.length > 0 && (
          <div className="mb-4">
            <h3 className="mb-2 text-sm font-medium text-gray-700">弱点分野</h3>
            <ul className="space-y-1">
              {result.advice.weakPoints.map((point, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="text-red-500">△</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <h3 className="mb-2 text-sm font-medium text-gray-700">おすすめ学習法</h3>
          <div className="space-y-3">
            {result.advice.recommendations.map((rec, i) => (
              <div key={i} className="rounded-lg bg-blue-50 p-3">
                <p className="font-medium text-blue-700">{rec.title}</p>
                <p className="mt-1 text-sm text-gray-600">{rec.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3" data-testid="results-actions">
        <button
          data-testid="retry-button"
          onClick={() => navigate('/assess')}
          className="w-full rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white transition hover:bg-primary-700"
        >
          もう一度テストする
        </button>
      </div>
    </div>
  );
}
