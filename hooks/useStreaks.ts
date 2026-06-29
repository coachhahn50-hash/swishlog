import { useState, useCallback, useEffect } from 'react';

export interface StreakStatus {
  currentStreak: number;
  longestStreak: number;
  lastLogDate: string | null;
}

export const useStreaks = () => {
  const [streakData, setStreakData] = useState<StreakStatus>({
    currentStreak: 0,
    longestStreak: 0,
    lastLogDate: null,
  });

  const getStreakStatus = useCallback(() => {
    const { currentStreak } = streakData;
    // Simple milestone: next multiple of 5 or 7? Let's say next multiple of 7 for weeks
    const nextMilestone = Math.ceil((currentStreak + 1) / 7) * 7;
    return {
      active: currentStreak > 0,
      days: currentStreak,
      daysUntilMilestone: nextMilestone - currentStreak,
    };
  }, [streakData]);

  const logShotForDate = useCallback((date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    
    setStreakData(prev => {
      if (prev.lastLogDate === dateStr) return prev; // Already logged today

      const newStreakData = { ...prev };
      
      if (prev.lastLogDate) {
        const lastDate = new Date(prev.lastLogDate);
        const yesterday = new Date(date);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (prev.lastLogDate === yesterdayStr) {
          newStreakData.currentStreak += 1;
        } else {
          newStreakData.currentStreak = 1;
        }
      } else {
        newStreakData.currentStreak = 1;
      }

      if (newStreakData.currentStreak > newStreakData.longestStreak) {
        newStreakData.longestStreak = newStreakData.currentStreak;
      }

      newStreakData.lastLogDate = dateStr;
      return newStreakData;
    });
  }, []);

  return {
    ...streakData,
    logShotForDate,
    getStreakStatus,
  };
};
