import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Alert, FlatList } from 'react-native';
import { BasketballCourt } from '../../components/BasketballCourt';
import { WORKOUT_LIBRARY, WorkoutTemplate } from '../../constants/workout-library';
import { Plus, ChevronLeft, Save, Video, ClipboardList, Send, X, Play } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function WorkoutScreen() {
  const router = useRouter();
  const [view, setView] = useState<'list' | 'create'>('list');
  const [customWorkouts, setCustomWorkouts] = useState<WorkoutTemplate[]>([]);
  
  // Create Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSpots, setSelectedSpots] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [activeSpot, setActiveSpot] = useState<string | null>(null);

  const handleSpotPress = (spotId: string) => {
    setActiveSpot(spotId);
    if (selectedSpots.includes(spotId)) {
      setSelectedSpots(selectedSpots.filter(id => id !== spotId));
    } else {
      setSelectedSpots([...selectedSpots, spotId]);
    }
  };

  const handleSave = () => {
    if (!name.trim() || selectedSpots.length === 0) {
      Alert.alert('Error', 'Please provide a name and select at least one spot.');
      return;
    }

    const newWorkout: WorkoutTemplate = {
      id: `custom_${Date.now()}`,
      name,
      description,
      spotIds: selectedSpots,
      isVideoDemo: !!videoUrl,
    };

    setCustomWorkouts([newWorkout, ...customWorkouts]);
    resetForm();
    setView('list');
    Alert.alert('Success', 'Workout created!');
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setSelectedSpots([]);
    setVideoUrl('');
    setActiveSpot(null);
  };

  const renderWorkoutCard = (workout: WorkoutTemplate, isSystem: boolean) => (
    <View key={workout.id} style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{workout.name}</Text>
        {isSystem && <View style={styles.systemBadge}><Text style={styles.systemBadgeText}>SYSTEM</Text></View>}
      </View>
      <Text style={styles.cardDesc} numberOfLines={2}>{workout.description}</Text>
      <View style={styles.cardFooter}>
        <View style={styles.stat}>
          <ClipboardList size={14} color="#666" />
          <Text style={styles.statText}>{workout.spotIds.length} Spots</Text>
        </View>
        {workout.isVideoDemo && (
          <View style={styles.stat}>
            <Video size={14} color="#666" />
            <Text style={styles.statText}>Demo</Text>
          </View>
        )}
        <TouchableOpacity style={styles.assignButton} onPress={() => Alert.alert('Assign', `Assigning ${workout.name} to team...`)}>
          <Send size={14} color="#fff" />
          <Text style={styles.assignButtonText}>Assign</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.assignButton, { backgroundColor: '#FF6B00' }]} 
          onPress={() => router.push(`/session/${workout.id}`)}
        >
          <Play size={14} color="#fff" />
          <Text style={styles.assignButtonText}>Start</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (view === 'create') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setView('list')} style={styles.backButton}>
            <ChevronLeft size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Build Workout</Text>
          <TouchableOpacity onPress={handleSave}>
            <Save size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Workout Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Corner Specialist"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Instructions for the players..."
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Video URL (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="YouTube link"
              value={videoUrl}
              onChangeText={setVideoUrl}
            />
          </View>

          <Text style={styles.label}>Select Spots</Text>
          <Text style={styles.helperText}>Tap the spots on the court to include them.</Text>
          
          <BasketballCourt
            mode="log" // Using log mode to show the selected spot
            onSpotPress={handleSpotPress}
            selectedSpotId={activeSpot}
            showLabels={false}
          />
          
          <View style={styles.selectedSpotsList}>
            <Text style={styles.subLabel}>Active Selection: {selectedSpots.length} spots</Text>
            <View style={styles.chipsContainer}>
                {selectedSpots.map(id => (
                    <View key={id} style={styles.chip}>
                        <Text style={styles.chipText}>{id.replace(/_/g, ' ')}</Text>
                        <TouchableOpacity onPress={() => setSelectedSpots(selectedSpots.filter(sid => sid !== id))}>
                           <X size={14} color="#fff" style={{ marginLeft: 4 }} />
                        </TouchableOpacity>
                    </View>
                ))}
            </View>
          </View>
          
          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Workouts</Text>
        <TouchableOpacity onPress={() => setView('create')} style={styles.addButton}>
          <Plus size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>Custom Drills</Text>
        {customWorkouts.length === 0 ? (
          <Text style={styles.emptyText}>No custom workouts yet. Tap + to build one.</Text>
        ) : (
          customWorkouts.map(w => renderWorkoutCard(w, false))
        )}

        <Text style={styles.sectionTitle}>Drill Library</Text>
        {WORKOUT_LIBRARY.map(workout => renderWorkoutCard(workout, true))}
        
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f4',
  },
  header: {
    backgroundColor: '#1a1a1a',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#FF6B00',
    borderRadius: 20,
    padding: 4,
  },
  backButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 15,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  systemBadge: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  systemBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#666',
  },
  cardDesc: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
    gap: 15,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: '#666',
  },
  assignButton: {
    marginLeft: 'auto',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  assignButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#444',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  subLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 12,
    color: '#888',
    marginBottom: 10,
    fontStyle: 'italic',
  },
  selectedSpotsList: {
    marginTop: 20,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#FF6B00',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  chipText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
    fontStyle: 'italic',
  }
});
