import { Chess, type Move } from 'chess.js';
import type { BotDifficulty } from '../types/chess';

const PIECE_SCORE: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-square tables (from White's perspective, row 0 = rank 8)
const PAWN_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 27, 27, 10, 5, 5],
  [0, 0, 0, 24, 24, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -22, -22, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const KNIGHT_PST = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const BISHOP_PST = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 10, 10, 10, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 5, 0, 0, 0, 0, 5, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const ROOK_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 12, 12, 12, 12, 12, 12, 5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 6, 6, 0, 0, 0],
];

const QUEEN_PST = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const KING_MID_PST = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
];

function getPstValue(type: string, color: 'w' | 'b', row: number, col: number): number {
  const r = color === 'w' ? row : 7 - row;
  switch (type) {
    case 'p':
      return PAWN_PST[r][col];
    case 'n':
      return KNIGHT_PST[r][col];
    case 'b':
      return BISHOP_PST[r][col];
    case 'r':
      return ROOK_PST[r][col];
    case 'q':
      return QUEEN_PST[r][col];
    case 'k':
      return KING_MID_PST[r][col];
    default:
      return 0;
  }
}

function evaluateBoard(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -100000 : 100000;
  }
  if (chess.isDraw() || chess.isStalemate()) {
    return 0;
  }

  const board = chess.board();
  let score = 0;
  let wBishops = 0;
  let bBishops = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      const val = PIECE_SCORE[sq.type] + getPstValue(sq.type, sq.color, r, c);
      if (sq.color === 'w') {
        score += val;
        if (sq.type === 'b') wBishops++;
      } else {
        score -= val;
        if (sq.type === 'b') bBishops++;
      }
    }
  }

  if (wBishops >= 2) score += 30;
  if (bBishops >= 2) score -= 30;

  return chess.turn() === 'w' ? score : -score;
}

function scoreMoveOrder(move: Move): number {
  let score = 0;
  if (move.captured) {
    score += 10 * PIECE_SCORE[move.captured] - PIECE_SCORE[move.piece];
  }
  if (move.promotion) {
    score += PIECE_SCORE[move.promotion];
  }
  if (move.san.includes('+')) {
    score += 45;
  }
  if (move.san === 'O-O' || move.san === 'O-O-O') {
    score += 35;
  }
  return score;
}

function orderMoves(moves: Move[]): Move[] {
  return moves.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));
}

interface SearchState {
  deadline: number;
  aborted: boolean;
  nodes: number;
}

function quiescence(
  chess: Chess,
  alpha: number,
  beta: number,
  depth: number,
  state: SearchState
): number {
  state.nodes++;
  if ((state.nodes & 511) === 0 && Date.now() > state.deadline) {
    state.aborted = true;
    return 0;
  }

  const standPat = evaluateBoard(chess);
  if (depth <= 0) return standPat;
  if (standPat >= beta) return beta;
  if (alpha < standPat) alpha = standPat;

  const captures = orderMoves(
    chess.moves({ verbose: true }).filter((m) => Boolean(m.captured) || Boolean(m.promotion))
  );

  for (const move of captures) {
    chess.move(move);
    const score = -quiescence(chess, -beta, -alpha, depth - 1, state);
    chess.undo();
    if (state.aborted) return 0;
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

function negamax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  useQuiescence: boolean,
  state: SearchState
): number {
  state.nodes++;
  if ((state.nodes & 511) === 0 && Date.now() > state.deadline) {
    state.aborted = true;
    return 0;
  }

  if (chess.isCheckmate()) {
    return -100000 - depth * 10;
  }
  if (chess.isDraw() || chess.isStalemate()) {
    return 0;
  }
  if (depth <= 0) {
    return useQuiescence ? quiescence(chess, alpha, beta, 3, state) : evaluateBoard(chess);
  }

  const moves = orderMoves(chess.moves({ verbose: true }));
  let best = -Infinity;

  for (const move of moves) {
    chess.move(move);
    const score = -negamax(chess, depth - 1, -beta, -alpha, useQuiescence, state);
    chess.undo();
    if (state.aborted) return 0;
    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }

  return best;
}

export function computeBestBotMove(
  fen: string,
  difficulty: BotDifficulty
): { from: string; to: string; promotion?: string } | null {
  const chess = new Chess(fen);
  const legal = chess.moves({ verbose: true });
  if (legal.length === 0) return null;

  if (difficulty === 'beginner') {
    // 55% random, 45% shallow capture-biased move
    const ordered = orderMoves([...legal]);
    if (Math.random() < 0.55) {
      const pick = legal[Math.floor(Math.random() * legal.length)];
      return { from: pick.from, to: pick.to, promotion: pick.promotion };
    }
    const pool = ordered.slice(0, Math.min(4, ordered.length));
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return { from: pick.from, to: pick.to, promotion: pick.promotion };
  }

  if (difficulty === 'easy') {
    const scored: Array<{ move: Move; score: number }> = [];
    for (const m of legal) {
      chess.move(m);
      const val = -evaluateBoard(chess) + (Math.random() * 90 - 45);
      chess.undo();
      scored.push({ move: m, score: val });
    }
    scored.sort((a, b) => b.score - a.score);
    const topPool = scored.slice(0, Math.min(3, scored.length));
    const pick = Math.random() < 0.72 ? topPool[0].move : topPool[Math.floor(Math.random() * topPool.length)].move;
    return { from: pick.from, to: pick.to, promotion: pick.promotion };
  }

  const maxDepth = difficulty === 'medium' ? 2 : difficulty === 'hard' ? 3 : 4;
  const timeBudgetMs = difficulty === 'medium' ? 350 : difficulty === 'hard' ? 750 : 1150;
  const useQuiescence = true;
  const state: SearchState = {
    deadline: Date.now() + timeBudgetMs,
    aborted: false,
    nodes: 0,
  };

  let bestMove = orderMoves([...legal])[0];

  // Iterative deepening for hard/expert
  const startDepth = difficulty === 'medium' ? 2 : 2;
  for (let d = startDepth; d <= maxDepth; d++) {
    let currentBestMove: Move | null = null;
    let currentBestScore = -Infinity;
    const moves = orderMoves([...legal]);

    // Put previous iteration's best move first
    const bestIdx = moves.findIndex((m) => m.from === bestMove.from && m.to === bestMove.to);
    if (bestIdx > 0) {
      const [prev] = moves.splice(bestIdx, 1);
      moves.unshift(prev);
    }

    for (const move of moves) {
      chess.move(move);
      const score = -negamax(chess, d - 1, -Infinity, Infinity, useQuiescence, state);
      chess.undo();
      if (state.aborted) break;

      const jitter = difficulty === 'medium' ? Math.random() * 14 - 7 : 0;
      if (score + jitter > currentBestScore) {
        currentBestScore = score + jitter;
        currentBestMove = move;
      }
    }

    if (state.aborted) break;
    if (currentBestMove) {
      bestMove = currentBestMove;
    }
  }

  return {
    from: bestMove.from,
    to: bestMove.to,
    promotion: bestMove.promotion,
  };
}
