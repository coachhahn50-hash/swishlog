import { useState, useCallback, useMemo } from 'react';
import { BADGE_LIBRARY, Badge } from '../constants/badges';

export interface PlayerStats {
  totalMakes: number;
  totalAttempts: number;
  sessionCount: number;
  currentStreak: number;
  dailyShots: number;
  teamChallengesCompleted: number;
  lastSessionAccuracy?: number;
  lastSessionShots?: number;
}

export interface EarnedBadge extends Badge {
  earnedAt: string;
}

export const useBadges = () => {
  const [earnedBadgeIds, setEarnedBadgeIds] = useState<Record<string, string>>({
    'first_shot': new Date('2026-06-01').toISOString(),
  });

  const getEarnedBadges = useCallback((): EarnedBadge[] => {
    return BADGE_LIBRARY
      .filter(badge => earnedBadgeIds[badge.id])
      .map(badge => ({
        ...badge,
        earnedAt: earnedBadgeIds[badge.id],
      }));
  }, [earnedBadgeIds]);

  const evaluateBadges = useCallback((stats: PlayerStats) => {
    const newEarned: Record<string, string> = { ...earnedBadgeIds };
    let addedCount = 0;

    BADGE_LIBRARY.forEach(badge => {
      if (newEarned[badge.id]) return;

      let qualifies = false;
      switch (badge.criteriaType) {
        case 'session_count':
          qualifies = stats.sessionCount >= badge.criteriaValue;
          break;
        case 'total_makes':
          qualifies = stats.totalMakes >= badge.criteriaValue;
          break;
        case 'accuracy':
          if (stats.lastSessionAccuracy !== undefined && stats.lastSessionShots !== undefined) {
            qualifies = stats.lastSessionAccuracy >= badge.criteriaValue && 
                        stats.lastSessionShots >= (badge.minShots || 0);
          }
          break;
        case 'streak':
          qualifies = stats.currentStreak >= badge.criteriaValue;
          break;
        case 'daily_shots':
          qualifies = stats.dailyShots >= badge.criteriaValue;
          break;
        case 'team_challenge':
          qualifies = stats.teamChallengesCompleted >= badge.criteriaValue;
          break;
      }

      if (qualifies) {
        newEarned[badge.id] = new Date().toISOString();
        addedCount++;
      }
    });

    if (addedCount > 0) {
      setEarnedBadgeIds(newEarned);
    }
    
    return BADGE_LIBRARY.filter(b => newEarned[b.id] && !earnedBadgeIds[b.id]);
  }, [earnedBadgeIds]);

  const getNextBadges = useCallback((stats: PlayerStats) => {
    return BADGE_LIBRARY
      .filter(badge => !earnedBadgeIds[badge.id])
      .map(badge => {
        let progress = 0;
        let target = badge.criteriaValue;
        let progressText = "";

        switch (badge.criteriaType) {
          case 'total_makes':
            progress = stats.totalMakes;
            progressText = `${progress}/${target} makes`;
            break;
          case 'streak':
            progress = stats.currentStreak;
            progressText = `${progress}/${target} days`;
            break;
          case 'session_count':
            progress = stats.sessionCount;
            progressText = `${progress}/${target} sessions`;
            break;
          default:
            progressText = "In progress";
        }

        return {
          ...badge,
          progress: Math.min(1, progress / target),
          progressText,
        };
      })
      .sort((a, b) => b.progress - a.progress); // Closest first
  }, [earnedBadgeIds]);

  return {
    getEarnedBadges,
    evaluateBadges,
    getNextBadges,
  };
};
