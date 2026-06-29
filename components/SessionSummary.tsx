import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { BasketballCourt } from './BasketballCourt';
import { SpotStat, SessionResult } from '../hooks/useShootingSession';
import { Award, Flame } from 'lucide-react-native';

interface SessionSummaryProps {
  workoutName: string;
  result: SessionResult;
  onDone: () => void;
}

export const SessionSummary: React.FC<SessionSummaryProps> = ({
  workoutName,
  result,
  onDone,
}) => {
  const { totalAttempts, totalMakes, accuracy, duration, spotStats, newBadges, streak, streakUpdated } = result;

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Workout Summary</Text>
      <Text style={styles.subtitle}>{workoutName}</Text>

      {streakUpdated && (
        <View style={styles.streakAlert}>
          <Flame size={24} color="#FF6B00" fill="#FF6B00" />
          <View>
            <Text style={styles.streakTitle}>{streak.currentStreak} Day Streak!</Text>
            <Text style={styles.streakSub}>Keep it up, you're on fire.</Text>
          </View>
        </View>
      )}

      <View style={styles.mainStats}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{Math.round(accuracy)}%</Text>
          <Text style={styles.statLabel}>Accuracy</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{totalMakes}/{totalAttempts}</Text>
          <Text style={styles.statLabel}>Makes</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{formatDuration(duration)}</Text>
          <Text style={styles.statLabel}>Time</Text>
        </View>
      </View>

      {newBadges.length > 0 && (
        <View style={styles.badgesSection}>
          <Text style={styles.sectionTitle}>New Badges Earned!</Text>
          {newBadges.map(badge => (
            <View key={badge.id} style={styles.badgeCard}>
              <View style={styles.badgeIconBg}>
                <Award size={24} color="#FF6B00" />
              </View>
              <View style={styles.badgeInfo}>
                <Text style={styles.badgeName}>{badge.name}</Text>
                <Text style={styles.badgeDesc}>{badge.description}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      <Text style={styles.sectionTitle}>Heatmap</Text>
      <BasketballCourt 
        mode="heatmap"
        shotData={spotStats}
        showLabels={false}
      />

      <Text style={styles.sectionTitle}>Spot Breakdown</Text>
      {spotStats.map(stat => (
        <View key={stat.spotId} style={styles.spotRow}>
          <Text style={styles.spotName}>{stat.spotId.replace(/_/g, ' ')}</Text>
          <View style={styles.spotStats}>
            <Text style={styles.spotAccuracy}>
                {stat.attempts > 0 ? Math.round((stat.makes / stat.attempts) * 100) : 0}%
            </Text>
            <Text style={styles.spotCount}>{stat.makes}/{stat.attempts}</Text>
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.button} onPress={onDone}>
        <Text style={styles.buttonText}>Back to Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  streakAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 0, 0.1)',
    width: '100%',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    gap: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 0, 0.2)',
  },
  streakTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B00',
  },
  streakSub: {
    fontSize: 14,
    color: '#666',
  },
  mainStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 12,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B00',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  badgesSection: {
    width: '100%',
    marginBottom: 10,
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
    gap: 15,
  },
  badgeIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 107, 0, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeInfo: {
    flex: 1,
  },
  badgeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  badgeDesc: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    alignSelf: 'flex-start',
    marginTop: 20,
    marginBottom: 15,
    color: '#1a1a1a',
  },
  spotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  spotName: {
    fontSize: 14,
    color: '#333',
    textTransform: 'capitalize',
  },
  spotStats: {
    alignItems: 'flex-end',
  },
  spotAccuracy: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B00',
  },
  spotCount: {
    fontSize: 12,
    color: '#666',
  },
  button: {
    backgroundColor: '#FF6B00',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
