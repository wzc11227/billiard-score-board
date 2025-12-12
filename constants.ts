export const RULES = {
  EIGHT_BALL_NUMBER: 8,
  CUE_BALL_NUMBER: 0,
};

// Map ball number to type
export const getBallType = (num: number): 'solid' | 'stripe' | 'eight' | 'cue' => {
  if (num === 0) return 'cue';
  if (num === 8) return 'eight';
  if (num >= 1 && num <= 7) return 'solid';
  return 'stripe';
};
