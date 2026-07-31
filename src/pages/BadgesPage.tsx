import { useEffect } from 'react';
import { useBadges } from '../hooks/useBadges';

export default function BadgesPage() {
  const { allBadges, fetchBadges, isLoading } = useBadges();

  useEffect(() => {
    fetchBadges();
  }, [fetchBadges]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  const earned = allBadges.filter((b) => b.earnedAt);
  const locked = allBadges.filter((b) => !b.earnedAt);

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-gray-800">バッジ</h1>
      <p className="mb-6 text-sm text-gray-500">
        獲得: {earned.length} / {allBadges.length}
      </p>

      {/* Earned Badges */}
      {earned.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-sm font-medium text-gray-700">獲得済み</h2>
          <div className="grid grid-cols-4 gap-3" data-testid="earned-badges-grid">
            {earned.map((badge) => (
              <div
                key={badge.id}
                className="flex flex-col items-center rounded-lg bg-white p-3 shadow-sm"
                data-testid={`badge-${badge.id}`}
              >
                <span className="text-2xl">{badge.icon}</span>
                <span className="mt-1 text-center text-[10px] font-medium text-gray-700">
                  {badge.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Locked Badges */}
      <div>
        <h2 className="mb-3 text-sm font-medium text-gray-700">未獲得</h2>
        <div className="grid grid-cols-4 gap-3" data-testid="locked-badges-grid">
          {locked.map((badge) => (
            <div
              key={badge.id}
              className="flex flex-col items-center rounded-lg bg-gray-100 p-3 opacity-50"
              data-testid={`badge-locked-${badge.id}`}
              title={badge.description}
            >
              <span className="text-2xl grayscale">{badge.icon}</span>
              <span className="mt-1 text-center text-[10px] font-medium text-gray-400">
                {badge.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
