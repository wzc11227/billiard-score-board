import React, { useState } from 'react';
import SetupScreen from './components/SetupScreen';
import GameScreen from './components/GameScreen';
import { GameState, Team, Player } from './types';
import { initializeGame } from './services/gameLogic';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<'setup' | 'game'>('setup');
  const [initialGameState, setInitialGameState] = useState<GameState | null>(null);

  const handleStartGame = (teamA: Team, teamB: Team) => {
    // 1. Recover full player lists from the hidden DOM elements in SetupScreen 
    // (This is a workaround for the props complexity discussed in SetupScreen.tsx)
    // Or simpler: Just re-map the input data if we passed it correctly.
    // Actually, let's fix the data flow properly.
    
    // In SetupScreen, we constructed `Team` objects but with dummy IDs if we didn't pass the map.
    // The `teamA` and `teamB` objects passed here have player IDs like "a-0", "a-1".
    // We need to create the `players` map.
    
    const playersMap: Record<string, Player> = {};
    const teamANames = JSON.parse(document.getElementById('team-a-raw')?.innerText || '[]');
    const teamBNames = JSON.parse(document.getElementById('team-b-raw')?.innerText || '[]');

    // Reconstruct Team A Players
    teamA.playerIds.forEach((pid, index) => {
        playersMap[pid] = { id: pid, name: teamANames[index] || `Player ${index+1}`, teamId: teamA.id };
    });

    // Reconstruct Team B Players
    teamB.playerIds.forEach((pid, index) => {
        playersMap[pid] = { id: pid, name: teamBNames[index] || `Player ${index+1}`, teamId: teamB.id };
    });

    const newState = initializeGame(teamA, teamB, playersMap);
    setInitialGameState(newState);
    setCurrentScreen('game');
  };

  const handleGameEnd = (winnerId: string) => {
    // We could show a modal or just let the GameScreen handle the view.
    // GameScreen handles the "Game Over" view internally based on state.
  };

  const handleRematch = () => {
    if (initialGameState) {
        // Reset Logic: Keep teams, reset board
        const teamA = initialGameState.teams[0];
        const teamB = initialGameState.teams[1];
        // Reset scores or keep match score? 
        // For simplicity, strict rematch (new game) but keep player names.
        // We need to extract current scores if we wanted a "Race to X".
        const newState = initializeGame(teamA, teamB, initialGameState.players);
        setInitialGameState(newState);
        // Force re-mount of game screen to reset internal state if any
        setCurrentScreen('setup'); 
        setTimeout(() => setCurrentScreen('game'), 0);
    }
  };

  return (
    <div className="font-sans">
      {currentScreen === 'setup' && (
        <SetupScreen onStartGame={handleStartGame} />
      )}
      {currentScreen === 'game' && initialGameState && (
        <GameScreen 
            initialState={initialGameState} 
            onGameEnd={handleGameEnd} 
            onRematch={handleRematch}
            onExit={() => setCurrentScreen('setup')}
        />
      )}
    </div>
  );
};

export default App;
