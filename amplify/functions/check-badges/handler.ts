/**
 * Badge Check Handler
 * 
 * Checks badge conditions after quiz completion and awards new badges.
 * Badge definitions with conditions:
 */

interface BadgeCondition {
  id: string;
  name: string;
  description: string;
  icon: string;
  check: (stats: UserStats) => boolean;
}

interface UserStats {
  totalTests: number;
  currentStreak: number;
  bestVocabulary: number;
  currentVocabulary: number;
  currentAccuracy: number;
  perfectScoreCount: number;
  levelsReached: number[];
}

const BADGE_DEFINITIONS: BadgeCondition[] = [
  // First steps
  { id: 'first-test', name: '初テスト', description: '初めてのテストを完了', icon: '🎯', check: (s) => s.totalTests >= 1 },
  { id: 'five-tests', name: '常連', description: '5回テストを完了', icon: '⭐', check: (s) => s.totalTests >= 5 },
  { id: 'ten-tests', name: '熟練', description: '10回テストを完了', icon: '🌟', check: (s) => s.totalTests >= 10 },
  { id: 'twenty-tests', name: 'マスター', description: '20回テストを完了', icon: '💫', check: (s) => s.totalTests >= 20 },

  // Streak
  { id: 'streak-3', name: '3日連続', description: '3日連続でテスト', icon: '🔥', check: (s) => s.currentStreak >= 3 },
  { id: 'streak-7', name: '1週間連続', description: '7日連続でテスト', icon: '🔥🔥', check: (s) => s.currentStreak >= 7 },
  { id: 'streak-30', name: '1ヶ月連続', description: '30日連続でテスト', icon: '🔥🔥🔥', check: (s) => s.currentStreak >= 30 },

  // Vocabulary milestones
  { id: 'vocab-1000', name: '1000語到達', description: '推定語彙数1,000語達成', icon: '📚', check: (s) => s.bestVocabulary >= 1000 },
  { id: 'vocab-3000', name: '3000語到達', description: '推定語彙数3,000語達成', icon: '📖', check: (s) => s.bestVocabulary >= 3000 },
  { id: 'vocab-5000', name: '5000語到達', description: '推定語彙数5,000語達成', icon: '🏆', check: (s) => s.bestVocabulary >= 5000 },
  { id: 'vocab-8000', name: '8000語到達', description: '推定語彙数8,000語達成', icon: '👑', check: (s) => s.bestVocabulary >= 8000 },
  { id: 'vocab-10000', name: '10000語到達', description: '推定語彙数10,000語達成', icon: '💎', check: (s) => s.bestVocabulary >= 10000 },

  // Accuracy
  { id: 'accuracy-90', name: '高精度', description: '正答率90%以上達成', icon: '🎯', check: (s) => s.currentAccuracy >= 0.9 },
  { id: 'accuracy-100', name: 'パーフェクト', description: '正答率100%達成', icon: '💯', check: (s) => s.currentAccuracy >= 1.0 },
  { id: 'perfect-3', name: '連続パーフェクト', description: '3回パーフェクトスコア', icon: '🏅', check: (s) => s.perfectScoreCount >= 3 },

  // Growth
  { id: 'growth-1000', name: '成長+1000', description: '語彙数1,000語増加', icon: '📈', check: () => false }, // Requires comparison logic
  { id: 'level-up', name: 'レベルアップ', description: '前回より推定レベルが上がった', icon: '⬆️', check: () => false },

  // Level-specific
  { id: 'eiken-2', name: '英検2級レベル', description: '英検2級相当の語彙力達成', icon: '🎓', check: (s) => s.bestVocabulary >= 5000 },
  { id: 'eiken-pre1', name: '英検準1級レベル', description: '英検準1級相当の語彙力達成', icon: '🎓🎓', check: (s) => s.bestVocabulary >= 7000 },
  { id: 'eiken-1', name: '英検1級レベル', description: '英検1級相当の語彙力達成', icon: '🎓🎓🎓', check: (s) => s.bestVocabulary >= 10000 },

  // Fun badges
  { id: 'night-owl', name: '夜型学習者', description: '深夜0時〜4時にテスト完了', icon: '🦉', check: () => false }, // Time-based
  { id: 'early-bird', name: '朝型学習者', description: '朝5時〜7時にテスト完了', icon: '🐦', check: () => false }, // Time-based
];

export const handler = async (event: {
  arguments: { userId: string; sessionResult: string; userStats: string };
}) => {
  const { userId, sessionResult, userStats: statsJson } = event.arguments;
  const stats: UserStats = JSON.parse(statsJson);

  const earnedBadgeIds: string[] = []; // Previously earned - read from DynamoDB

  const newBadges = BADGE_DEFINITIONS.filter(
    (badge) => !earnedBadgeIds.includes(badge.id) && badge.check(stats),
  ).map((badge) => ({
    id: badge.id,
    name: badge.name,
    description: badge.description,
    icon: badge.icon,
  }));

  // In production: Write new badges to UserBadge table

  return { newBadges };
};
