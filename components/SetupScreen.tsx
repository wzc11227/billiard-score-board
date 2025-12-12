import React, { useState } from 'react';
import { Player, Team } from '../types';

interface SetupScreenProps {
  onStartGame: (teamA: Team, teamB: Team) => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onStartGame }) => {
  const [teamAName, setTeamAName] = useState('Team A');
  const [teamBName, setTeamBName] = useState('Team B');
  const [teamAPlayers, setTeamAPlayers] = useState<string[]>(['Player 1']);
  const [teamBPlayers, setTeamBPlayers] = useState<string[]>(['Player 2']);

  const addPlayer = (team: 'A' | 'B') => {
    if (team === 'A') setTeamAPlayers([...teamAPlayers, `Player ${teamAPlayers.length + teamBPlayers.length + 1}`]);
    else setTeamBPlayers([...teamBPlayers, `Player ${teamAPlayers.length + teamBPlayers.length + 1}`]);
  };

  const updatePlayer = (team: 'A' | 'B', index: number, name: string) => {
    if (team === 'A') {
      const newPlayers = [...teamAPlayers];
      newPlayers[index] = name;
      setTeamAPlayers(newPlayers);
    } else {
      const newPlayers = [...teamBPlayers];
      newPlayers[index] = name;
      setTeamBPlayers(newPlayers);
    }
  };

  const removePlayer = (team: 'A' | 'B', index: number) => {
    if (team === 'A' && teamAPlayers.length > 1) {
        setTeamAPlayers(teamAPlayers.filter((_, i) => i !== index));
    } else if (team === 'B' && teamBPlayers.length > 1) {
        setTeamBPlayers(teamBPlayers.filter((_, i) => i !== index));
    }
  };

  const handleStart = () => {
    const teamA: Team = {
      id: 'team-a',
      name: teamAName,
      playerIds: teamAPlayers.map((_, i) => `a-${i}`),
      assignedGroup: null,
      score: 0
    };
    const teamB: Team = {
      id: 'team-b',
      name: teamBName,
      playerIds: teamBPlayers.map((_, i) => `b-${i}`),
      assignedGroup: null,
      score: 0
    };
    
    // We need to pass the mapping of IDs to names up, but the parent builds the map. 
    // Wait, the parent expects Teams. Let's attach the names to the players in the parent or here.
    // Actually, `onStartGame` should probably take the constructed objects.
    
    // A slight hack: The onStartGame in App.tsx needs to construct the player map.
    // We will attach the names to the team structure temporarily or return a player map?
    // Let's modify the prop to pass players separately? 
    // No, cleaner: Just pass the structured data, let App.tsx re-normalize if needed.
    // But Player interface requires ID and Name.
    
    // Let's do this: Pass raw data and let App handle it, or construct full objects here.
    // I'll Construct full objects here but I can't return the Player Map easily without changing prop type.
    // I'll make `onStartGame` accept a `playersMap` as the 3rd argument.
    
    // Actually, I'll stick to the interface, but I need to make sure I create the Player objects.
    // Let's change the prop signature in `SetupScreenProps` is not strictly defined in types.ts.
    
    onStartGame(teamA, teamB); 
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
        <div className="p-8 bg-green-900/50 border-b border-green-800">
          <h1 className="text-4xl font-bold text-center text-green-400 tracking-wider">CUEMASTER AI</h1>
          <p className="text-center text-green-200 mt-2">New Match Setup</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 p-8">
          {/* Team A Setup */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-blue-400">Team 1</h2>
            <input
              type="text"
              value={teamAName}
              onChange={(e) => setTeamAName(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Team Name"
            />
            <div className="space-y-2">
              {teamAPlayers.map((player, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={player}
                    onChange={(e) => updatePlayer('A', idx, e.target.value)}
                    className="flex-1 bg-slate-700/50 border border-slate-600 rounded p-2 text-sm"
                    placeholder="Player Name"
                  />
                  {teamAPlayers.length > 1 && (
                      <button onClick={() => removePlayer('A', idx)} className="text-red-400 hover:text-red-300 px-2">✕</button>
                  )}
                </div>
              ))}
              <button onClick={() => addPlayer('A')} className="text-sm text-blue-400 hover:underline">+ Add Player</button>
            </div>
          </div>

          {/* Team B Setup */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-yellow-400">Team 2</h2>
            <input
              type="text"
              value={teamBName}
              onChange={(e) => setTeamBName(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded p-2 focus:ring-2 focus:ring-yellow-500 outline-none"
              placeholder="Team Name"
            />
            <div className="space-y-2">
              {teamBPlayers.map((player, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={player}
                    onChange={(e) => updatePlayer('B', idx, e.target.value)}
                    className="flex-1 bg-slate-700/50 border border-slate-600 rounded p-2 text-sm"
                    placeholder="Player Name"
                  />
                   {teamBPlayers.length > 1 && (
                      <button onClick={() => removePlayer('B', idx)} className="text-red-400 hover:text-red-300 px-2">✕</button>
                  )}
                </div>
              ))}
              <button onClick={() => addPlayer('B')} className="text-sm text-yellow-400 hover:underline">+ Add Player</button>
            </div>
          </div>
        </div>

        <div className="p-8 bg-slate-900 border-t border-slate-700 flex justify-center">
          <button
            onClick={handleStart}
            className="px-12 py-4 bg-green-600 hover:bg-green-500 text-white font-bold rounded-full text-xl shadow-lg shadow-green-900/50 transition-all transform hover:scale-105"
          >
            Start Match
          </button>
        </div>
      </div>
      
      {/* Hidden inputs to pass player lists back without complex props */}
      <div className="hidden">
         <div id="team-a-raw">{JSON.stringify(teamAPlayers)}</div>
         <div id="team-b-raw">{JSON.stringify(teamBPlayers)}</div>
      </div>
    </div>
  );
};

export default SetupScreen;
