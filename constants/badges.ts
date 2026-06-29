export type BadgeCriteriaType = 'total_makes' | 'accuracy' | 'streak' | 'session_count' | 'daily_shots' | 'team_challenge';

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconName: string;
  criteriaType: BadgeCriteriaType;
  criteriaValue: number;
  minShots?: number; // For accuracy
}

export const BADGE_LIBRARY: Badge[] = [
  {
    id: 'first_shot',
    name: 'First Shot',
    description: 'Log your first workout.',
    iconName: 'target',
    criteriaType: 'session_count',
    criteriaValue: 1,
  },
  {
    id: 'century_mark',
    name: 'Century Mark',
    description: '100 total makes.',
    iconName: 'award',
    criteriaType: 'total_makes',
    criteriaValue: 100,
  },
  {
    id: '500_club',
    name: '500 Club',
    description: '500 total makes.',
    iconName: 'award',
    criteriaType: 'total_makes',
    criteriaValue: 500,
  },
  {
    id: '10k_club',
    name: '10K Club',
    description: '10,000 total makes (the big one!).',
    iconName: 'award',
    criteriaType: 'total_makes',
    criteriaValue: 10000,
  },
  {
    id: 'sharp_shooter',
    name: 'Sharp Shooter',
    description: '70%+ accuracy in a single session (min 20 shots).',
    iconName: 'crosshair',
    criteriaType: 'accuracy',
    criteriaValue: 70,
    minShots: 20,
  },
  {
    id: 'iron_man',
    name: 'Iron Man',
    description: '7 consecutive days.',
    iconName: 'flame',
    criteriaType: 'streak',
    criteriaValue: 7,
  },
  {
    id: 'dedication',
    name: 'Dedication',
    description: '14 consecutive days.',
    iconName: 'calendar',
    criteriaType: 'streak',
    criteriaValue: 14,
  },
  {
    id: 'unstoppable',
    name: 'Unstoppable',
    description: '30 consecutive days.',
    iconName: 'shield',
    criteriaType: 'streak',
    criteriaValue: 30,
  },
  {
    id: 'team_player',
    name: 'Team Player',
    description: 'Complete a team challenge.',
    iconName: 'users',
    criteriaType: 'team_challenge',
    criteriaValue: 1,
  },
  {
    id: 'grinder',
    name: 'Grinder',
    description: '50+ shots in a single day.',
    iconName: 'zap',
    criteriaType: 'daily_shots',
    criteriaValue: 50,
  },
];
