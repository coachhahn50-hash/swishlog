export interface WorkoutTemplate {
  id: string;
  name: string;
  description: string;
  spotIds: string[];
  isVideoDemo?: boolean;
}

export const WORKOUT_LIBRARY: WorkoutTemplate[] = [
  {
    id: 'mikan_drill',
    name: 'Mikan Drill',
    description: 'Continuous layups alternating between left and right sides of the rim.',
    spotIds: ['left_block', 'right_block'],
  },
  {
    id: 'corner_3s',
    name: 'Corner 3s',
    description: 'High volume shooting from both corners.',
    spotIds: ['left_corner_3', 'right_corner_3'],
  },
  {
    id: 'free_throw_focus',
    name: 'Free Throw Focus',
    description: 'Master the most important uncontested shot in the game.',
    spotIds: ['free_throw'],
  },
  {
    id: 'around_the_world',
    name: 'Around the World',
    description: 'Full perimeter shooting challenge.',
    spotIds: [
        'left_corner_3', 
        'left_wing_3', 
        'top_key_3', 
        'right_wing_3', 
        'right_corner_3'
    ],
  },
  {
    id: 'elbow_work',
    name: 'Elbow Work',
    description: 'Mid-range jump shots from the elbows.',
    spotIds: ['left_elbow', 'right_elbow'],
  },
];
