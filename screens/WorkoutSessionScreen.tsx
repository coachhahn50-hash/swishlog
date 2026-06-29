import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert, Modal } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { BasketballCourt } from '../components/BasketballCourt';
import { SessionSummary } from '../components/SessionSummary';
import { WORKOUT_LIBRARY } from '../constants/workout-library';
import { useShootingSession } from '../hooks/useShootingSession';
import { ChevronLeft, Timer, X } from 'lucide-react-native';

interface WorkoutSessionScreenProps {
  workoutId: string;
}

export const WorkoutSessionScreen: React.FC<WorkoutSessionScreenProps> = ({ workoutId }) => {
  const router = useRouter();
  const { 
    activeWorkout, 
    isSessionActive, 
    lastSessionResult,
    startSession, 
    logShot, 
    finishSession, 
    getSessionStats 
  } = useShootingSession();
  
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const [showLogModal, setShowLogModal] = useState(false);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const template = WORKOUT_LIBRARY.find(w => w.id === workoutId);
    if (template) {
      startSession(template);
      if (template.spotIds.length > 0) {
        setActiveSpotId(template.spotIds[0]);
      }
    } else {
      Alert.alert('Error', 'Workout not found');
      router.back();
    }
  }, [workoutId]);

  useEffect(() => {
    let interval: any;
    if (isSessionActive) {
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isSessionActive]);

  const handleSpotPress = (spotId: string) => {
    setActiveSpotId(spotId);
    setShowLogModal(true);
  };

  const handleLogShot = (isMake: boolean) => {
    if (activeSpotId) {
      logShot(activeSpotId, isMake);
      setShowLogModal(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (!activeWorkout) return null;

  if (!isSessionActive) {
    if (lastSessionResult) {
      return (
        <SessionSummary 
          workoutName={activeWorkout.name}
          result={lastSessionResult}
          onDone={() => router.replace('/(tabs)')}
        />
      );
    }
    // Fallback if result isn't ready yet (shouldn't happen with sync finishSession)
    return null;
  }

  const stats = getSessionStats();

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ 
        title: activeWorkout.name,
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={24} color="#000" />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity onPress={finishSession}>
            <Text style={styles.finishText}>Finish</Text>
          </TouchableOpacity>
        )
      }} />

      <View style={styles.timerBar}>
        <View style={styles.timerItem}>
          <Timer size={16} color="#666" />
          <Text style={styles.timerText}>{formatTime(duration)}</Text>
        </View>
        <View style={styles.statsBar}>
          <Text style={styles.miniStat}>{stats.totalMakes}/{stats.totalAttempts}</Text>
          <Text style={styles.miniStat}>{Math.round(stats.accuracy)}%</Text>
        </View>
      </View>

      <View style={styles.instructionBox}>
          <Text style={styles.instructionText}>Tap a spot on the court to log your shots.</Text>
      </View>

      <BasketballCourt 
        mode="log"
        selectedSpotId={activeSpotId}
        onSpotPress={handleSpotPress}
        shotData={stats.spotStats}
      />

      <Modal
        visible={showLogModal}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{activeSpotId?.replace(/_/g, ' ')}</Text>
                <TouchableOpacity onPress={() => setShowLogModal(false)}>
                    <X size={24} color="#666" />
                </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>Record your shot result:</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.logButton, styles.missButton]}
                onPress={() => handleLogShot(false)}
              >
                <Text style={styles.logButtonText}>MISS</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.logButton, styles.makeButton]}
                onPress={() => handleLogShot(true)}
              >
                <Text style={styles.logButtonText}>MAKE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <TouchableOpacity 
        style={styles.finishButton} 
        onPress={finishSession}
      >
        <Text style={styles.finishButtonText}>Finish Workout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  finishText: {
    color: '#FF6B00',
    fontWeight: 'bold',
    fontSize: 16,
  },
  timerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  timerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  statsBar: {
    flexDirection: 'row',
    gap: 15,
  },
  miniStat: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  instructionBox: {
    padding: 15,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 14,
    color: '#888',
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    width: '100%',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
      marginBottom: 15,
      alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'capitalize',
    color: '#1a1a1a',
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 15,
    width: '100%',
  },
  logButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  makeButton: {
    backgroundColor: '#4CAF50',
  },
  missButton: {
    backgroundColor: '#F44336',
  },
  logButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  finishButton: {
    backgroundColor: '#1a1a1a',
    margin: 20,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 'auto',
  },
  finishButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  }
});
