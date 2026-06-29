export interface CourtSpot {
  id: string;
  name: string;
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage (of half court)
}

export const COURT_SPOTS: CourtSpot[] = [
  { id: 'left_corner_3', name: 'Bottom Left Corner', x: 5, y: 5 },
  { id: 'left_wing_3', name: 'Left Wing', x: 15, y: 35 },
  { id: 'top_key_3', name: 'Top of Key', x: 50, y: 48 },
  { id: 'right_wing_3', name: 'Right Wing', x: 85, y: 35 },
  { id: 'right_corner_3', name: 'Bottom Right Corner', x: 95, y: 5 },
  { id: 'left_elbow', name: 'Left Elbow', x: 38, y: 28 },
  { id: 'free_throw', name: 'Free Throw Line', x: 50, y: 28 },
  { id: 'right_elbow', name: 'Right Elbow', x: 62, y: 28 },
  { id: 'left_block', name: 'Left Block', x: 38, y: 8 },
  { id: 'right_block', name: 'Right Block', x: 62, y: 8 },
];
