export type BallType = 'solid' | 'stripe' | 'eight' | 'cue';

export interface Ball {
  number: number;
  type: BallType;
  color: string; // Hex code for visualization
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
}

export interface Team {
  id: string;
  name: string;
  playerIds: string[];
  assignedGroup: 'solid' | 'stripe' | null;
  score: number; // Games won
}

export interface ShotEvent {
  id: string;
  timestamp: number;
  playerId: string;
  teamId: string;
  firstContactBall: number | null; // Null if missed everything
  ballsPotted: number[]; // Array of ball numbers
  isFoul: boolean;
  foulReason?: 'scratch' | 'wrong_ball' | 'no_rail' | 'ball_off_table' | 'other';
  isBreakShot: boolean;
  commentary?: string; // AI generated commentary
}

export interface GameState {
  status: 'setup' | 'playing' | 'game_over';
  teams: Team[];
  players: Record<string, Player>;
  currentTurn: {
    teamId: string;
    playerId: string;
    isBallInHand: boolean;
  };
  ballsOnTable: number[];
  tableOpen: boolean;
  history: ShotEvent[];
  winnerId: string | null; // Team ID
  winReason: string | null;
}

export const BALL_COLORS: Record<number, string> = {
  0: '#ffffff', // Cue
  1: '#facc15', // Yellow
  2: '#1d4ed8', // Blue
  3: '#ef4444', // Red
  4: '#7e22ce', // Purple
  5: '#f97316', // Orange
  6: '#15803d', // Green
  7: '#b91c1c', // Maroon
  8: '#000000', // Black
  9: '#facc15',
  10: '#1d4ed8',
  11: '#ef4444',
  12: '#7e22ce',
  13: '#f97316',
  14: '#15803d',
  15: '#b91c1c',
};

export const INITIAL_BALLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
