import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Award, Flame, TrendingUp, Target, ChevronRight, Settings, User } from 'lucide-react-native';
import { useStreaks } from '../../hooks/useStreaks';
import { useBadges } from '../../hooks/useBadges';

const { width } = Dimensions.get('window');
const BADGE_SIZE = (width - 60) / 3;

export default function ProfileScreen() {
  const { currentStreak, longestStreak } = useStreaks();
  const { getEarnedBadges, getNextBadges } = useBadges();

  // Mock stats
  const mockStats = {
    totalMakes: 450,
    totalAttempts: 700,
    sessionCount: 8,
    currentStreak: currentStreak,
    dailyShots: 25,
    teamChallengesCompleted: 0,
  };

  const earnedBadges = getEarnedBadges();
  const nextBadges = getNextBadges(mockStats);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
                <User size={40} color="#fff" />
            </View>
            <TouchableOpacity style={styles.settingsBtn}>
                <Settings size={20} color="#666" />
            </TouchableOpacity>
        </View>
        <Text style={styles.name}>Jordan Thompson</Text>
        <Text style={styles.team}>Varsity Basketball • #23</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
            <Text style={styles.statValue}>{currentStreak}</Text>
            <Text style={styles.statLabel}>Current Streak</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
            <Text style={styles.statValue}>{longestStreak}</Text>
            <Text style={styles.statLabel}>Longest Streak</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
            <Text style={styles.statValue}>{earnedBadges.length}</Text>
            <Text style={styles.statLabel}>Badges</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Earned Badges</Text>
      <View style={styles.badgeGrid}>
        {earnedBadges.map(badge => (
            <View key={badge.id} style={styles.badgeItem}>
                <View style={styles.badgeIconBg}>
                    <Award size={32} color="#FF6B00" />
                </View>
                <Text style={styles.badgeName} numberOfLines={1}>{badge.name}</Text>
            </View>
        ))}
        {earnedBadges.length === 0 && (
            <Text style={styles.emptyText}>No badges earned yet. Keep shooting!</Text>
        )}
      </View>

      <Text style={styles.sectionTitle}>Next Milestones</Text>
      {nextBadges.slice(0, 3).map(badge => (
          <View key={badge.id} style={styles.milestoneCard}>
              <View style={styles.milestoneIcon}>
                  <Target size={24} color="#FF6B00" />
              </View>
              <View style={styles.milestoneInfo}>
                  <Text style={styles.milestoneName}>{badge.name}</Text>
                  <Text style={styles.milestoneDesc}>{badge.description}</Text>
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: `${badge.progress * 100}%` }]} />
                    </View>
                    <Text style={styles.progressText}>{badge.progressText}</Text>
                  </View>
              </View>
          </View>
      ))}

      <TouchableOpacity style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FF6B00',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  team: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#eee',
    height: '100%',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 15,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 30,
  },
  badgeItem: {
    width: BADGE_SIZE,
    alignItems: 'center',
    marginBottom: 15,
  },
  badgeIconBg: {
    width: BADGE_SIZE - 10,
    height: BADGE_SIZE - 10,
    borderRadius: (BADGE_SIZE - 10) / 2,
    backgroundColor: 'rgba(255, 107, 0, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 0, 0.2)',
  },
  badgeName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  emptyText: {
    color: '#888',
    fontStyle: 'italic',
  },
  milestoneCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  milestoneIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 107, 0, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  milestoneInfo: {
    flex: 1,
  },
  milestoneName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  milestoneDesc: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    marginBottom: 10,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: '#eee',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FF6B00',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FF6B00',
    width: 80,
  },
  logoutBtn: {
    marginTop: 20,
    paddingVertical: 15,
    alignItems: 'center',
  },
  logoutText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
  },
});
