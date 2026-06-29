import { useState, useCallback } from 'react';
import { WorkoutTemplate } from '../constants/workout-library';
import { gamificationService, UserStreak } from '../services/gamification';
import { Badge } from '../constants/badges';

export interface ShotLog {
  spotId: string;
  isMake: boolean;
  timestamp: Date;
}

export interface SpotStat {
  spotId: string;
  makes: number;
  attempts: number;
}

export interface SessionResult {
  totalAttempts: number;
  totalMakes: number;
  accuracy: number;
  spotStats: SpotStat[];
  duration: number;
  newBadges: Badge[];
  streak: UserStreak;
  streakUpdated: boolean;
}

export const useShootingSession = () => {
  const [activeWorkout, setActiveWorkout] = useState<WorkoutTemplate | null>(null);
  const [shotLogs, setShotLogs] = useState<ShotLog[]>([]);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [lastSessionResult, setLastSessionResult] = useState<SessionResult | null>(null);

  const startSession = useCallback((workout: WorkoutTemplate) => {
    setActiveWorkout(workout);
    setShotLogs([]);
    setIsSessionActive(true);
    setStartTime(new Date());
    setLastSessionResult(null);
  }, []);

  const logShot = useCallback((spotId: string, isMake: boolean) => {
    const newShot: ShotLog = {
      spotId,
      isMake,
      timestamp: new Date(),
    };
    setShotLogs(prev => [...prev, newShot]);
  }, []);

  const getSessionStats = useCallback(() => {
    const totalAttempts = shotLogs.length;
    const totalMakes = shotLogs.filter(s => s.isMake).length;
    const accuracy = totalAttempts > 0 ? (totalMakes / totalAttempts) * 100 : 0;

    const spotStatsMap: Record<string, SpotStat> = {};
    shotLogs.forEach(log => {
      if (!spotStatsMap[log.spotId]) {
        spotStatsMap[log.spotId] = { spotId: log.spotId, makes: 0, attempts: 0 };
      }
      spotStatsMap[log.spotId].attempts++;
      if (log.isMake) {
        spotStatsMap[log.spotId].makes++;
      }
    });

    const spotStats = Object.values(spotStatsMap);

    return {
      totalAttempts,
      totalMakes,
      accuracy,
      spotStats,
      duration: startTime ? Math.floor((new Date().getTime() - startTime.getTime()) / 1000) : 0,
    };
  }, [shotLogs, startTime]);

  const finishSession = useCallback(() => {
    const stats = getSessionStats();
    
    // Process gamification
    const gamificationResult = gamificationService.processSession({
      totalMakes: stats.totalMakes,
      totalAttempts: stats.totalAttempts,
      accuracy: stats.accuracy,
    });

    setLastSessionResult({
      ...stats,
      ...gamificationResult,
    });

    setIsSessionActive(false);
    // In a real app, we would save to Supabase here
  }, [getSessionStats]);

  return {
    activeWorkout,
    shotLogs,
    isSessionActive,
    lastSessionResult,
    startSession,
    logShot,
    finishSession,
    getSessionStats,
  };
};
