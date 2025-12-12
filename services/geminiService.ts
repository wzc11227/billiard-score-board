import { GoogleGenAI } from "@google/genai";
import { GameState, ShotEvent, BALL_COLORS } from '../types';
import { getBallType } from '../constants';

let ai: GoogleGenAI | null = null;

if (process.env.API_KEY) {
  ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export const generateMatchCommentary = async (gameState: GameState): Promise<string> => {
  if (!ai) return "Gemini API Key missing.";

  const lastShot = gameState.history[gameState.history.length - 1];
  if (!lastShot) return "The match is just beginning! The table is set.";

  // Construct a concise context for the AI
  const context = {
    turn: gameState.history.length,
    lastAction: {
      player: gameState.players[lastShot.playerId].name,
      team: gameState.teams.find(t => t.id === lastShot.teamId)?.name,
      didPot: lastShot.ballsPotted.length > 0,
      ballsPotted: lastShot.ballsPotted,
      isFoul: lastShot.isFoul,
      foulReason: lastShot.foulReason,
    },
    status: gameState.status,
    tableStatus: gameState.tableOpen ? "Table Open" : "Groups Assigned",
    ballsLeft: gameState.ballsOnTable.length,
    winReason: gameState.winReason
  };

  const prompt = `
    You are an enthusiastic, witty pool (billiards) commentator.
    Analyze the last shot and current game state provided in JSON below.
    Give a 1-2 sentence commentary. Be dramatic about fouls or wins. Be encouraging or sarcastic about misses.
    
    Game State:
    ${JSON.stringify(context, null, 2)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "Analyzing shot...";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The commentator is grabbing a drink (Error).";
  }
};