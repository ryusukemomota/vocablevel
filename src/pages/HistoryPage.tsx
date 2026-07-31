import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useResults } from '../hooks/useResults';

export default function HistoryPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { history, progressData, isLoading, fetchHistory } = useResults();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/auth');
      return;
    }
    if (isAuthenticated) {
      fetchHistory();
    }
  }, [isAuthenticated, authLoading, fetchHistory, navigate]);

  if (authLoading || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-800">テスト履歴</h1>

      {/* Progress Chart */}
      {progressData.length >= 2 && (
        <div className="mb-6 rounded-xl bg-white p-4 shadow-sm" data-testid="history-chart">
          <h2 className="mb-3 text-sm font-medium text-gray-700">語彙力の推移</h2>
          <div className="flex h-40 items-end gap-1">
            {progressData.map((point, i) => {
              const maxVocab = Math.max(...progressData.map((p) => p.estimatedVocabulary));
              const height = (point.estimatedVocabulary / maxVocab) * 100;
              return (
                <div key={i} className="flex flex-1 flex-col items-center">
                  <div
                    className="w-full rounded-t bg-primary-400 transition-all"
                    style={{ height: `${height}%` }}
                    title={`${point.estimatedVocabulary.toLocaleString()}語`}
                  />
                  <span className="mt-1 text-[10px] text-gray-400">{point.date}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* History List */}
      {history.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <p className="text-gray-500">まだテスト履歴がありません</p>
          <button
            onClick={() => navigate('/assess')}
            className="mt-4 rounded-lg bg-primary-600 px-6 py-2 text-white hover:bg-primary-700"
          >
            テストを受ける
          </button>
        </div>
      ) : (
        <div className="space-y-3" data-testid="history-list">
          {history.map((result) => (
            <div
              key={result.id}
              className="cursor-pointer rounded-lg bg-white p-4 shadow-sm transition hover:shadow-md"
              onClick={() => navigate(`/results/${result.sessionId}`)}
              data-testid={`history-item-${result.id}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold text-gray-800">
                    {result.estimatedVocabulary.toLocaleString()} 語
                  </p>
                  <p className="text-sm text-gray-500">
                    正答率: {Math.round(result.accuracy * 100)}%
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-400">
                    {new Date(result.completedAt).toLocaleDateString('ja-JP')}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
