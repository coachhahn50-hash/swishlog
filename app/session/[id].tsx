import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { WorkoutSessionScreen } from '../../screens/WorkoutSessionScreen';

export default function SessionRoute() {
  const { id } = useLocalSearchParams();
  
  return <WorkoutSessionScreen workoutId={id as string} />;
}
