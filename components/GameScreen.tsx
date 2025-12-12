import React, { useState, useEffect, useRef } from 'react';
import { GameState, ShotEvent, Player, Team } from '../types';
import { getBallType } from '../constants';
import BallIcon from './BallIcon';
import { processShot } from '../services/gameLogic';
import { generateMatchCommentary } from '../services/geminiService';

interface GameScreenProps {
  initialState: GameState;
  onGameEnd: (winnerId: string) => void;
  onRematch: () => void;
  onExit: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ initialState, onGameEnd, onRematch, onExit }) => {
  const [gameState, setGameState] = useState<GameState>(initialState);
  
  // Shot Input State
  const [firstContact, setFirstContact] = useState<number | null>(null);
  const [pottedBalls, setPottedBalls] = useState<number[]>([]);
  const [isFoul, setIsFoul] = useState(false);
  const [foulReason, setFoulReason] = useState<ShotEvent['foulReason']>('scratch');
  const [aiCommentary, setAiCommentary] = useState<string>("Game started. Good luck!");
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  // Helper: Get Current Player Object
  const currentPlayer = gameState.players[gameState.currentTurn.playerId];
  const currentTeam = gameState.teams.find(t => t.id === gameState.currentTurn.teamId);

  useEffect(() => {
    // Check for game over
    if (gameState.status === 'game_over' && gameState.winnerId) {
      onGameEnd(gameState.winnerId);
    }
  }, [gameState, onGameEnd]);

  // Handle Shot Submission
  const handleSubmitShot = async () => {
    if (!currentPlayer || !currentTeam) return;

    const shotData = {
      playerId: currentPlayer.id,
      firstContactBall: firstContact,
      ballsPotted: pottedBalls,
      isFoul: isFoul,
      foulReason: isFoul ? foulReason : undefined,
      isBreakShot: gameState.history.length === 0,
    };

    const newState = processShot(gameState, shotData);
    setGameState(newState);

    // Reset Input
    setFirstContact(null);
    setPottedBalls([]);
    setIsFoul(false);
    setFoulReason('scratch');

    // Trigger AI
    setIsLoadingAi(true);
    const commentary = await generateMatchCommentary(newState);
    setAiCommentary(commentary);
    setIsLoadingAi(false);
  };

  const togglePottedBall = (ballNum: number) => {
    if (pottedBalls.includes(ballNum)) {
      setPottedBalls(pottedBalls.filter(b => b !== ballNum));
    } else {
      setPottedBalls([...pottedBalls, ballNum]);
    }
  };

  const getTeamColor = (teamId: string) => {
    const team = gameState.teams.find(t => t.id === teamId);
    if (!team) return 'text-gray-400';
    if (team.assignedGroup === 'solid') return 'text-red-500';
    if (team.assignedGroup === 'stripe') return 'text-yellow-500';
    return 'text-white';
  };

  if (gameState.status === 'game_over') {
    const winner = gameState.teams.find(t => t.id === gameState.winnerId);
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-6xl font-bold mb-4 text-green-400">WINNER!</h1>
        <h2 className="text-4xl mb-2">{winner?.name}</h2>
        <p className="text-xl text-slate-400 mb-8">{gameState.winReason}</p>
        <div className="flex gap-4">
            <button onClick={onRematch} className="bg-blue-600 px-8 py-3 rounded-full font-bold hover:bg-blue-500">Play Again</button>
            <button onClick={onExit} className="bg-slate-700 px-8 py-3 rounded-full font-bold hover:bg-slate-600">Exit Setup</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col md:flex-row">
      
      {/* LEFT PANEL: Table & Status */}
      <div className="flex-1 flex flex-col p-4 md:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 bg-slate-800 p-4 rounded-xl border border-slate-700">
            {gameState.teams.map((team) => (
                <div key={team.id} className={`flex flex-col items-center ${gameState.currentTurn.teamId === team.id ? 'opacity-100 scale-105' : 'opacity-50'}`}>
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">
                        {team.assignedGroup ? team.assignedGroup.toUpperCase() + 'S' : 'OPEN'}
                    </span>
                    <span className={`text-2xl font-bold ${getTeamColor(team.id)}`}>{team.name}</span>
                    <div className="flex -space-x-2 mt-2">
                        {team.playerIds.map(pid => (
                             <div key={pid} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 border-slate-800 ${pid === gameState.currentTurn.playerId ? 'bg-green-500 text-white z-10' : 'bg-slate-600 text-slate-300'}`} title={gameState.players[pid].name}>
                                {gameState.players[pid].name.charAt(0)}
                             </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>

        {/* Table Area */}
        <div className="flex-1 relative bg-green-900 rounded-2xl shadow-inner border-8 border-yellow-900/50 p-6 flex flex-col items-center justify-center overflow-hidden">
             {/* Felt Texture Overlay */}
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/felt.png')] opacity-30 pointer-events-none"></div>
             
             <div className="text-center mb-8 z-10">
                <h2 className="text-yellow-100/50 text-sm uppercase tracking-widest font-semibold mb-2">Balls on Table</h2>
                <div className="flex flex-wrap justify-center gap-3 max-w-lg">
                    {gameState.ballsOnTable.sort((a,b) => a-b).map(num => (
                        <BallIcon 
                            key={num} 
                            number={num} 
                            size="lg" 
                            className="shadow-xl"
                            // Clicking a ball on table sets it as First Contact for convenience? 
                            // Or strictly view only? Let's make it add to potted for quick input.
                            onClick={() => togglePottedBall(num)}
                            selected={pottedBalls.includes(num)}
                        />
                    ))}
                </div>
             </div>
             
             {/* Current Turn Info */}
             <div className="bg-black/40 px-6 py-3 rounded-full backdrop-blur-sm z-10 border border-white/10">
                <span className="text-slate-300 mr-2">Shooting:</span>
                <span className="font-bold text-white text-lg">{currentPlayer?.name}</span>
                {gameState.currentTurn.isBallInHand && (
                    <span className="ml-3 px-2 py-0.5 bg-blue-500 text-xs font-bold rounded uppercase">Ball in Hand</span>
                )}
             </div>
        </div>

        {/* AI Commentary Bar */}
        <div className="mt-6 bg-slate-800 p-4 rounded-xl border border-slate-700 min-h-[100px] flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center shrink-0">
                AI
            </div>
            <div className="flex-1">
                <p className="text-indigo-200 text-sm font-bold mb-1">Coach Gemini Says:</p>
                <p className="text-slate-300 italic">
                    {isLoadingAi ? <span className="animate-pulse">Analyzing table dynamics...</span> : `"${aiCommentary}"`}
                </p>
            </div>
        </div>
      </div>

      {/* RIGHT PANEL: Controls */}
      <div className="w-full md:w-96 bg-slate-800 border-l border-slate-700 p-6 flex flex-col gap-6 overflow-y-auto">
         <h3 className="text-xl font-bold text-white mb-2">Shot Recorder</h3>
         
         {/* 1. First Contact */}
         <div className="space-y-3">
             <label className="text-sm font-semibold text-slate-400 uppercase">1. First Ball Hit</label>
             <div className="grid grid-cols-5 gap-2">
                 {/* Provide quick access to balls on table */}
                 <button 
                    onClick={() => setFirstContact(null)}
                    className={`col-span-1 rounded p-1 text-xs font-bold border ${firstContact === null ? 'bg-slate-600 border-slate-400' : 'bg-slate-700 border-transparent'}`}
                 >
                    None
                 </button>
                 {gameState.ballsOnTable.map(num => (
                     <button
                        key={`hit-${num}`}
                        onClick={() => setFirstContact(num)}
                        className={`rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold transition-all ${firstContact === num ? 'ring-2 ring-blue-500 scale-110' : 'opacity-70 hover:opacity-100'}`}
                        style={{ backgroundColor: num > 8 ? '#fff' : (num === 8 ? '#000' : '#d00') }} // Simplified colors for small buttons or reuse BallIcon? Let's use simplified
                     >
                         <BallIcon number={num} size="sm" className="pointer-events-none" />
                     </button>
                 ))}
             </div>
         </div>

         {/* 2. Balls Potted */}
         <div className="space-y-3">
             <label className="text-sm font-semibold text-slate-400 uppercase">2. Balls Potted</label>
             <div className="flex flex-wrap gap-2 p-3 bg-slate-900/50 rounded-lg min-h-[60px]">
                 {pottedBalls.length === 0 && <span className="text-slate-600 text-sm italic self-center">No balls selected</span>}
                 {pottedBalls.map(num => (
                     <BallIcon key={`potted-${num}`} number={num} size="md" onClick={() => togglePottedBall(num)} />
                 ))}
             </div>
             <p className="text-xs text-slate-500">Tap balls on the main table to add/remove.</p>
         </div>

         {/* 3. Foul Toggle */}
         <div className="space-y-3">
             <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-400 uppercase">3. Foul?</label>
                <button 
                    onClick={() => setIsFoul(!isFoul)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${isFoul ? 'bg-red-500' : 'bg-slate-600'}`}
                >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${isFoul ? 'left-7' : 'left-1'}`}></div>
                </button>
             </div>
             
             {isFoul && (
                 <select 
                    value={foulReason}
                    onChange={(e) => setFoulReason(e.target.value as any)}
                    className="w-full bg-slate-700 text-white rounded p-2 text-sm border border-slate-600 outline-none focus:border-red-500"
                 >
                     <option value="scratch">Scratch (Cue Ball Potted)</option>
                     <option value="wrong_ball">Wrong Ball First</option>
                     <option value="no_rail">No Rail after Contact</option>
                     <option value="ball_off_table">Ball off Table</option>
                     <option value="other">Other</option>
                 </select>
             )}
         </div>

         <div className="flex-1"></div>

         <button 
            onClick={handleSubmitShot}
            className="w-full py-4 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl shadow-lg transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={gameState.status === 'game_over'}
         >
            CONFIRM SHOT
         </button>
      </div>
    </div>
  );
};

export default GameScreen;