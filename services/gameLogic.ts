import { GameState, ShotEvent, Team, INITIAL_BALLS } from '../types';
import { getBallType as resolveBallType, RULES } from '../constants';

export const initializeGame = (teamA: Team, teamB: Team, playersMap: any): GameState => {
  return {
    status: 'playing',
    teams: [teamA, teamB],
    players: playersMap,
    currentTurn: {
      teamId: teamA.id, // Usually winner of lag, defaulting to Team A
      playerId: teamA.playerIds[0],
      isBallInHand: true, // Start with ball in hand behind line
    },
    ballsOnTable: [...INITIAL_BALLS],
    tableOpen: true,
    history: [],
    winnerId: null,
    winReason: null,
  };
};

/**
 * The Core State Machine
 * Calculates the next state of the game based on the current state and the shot outcome.
 */
export const processShot = (currentState: GameState, shot: Omit<ShotEvent, 'id' | 'timestamp' | 'teamId'>): GameState => {
  const nextState: GameState = JSON.parse(JSON.stringify(currentState));
  const currentTeamIndex = nextState.teams.findIndex(t => t.id === nextState.currentTurn.teamId);
  const currentTeam = nextState.teams[currentTeamIndex];
  const opponentTeamIndex = (currentTeamIndex + 1) % 2;
  const opponentTeam = nextState.teams[opponentTeamIndex];

  // 1. Record the shot
  const newShotEvent: ShotEvent = {
    ...shot,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    teamId: currentTeam.id,
  };
  nextState.history.push(newShotEvent);

  // 2. Update Balls on Table
  nextState.ballsOnTable = nextState.ballsOnTable.filter(b => !shot.ballsPotted.includes(b));

  // --- 8-BALL END GAME CONDITIONS ---

  const eightBallPotted = shot.ballsPotted.includes(RULES.EIGHT_BALL_NUMBER);
  
  // Rule: Potting 8-ball on the break
  if (shot.isBreakShot && eightBallPotted) {
    // Simplified rule: Win (APA style sometimes) or Spot. 
    // Let's go with strict: 8-ball potted on break is not a loss, but usually re-rack or spot.
    // For this app, let's treat it as a Win for simplicity to end the game, or we'd need a "Spot Ball" UI.
    // Let's implement: Win.
    nextState.status = 'game_over';
    nextState.winnerId = currentTeam.id;
    nextState.winReason = '8-Ball potted on break!';
    return nextState;
  }

  // Rule: Potting 8-ball during game
  if (eightBallPotted) {
    nextState.status = 'game_over';
    
    const hasBallsLeft = currentState.ballsOnTable.some(b => {
        const type = resolveBallType(b);
        return currentTeam.assignedGroup === type;
    });

    if (shot.isFoul) {
      nextState.winnerId = opponentTeam.id;
      nextState.winReason = 'Foul while potting the 8-Ball.';
    } else if (currentTeam.assignedGroup === null) {
      // Potting 8 before establishing group is a loss
      nextState.winnerId = opponentTeam.id;
      nextState.winReason = 'Potted 8-Ball before groups established.';
    } else if (hasBallsLeft) {
      // Potting 8 before clearing suit
      nextState.winnerId = opponentTeam.id;
      nextState.winReason = 'Potted 8-Ball early (balls remaining).';
    } else {
      // Valid win
      nextState.winnerId = currentTeam.id;
      nextState.winReason = '8-Ball potted legally. Victory!';
      // Update score
      nextState.teams[currentTeamIndex].score += 1;
    }
    return nextState;
  }

  // --- FOUL HANDLING ---

  if (shot.isFoul) {
    // Switch turn
    nextState.currentTurn.teamId = opponentTeam.id;
    nextState.currentTurn.isBallInHand = true;
    
    // Rotate player for the NEW team (opponent)
    rotatePlayer(nextState, opponentTeamIndex);
    return nextState;
  }

  // --- OPEN TABLE LOGIC ---
  
  if (nextState.tableOpen && !shot.isBreakShot) {
    const legalPottedBalls = shot.ballsPotted.filter(b => b !== RULES.EIGHT_BALL_NUMBER && b !== 0);
    
    if (legalPottedBalls.length > 0) {
        // First ball potted defines the group (simplified WPA)
        const firstPottedType = resolveBallType(legalPottedBalls[0]);
        
        if (firstPottedType === 'solid' || firstPottedType === 'stripe') {
            nextState.tableOpen = false;
            nextState.teams[currentTeamIndex].assignedGroup = firstPottedType;
            nextState.teams[opponentTeamIndex].assignedGroup = firstPottedType === 'solid' ? 'stripe' : 'solid';
        }
    }
  }

  // --- TURN CONTINUATION LOGIC ---

  let turnContinues = false;

  // Did they pot a legal ball?
  const ballsPotted = shot.ballsPotted.filter(b => b !== 0 && b !== 8);
  
  if (ballsPotted.length > 0) {
    if (nextState.tableOpen) {
       // On open table, if you pot anything (and no foul), you continue
       turnContinues = true;
    } else {
       // Must pot OWN group
       const myGroup = nextState.teams[currentTeamIndex].assignedGroup;
       const pottedMyGroup = ballsPotted.some(b => resolveBallType(b) === myGroup);
       if (pottedMyGroup) {
         turnContinues = true;
       }
    }
  }

  if (turnContinues) {
    // Same player, ball NOT in hand
    nextState.currentTurn.isBallInHand = false;
  } else {
    // Switch Turn
    nextState.currentTurn.teamId = opponentTeam.id;
    nextState.currentTurn.isBallInHand = false; // Normal switch, unless foul (handled above)
    rotatePlayer(nextState, opponentTeamIndex);
  }

  return nextState;
};

// Helper to rotate the player index for a specific team
const rotatePlayer = (state: GameState, teamIndex: number) => {
    const team = state.teams[teamIndex];
    const playerIds = team.playerIds;
    
    // In this simplified model, we don't track who shot last for the team in the global state explicitly
    // except via history. Let's find the last shot by this team.
    const lastShotByTeam = [...state.history].reverse().find(s => s.teamId === team.id);
    
    let nextPlayerId = playerIds[0];
    
    if (lastShotByTeam) {
        const lastPlayerIndex = playerIds.indexOf(lastShotByTeam.playerId);
        const nextIndex = (lastPlayerIndex + 1) % playerIds.length;
        nextPlayerId = playerIds[nextIndex];
    }
    
    state.currentTurn.playerId = nextPlayerId;
};