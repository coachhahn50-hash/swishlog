import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { BasketballCourt } from '../../components/BasketballCourt';
import { useRouter } from 'expo-router';
import { Play, History, TrendingUp, Award, Flame, Target, ChevronRight } from 'lucide-react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useStreaks } from '../../hooks/useStreaks';
import { useBadges } from '../../hooks/useBadges';

export default function PlayerDashboard() {
  const router = useRouter();
  const [selectedSpot, setSelectedSpot] = useState<string | null>(null);
  const [sessionShots, setSessionShots] = useState<{ spotId: string; makes: number; attempts: number }[]>([]);

  const { currentStreak, getStreakStatus } = useStreaks();
  const { getEarnedBadges, getNextBadges } = useBadges();
  const streakStatus = getStreakStatus();

  // Mock stats for badge evaluation
  const mockStats = {
    totalMakes: 450,
    totalAttempts: 700,
    sessionCount: 8,
    currentStreak: streakStatus.days,
    dailyShots: 25,
    teamChallengesCompleted: 0,
  };

  const earnedBadges = getEarnedBadges();
  const nextBadges = getNextBadges(mockStats);
  const topNextBadge = nextBadges[0];

  const player = useMemo(() => ({
    name: 'Jordan',
    todayMakes: 45,
    seasonTotal: mockStats.totalMakes,
    streak: streakStatus.days,
    badges: earnedBadges.length,
    goalTotal: 10000,
  }), [streakStatus, earnedBadges, mockStats.totalMakes]);

  const handleShotLogged = (spotId: string, isMake: boolean) => {
    setSessionShots(prev => {
        const existing = prev.find(d => d.spotId === spotId);
        if (existing) {
            return prev.map(d => d.spotId === spotId ? {
                ...d,
                makes: d.makes + (isMake ? 1 : 0),
                attempts: d.attempts + 1
            } : d);
        }
        return [...prev, { spotId, makes: isMake ? 1 : 0, attempts: 1 }];
    });
  };

  const CircularProgress = ({ size, strokeWidth, progress, total }: { size: number, strokeWidth: number, progress: number, total: number }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (progress / total) * circumference;

    return (
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#eee"
              strokeWidth={strokeWidth}
              fill="none"
            />
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#FF6B00"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        </Svg>
        <View style={styles.progressInner}>
          <Text style={styles.progressValue}>{Math.round((progress / total) * 100)}%</Text>
          <Text style={styles.progressLabel}>{progress.toLocaleString()}/{total.toLocaleString()}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
            <Text style={styles.title}>Hi, {player.name}!</Text>
            <Text style={styles.subtitle}>Ready to improve your game?</Text>
        </View>
        <View style={styles.streakBadge}>
            <Flame size={20} color={player.streak > 0 ? "#FFD700" : "#666"} fill={player.streak > 0 ? "#FFD700" : "transparent"} />
            <Text style={[styles.streakText, player.streak === 0 && { color: '#666' }]}>{player.streak}</Text>
        </View>
      </View>
      
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.clubCard}>
          <View style={styles.clubInfo}>
            <Text style={styles.clubTitle}>10,000 Shot Club</Text>
            <Text style={styles.clubDesc}>Keep shooting to reach the elite milestone.</Text>
          </View>
          <CircularProgress size={100} strokeWidth={10} progress={player.seasonTotal} total={player.goalTotal} />
        </View>

        {topNextBadge && (
            <TouchableOpacity style={styles.nextBadgeCard} onPress={() => router.push('/profile')}>
                <View style={styles.nextBadgeIcon}>
                    <Award size={24} color="#FF6B00" />
                </View>
                <View style={styles.nextBadgeInfo}>
                    <Text style={styles.nextBadgeLabel}>Next Badge: {topNextBadge.name}</Text>
                    <View style={styles.nextBadgeProgressBg}>
                        <View style={[styles.nextBadgeProgressFill, { width: `${topNextBadge.progress * 100}%` }]} />
                    </View>
                    <Text style={styles.nextBadgeDesc}>{topNextBadge.progressText}</Text>
                </View>
                <ChevronRight size={20} color="#ccc" />
            </TouchableOpacity>
        )}

        <View style={styles.actionGrid}>
          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: '#FF6B00' }]}
            onPress={() => router.push('/(tabs)/workout')}
          >
            <Play size={24} color="#fff" />
            <Text style={styles.actionText}>Start Workout</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: '#1a1a1a' }]}
            onPress={() => router.push('/profile')}
          >
            <Award size={24} color="#fff" />
            <Text style={styles.actionText}>Badges</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Daily Overview</Text>
        <View style={styles.statsContainer}>
            <View style={styles.statsRow}>
                <View style={styles.statBox}>
                    <Award size={20} color="#FF6B00" />
                    <Text style={styles.statValue}>{player.badges}</Text>
                    <Text style={styles.statLabel}>Badges</Text>
                </View>
                <View style={styles.statBox}>
                    <TrendingUp size={20} color="#FF6B00" />
                    <Text style={styles.statValue}>{player.seasonTotal.toLocaleString()}</Text>
                    <Text style={styles.statLabel}>Season Total</Text>
                </View>
                <View style={styles.statBox}>
                    <History size={20} color="#FF6B00" />
                    <Text style={styles.statValue}>{player.streak}</Text>
                    <Text style={styles.statLabel}>Day Streak</Text>
                </View>
            </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Log</Text>
        <BasketballCourt 
            mode="log"
            selectedSpotId={selectedSpot}
            onSpotPress={setSelectedSpot}
            onShotLogged={handleShotLogged}
            shotData={sessionShots}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#1a1a1a',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 16,
    color: '#aaa',
    marginTop: 5,
  },
  streakBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  streakText: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 16,
  },
  content: {
    padding: 20,
  },
  clubCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  clubInfo: {
    flex: 1,
    marginRight: 15,
  },
  clubTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  clubDesc: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  progressInner: {
    position: 'absolute',
    alignItems: 'center',
  },
  progressValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  progressLabel: {
    fontSize: 10,
    color: '#888',
  },
  nextBadgeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#eee',
  },
  nextBadgeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 107, 0, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  nextBadgeInfo: {
    flex: 1,
  },
  nextBadgeLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  nextBadgeProgressBg: {
    height: 6,
    backgroundColor: '#eee',
    borderRadius: 3,
    marginBottom: 4,
    overflow: 'hidden',
  },
  nextBadgeProgressFill: {
    height: '100%',
    backgroundColor: '#FF6B00',
    borderRadius: 3,
  },
  nextBadgeDesc: {
    fontSize: 12,
    color: '#888',
  },
  actionGrid: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 25,
  },
  actionCard: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    gap: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  statsContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});
