import { useState, useCallback } from 'react';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt?: string;
}

// Badge definitions (client-side for display purposes)
const ALL_BADGES: Omit<Badge, 'earnedAt'>[] = [
  { id: 'first-test', name: '初テスト', description: '初めてのテストを完了', icon: '🎯' },
  { id: 'five-tests', name: '常連', description: '5回テストを完了', icon: '⭐' },
  { id: 'ten-tests', name: '熟練', description: '10回テストを完了', icon: '🌟' },
  { id: 'twenty-tests', name: 'マスター', description: '20回テストを完了', icon: '💫' },
  { id: 'streak-3', name: '3日連続', description: '3日連続でテスト', icon: '🔥' },
  { id: 'streak-7', name: '1週間連続', description: '7日連続でテスト', icon: '🔥🔥' },
  { id: 'streak-30', name: '1ヶ月連続', description: '30日連続でテスト', icon: '🔥🔥🔥' },
  { id: 'vocab-1000', name: '1000語到達', description: '推定語彙数1,000語達成', icon: '📚' },
  { id: 'vocab-3000', name: '3000語到達', description: '推定語彙数3,000語達成', icon: '📖' },
  { id: 'vocab-5000', name: '5000語到達', description: '推定語彙数5,000語達成', icon: '🏆' },
  { id: 'vocab-8000', name: '8000語到達', description: '推定語彙数8,000語達成', icon: '👑' },
  { id: 'vocab-10000', name: '10000語到達', description: '推定語彙数10,000語達成', icon: '💎' },
  { id: 'accuracy-90', name: '高精度', description: '正答率90%以上達成', icon: '🎯' },
  { id: 'accuracy-100', name: 'パーフェクト', description: '正答率100%達成', icon: '💯' },
  { id: 'perfect-3', name: '連続パーフェクト', description: '3回パーフェクトスコア', icon: '🏅' },
  { id: 'eiken-2', name: '英検2級レベル', description: '英検2級相当の語彙力達成', icon: '🎓' },
  { id: 'eiken-pre1', name: '英検準1級レベル', description: '英検準1級相当の語彙力達成', icon: '🎓🎓' },
  { id: 'eiken-1', name: '英検1級レベル', description: '英検1級相当の語彙力達成', icon: '🎓🎓🎓' },
  { id: 'night-owl', name: '夜型学習者', description: '深夜0時〜4時にテスト完了', icon: '🦉' },
  { id: 'early-bird', name: '朝型学習者', description: '朝5時〜7時にテスト完了', icon: '🐦' },
];

export function useBadges() {
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
  const [newBadges, setNewBadges] = useState<Badge[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchBadges = useCallback(async () => {
    setIsLoading(true);
    try {
      // In production: query UserBadge table for current user
      // For now, return empty
      setEarnedBadges([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const checkNewBadges = useCallback(async (_sessionId: string) => {
    // In production: call checkBadges Lambda
    // Returns newly earned badges after this session
    setNewBadges([]);
  }, []);

  const dismissNewBadge = useCallback((badgeId: string) => {
    setNewBadges((prev) => prev.filter((b) => b.id !== badgeId));
  }, []);

  const allBadges = ALL_BADGES.map((badge) => {
    const earned = earnedBadges.find((e) => e.id === badge.id);
    return { ...badge, earnedAt: earned?.earnedAt };
  });

  return {
    allBadges,
    earnedBadges,
    newBadges,
    isLoading,
    fetchBadges,
    checkNewBadges,
    dismissNewBadge,
  };
}
