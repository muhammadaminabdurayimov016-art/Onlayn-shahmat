import { Chess } from 'chess.js';
import type { MoveEntry, PieceColor } from '../types/chess';

export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

const PIECE_VALUES: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const STARTING_COUNTS: Record<PieceType, number> = {
  p: 8,
  n: 2,
  b: 2,
  r: 2,
  q: 1,
  k: 1,
};

export interface CapturedSummary {
  capturedByWhite: PieceType[];
  capturedByBlack: PieceType[];
  whiteAdvantage: number;
  blackAdvantage: number;
}

export function computeCapturedFromFen(fen: string): CapturedSummary {
  const chess = new Chess(fen);
  const board = chess.board();

  const currentWhite: Record<PieceType, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
  const currentBlack: Record<PieceType, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };

  let whiteMaterial = 0;
  let blackMaterial = 0;

  for (const row of board) {
    for (const sq of row) {
      if (!sq) continue;
      if (sq.color === 'w') {
        currentWhite[sq.type] += 1;
        whiteMaterial += PIECE_VALUES[sq.type];
      } else {
        currentBlack[sq.type] += 1;
        blackMaterial += PIECE_VALUES[sq.type];
      }
    }
  }

  const order: PieceType[] = ['q', 'r', 'b', 'n', 'p'];
  const capturedByWhite: PieceType[] = [];
  const capturedByBlack: PieceType[] = [];

  for (const pt of order) {
    const missingBlack = Math.max(0, STARTING_COUNTS[pt] - currentBlack[pt]);
    for (let i = 0; i < missingBlack; i++) capturedByWhite.push(pt);

    const missingWhite = Math.max(0, STARTING_COUNTS[pt] - currentWhite[pt]);
    for (let i = 0; i < missingWhite; i++) capturedByBlack.push(pt);
  }

  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdvantage: Math.max(0, whiteMaterial - blackMaterial),
    blackAdvantage: Math.max(0, blackMaterial - whiteMaterial),
  };
}

export function findKingSquare(fen: string, color: PieceColor): string | null {
  const chess = new Chess(fen);
  const board = chess.board();
  const files = 'abcdefgh';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === 'k' && piece.color === color) {
        return `${files[c]}${8 - r}`;
      }
    }
  }
  return null;
}

export function groupMovePairs(moves: MoveEntry[]): Array<{
  moveNumber: number;
  white?: MoveEntry;
  black?: MoveEntry;
}> {
  const pairs: Array<{ moveNumber: number; white?: MoveEntry; black?: MoveEntry }> = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({
      moveNumber: i / 2 + 1,
      white: moves[i],
      black: moves[i + 1],
    });
  }
  return pairs;
}
