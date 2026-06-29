import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, Dimensions } from 'react-native';
import { Trophy, Medal, TrendingUp, Target, Flame } from 'lucide-react-native';

interface PlayerRanking {
  id: string;
  name: string;
  totalMakes: number;
  totalAttempts: number;
  currentStreak: number;
}

const MOCK_PLAYERS: PlayerRanking[] = [
  { id: '1', name: 'Jordan Thompson (You)', totalMakes: 850, totalAttempts: 1200, currentStreak: 12 },
  { id: '2', name: 'Sarah Miller', totalMakes: 720, totalAttempts: 950, currentStreak: 8 },
  { id: '3', name: 'Marcus Smart', totalMakes: 980, totalAttempts: 1500, currentStreak: 15 },
  { id: '4', name: 'Elena Delle', totalMakes: 590, totalAttempts: 700, currentStreak: 5 },
  { id: '5', name: 'Stephen Curry', totalMakes: 1250, totalAttempts: 1400, currentStreak: 20 },
  { id: '6', name: 'Aja Wilson', totalMakes: 500, totalAttempts: 900, currentStreak: 3 },
  { id: '7', name: 'Diana Taurasi', totalMakes: 480, totalAttempts: 650, currentStreak: 7 },
  { id: '8', name: 'Kevin Durant', totalMakes: 1100, totalAttempts: 1500, currentStreak: 10 },
];

const TEAM_GOAL = 100000;
const TEAM_PROGRESS = 12450;

type SortCategory = 'makes' | 'accuracy' | 'streak';

export default function LeaderboardScreen() {
  const [sortBy, setSortBy] = useState<SortCategory>('makes');

  const sortedData = useMemo(() => {
    let data = [...MOCK_PLAYERS];
    if (sortBy === 'makes') {
      return data.sort((a, b) => b.totalMakes - a.totalMakes);
    } else if (sortBy === 'accuracy') {
      // Filter for accuracy: min 50 shots
      return data
        .filter(p => p.totalAttempts >= 50)
        .sort((a, b) => (b.totalMakes / b.totalAttempts) - (a.totalMakes / a.totalAttempts));
    } else {
      return data.sort((a, b) => b.currentStreak - a.currentStreak);
    }
  }, [sortBy]);

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Leaderboard</Text>
      
      <View style={styles.challengeCard}>
        <View style={styles.challengeHeader}>
          <Text style={styles.challengeTitle}>Team Summer Challenge</Text>
          <Text style={styles.challengeStats}>{TEAM_PROGRESS.toLocaleString()} / {TEAM_GOAL.toLocaleString()}</Text>
        </View>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${(TEAM_PROGRESS / TEAM_GOAL) * 100}%` }]} />
        </View>
        <Text style={styles.challengeDesc}>Team is 12% of the way to the 100k Club!</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, sortBy === 'makes' && styles.activeTab]} 
          onPress={() => setSortBy('makes')}
        >
          <TrendingUp size={16} color={sortBy === 'makes' ? '#fff' : '#888'} />
          <Text style={[styles.tabText, sortBy === 'makes' && styles.activeTabText]}>By Makes</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, sortBy === 'accuracy' && styles.activeTab]} 
          onPress={() => setSortBy('accuracy')}
        >
          <Target size={16} color={sortBy === 'accuracy' ? '#fff' : '#888'} />
          <Text style={[styles.tabText, sortBy === 'accuracy' && styles.activeTabText]}>By Accuracy</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, sortBy === 'streak' && styles.activeTab]} 
          onPress={() => setSortBy('streak')}
        >
          <Flame size={16} color={sortBy === 'streak' ? '#fff' : '#888'} />
          <Text style={[styles.tabText, sortBy === 'streak' && styles.activeTabText]}>By Streak</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPlayer = ({ item, index }: { item: PlayerRanking, index: number }) => {
    const accuracy = Math.round((item.totalMakes / item.totalAttempts) * 100);
    const isCurrentUser = item.id === '1';
    
    let RankIcon = null;
    let iconColor = '#666';
    
    if (index === 0) {
      RankIcon = Trophy;
      iconColor = '#FFD700'; // Gold
    } else if (index === 1) {
      RankIcon = Medal;
      iconColor = '#C0C0C0'; // Silver
    } else if (index === 2) {
      RankIcon = Medal;
      iconColor = '#CD7F32'; // Bronze
    }

    return (
      <View style={[styles.playerRow, isCurrentUser && styles.currentUserRow]}>
        <View style={styles.rankCol}>
          {RankIcon ? (
            <RankIcon size={24} color={iconColor} fill={index === 0 ? iconColor : 'transparent'} />
          ) : (
            <Text style={styles.rankText}>{index + 1}</Text>
          )}
        </View>

        <View style={styles.avatarCol}>
          <View style={[styles.avatar, { backgroundColor: isCurrentUser ? '#FF6B00' : '#333' }]}>
            <Text style={styles.avatarText}>{item.name[0]}</Text>
          </View>
        </View>

        <View style={styles.infoCol}>
          <Text style={[styles.playerName, isCurrentUser && styles.currentUserText]}>{item.name}</Text>
          <View style={styles.playerSubRow}>
            {item.currentStreak >= 3 && (
                <View style={styles.streakBadge}>
                    <Flame size={12} color="#FF6B00" fill="#FF6B00" />
                    <Text style={styles.streakText}>{item.currentStreak}</Text>
                </View>
            )}
            <Text style={styles.statDetail}>{item.totalAttempts.toLocaleString()} attempts</Text>
          </View>
        </View>

        <View style={styles.scoreCol}>
          <Text style={styles.makesText}>{item.totalMakes.toLocaleString()}</Text>
          <Text style={styles.accuracyText}>{accuracy}%</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={sortedData}
        ListHeaderComponent={renderHeader}
        renderItem={renderPlayer}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        stickyHeaderIndices={[0]} // This might make the dark header stick
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#1a1a1a',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  challengeCard: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  challengeTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  challengeStats: {
    color: '#FF6B00',
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#444',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FF6B00',
    borderRadius: 4,
  },
  challengeDesc: {
    color: '#aaa',
    fontSize: 12,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#333',
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#FF6B00',
  },
  tabText: {
    color: '#888',
    fontSize: 14,
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#fff',
  },
  listContent: {
    paddingBottom: 40,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  currentUserRow: {
    backgroundColor: 'rgba(255, 107, 0, 0.05)',
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B00',
  },
  rankCol: {
    width: 40,
    alignItems: 'center',
  },
  rankText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  avatarCol: {
    marginLeft: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  infoCol: {
    flex: 1,
    marginLeft: 12,
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  currentUserText: {
    color: '#FF6B00',
  },
  playerSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(255, 107, 0, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  streakText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FF6B00',
  },
  statDetail: {
    fontSize: 12,
    color: '#888',
  },
  scoreCol: {
    alignItems: 'flex-end',
  },
  makesText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  accuracyText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
});
