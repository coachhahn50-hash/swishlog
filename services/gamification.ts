import { Badge, BADGE_LIBRARY } from '../constants/badges';

export interface UserStreak {
  currentStreak: number;
  longestStreak: number;
  lastLogDate: string | null;
}

export interface EarnedBadge {
  badgeId: string;
  earnedAt: string;
}

// Mock state for the current user
// In a real app, this would come from Supabase
let mockUserStreak: UserStreak = {
  currentStreak: 12,
  longestStreak: 15,
  lastLogDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
};

let mockUserBadges: EarnedBadge[] = [
  { badgeId: 'first_buckets', earnedAt: '2026-06-01T10:00:00Z' },
];

let mockUserStats = {
  totalMakes: 850,
  totalAttempts: 1200,
  sessionCount: 15,
};

export const gamificationService = {
  getUserStreak: (): UserStreak => {
    return { ...mockUserStreak };
  },

  getUserBadges: (): EarnedBadge[] => {
    return [...mockUserBadges];
  },

  processSession: (stats: { totalMakes: number; totalAttempts: number; accuracy: number }) => {
    const today = new Date().toISOString().split('T')[0];
    const newBadges: Badge[] = [];
    let streakUpdated = false;

    // 1. Update Streak
    if (mockUserStreak.lastLogDate !== today) {
      const lastDate = mockUserStreak.lastLogDate ? new Date(mockUserStreak.lastLogDate) : null;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (mockUserStreak.lastLogDate === yesterdayStr) {
        mockUserStreak.currentStreak += 1;
      } else {
        mockUserStreak.currentStreak = 1;
      }

      if (mockUserStreak.currentStreak > mockUserStreak.longestStreak) {
        mockUserStreak.longestStreak = mockUserStreak.currentStreak;
      }

      mockUserStreak.lastLogDate = today;
      streakUpdated = true;
    }

    // 2. Update Stats
    mockUserStats.totalMakes += stats.totalMakes;
    mockUserStats.totalAttempts += stats.totalAttempts;
    mockUserStats.sessionCount += 1;

    // 3. Check for new badges
    BADGE_LIBRARY.forEach(badge => {
      // Skip if already earned
      if (mockUserBadges.some(b => b.badgeId === badge.id)) return;

      let qualifies = false;

      switch (badge.criteriaType) {
        case 'session_count':
          qualifies = mockUserStats.sessionCount >= badge.criteriaValue;
          break;
        case 'total_makes':
          qualifies = mockUserStats.totalMakes >= badge.criteriaValue;
          break;
        case 'daily_shots':
          qualifies = stats.totalAttempts >= badge.criteriaValue;
          break;
        case 'accuracy':
          qualifies = stats.accuracy >= badge.criteriaValue && 
                      (badge.minShots ? stats.totalAttempts >= badge.minShots : true);
          break;
        case 'streak':
          qualifies = mockUserStreak.currentStreak >= badge.criteriaValue;
          break;
        case 'team_challenge':
          qualifies = false; // Mock
          break;
      }

      if (qualifies) {
        const newEarned = { badgeId: badge.id, earnedAt: new Date().toISOString() };
        mockUserBadges.push(newEarned);
        newBadges.push(badge);
      }
    });

    return {
      streak: { ...mockUserStreak },
      streakUpdated,
      newBadges,
    };
  },
};
