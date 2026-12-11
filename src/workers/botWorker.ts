import { computeBestBotMove } from '../engine/chessBot';
import type { BotDifficulty } from '../types/chess';

self.onmessage = (
  event: MessageEvent<{ requestId: number; fen: string; difficulty: BotDifficulty }>
) => {
  const { requestId, fen, difficulty } = event.data;
  const move = computeBestBotMove(fen, difficulty);
  self.postMessage({ requestId, move });
};
