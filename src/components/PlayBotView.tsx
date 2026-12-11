import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Bot, RotateCcw, Undo2, ArrowUpDown, Flag, Trophy, Play } from 'lucide-react';
import { computeBestBotMove } from '../engine/chessBot';
import { TRANSLATIONS } from '../i18n/translations';
import type { BotDifficulty, MoveEntry, PieceColor, PlayerProfile } from '../types/chess';
import { computeCapturedFromFen } from '../utils/chessHelpers';
import { soundEngine } from '../utils/sound';
import { Chessboard } from './Chessboard';
import { MoveHistoryPanel } from './MoveHistoryPanel';
import { PlayerBanner } from './PlayerBanner';

interface PlayBotViewProps {
  profile: PlayerProfile;
  onRecordMatch: (payload: {
    mode: 'bot';
    difficulty: BotDifficulty;
    playerColor: PieceColor;
    result: 'win' | 'loss' | 'draw';
    reason: string;
    movesCount: number;
  }) => Promise<void>;
  onBack: () => void;
}

const DIFFICULTIES: BotDifficulty[] = ['beginner', 'easy', 'medium', 'hard', 'expert'];

export const PlayBotView: React.FC<PlayBotViewProps> = ({
  profile,
  onRecordMatch,
  onBack,
}) => {
  const t = TRANSLATIONS[profile.language];

  const [phase, setPhase] = useState<'setup' | 'playing'>('setup');
  const [difficulty, setDifficulty] = useState<BotDifficulty>('medium');
  const [colorChoice, setColorChoice] = useState<'w' | 'b' | 'random'>('w');
  const [playerColor, setPlayerColor] = useState<PieceColor>('w');
  const [orientation, setOrientation] = useState<PieceColor>('w');

  const chessRef = useRef<Chess>(new Chess());
  const [fen, setFen] = useState<string>(() => new Chess().fen());
  const [moves, setMoves] = useState<MoveEntry[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [botThinking, setBotThinking] = useState(false);
  const [gameResult, setGameResult] = useState<{
    result: 'win' | 'loss' | 'draw';
    reason: string;
  } | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);
  const gameSessionRef = useRef(0);

  useEffect(() => {
    try {
      const worker = new Worker(new URL('../workers/botWorker.ts', import.meta.url), {
        type: 'module',
      });
      workerRef.current = worker;
      return () => {
        worker.terminate();
        workerRef.current = null;
      };
    } catch {
      workerRef.current = null;
      return undefined;
    }
  }, []);

  const checkGameEnd = useCallback(
    (
      chess: Chess,
      pColor: PieceColor,
      diff: BotDifficulty,
      moveCount: number
    ): { result: 'win' | 'loss' | 'draw'; reason: string } | null => {
      if (chess.isCheckmate()) {
        const winnerColor = chess.turn() === 'w' ? 'b' : 'w';
        const res = winnerColor === pColor ? 'win' : 'loss';
        soundEngine.playCheckmate();
        const outcome = { result: res, reason: 'checkmate' } as const;
        setGameResult(outcome);
        onRecordMatch({
          mode: 'bot',
          difficulty: diff,
          playerColor: pColor,
          result: res,
          reason: 'checkmate',
          movesCount: Math.ceil(moveCount / 2),
        }).catch(() => {});
        return outcome;
      }
      if (chess.isStalemate()) {
        soundEngine.playCheckmate();
        const outcome = { result: 'draw', reason: 'stalemate' } as const;
        setGameResult(outcome);
        onRecordMatch({
          mode: 'bot',
          difficulty: diff,
          playerColor: pColor,
          result: 'draw',
          reason: 'stalemate',
          movesCount: Math.ceil(moveCount / 2),
        }).catch(() => {});
        return outcome;
      }
      if (chess.isDraw()) {
        soundEngine.playCheckmate();
        const outcome = { result: 'draw', reason: 'draw' } as const;
        setGameResult(outcome);
        onRecordMatch({
          mode: 'bot',
          difficulty: diff,
          playerColor: pColor,
          result: 'draw',
          reason: 'draw',
          movesCount: Math.ceil(moveCount / 2),
        }).catch(() => {});
        return outcome;
      }
      return null;
    },
    [onRecordMatch]
  );

  const triggerBotTurn = useCallback(
    (currentFen: string, pColor: PieceColor, diff: BotDifficulty, sessionId: number) => {
      setBotThinking(true);
      const reqId = ++requestIdRef.current;

      const applyBotMove = (move: { from: string; to: string; promotion?: string } | null) => {
        if (sessionId !== gameSessionRef.current) return;
        setBotThinking(false);
        if (!move) return;

        const chess = chessRef.current;
        try {
          const applied = chess.move(move);
          if (!applied) return;

          const entry: MoveEntry = {
            san: applied.san,
            from: applied.from,
            to: applied.to,
            color: applied.color,
            piece: applied.piece,
            captured: applied.captured,
            promotion: applied.promotion,
          };

          let nextLength = 0;
          setMoves((prev) => {
            const next = [...prev, entry];
            nextLength = next.length;
            return next;
          });
          setFen(chess.fen());
          setLastMove({ from: applied.from, to: applied.to });

          if (chess.inCheck() && !chess.isCheckmate()) {
            soundEngine.playCheck();
          } else if (applied.captured) {
            soundEngine.playCapture();
          } else {
            soundEngine.playMove();
          }

          checkGameEnd(chess, pColor, diff, nextLength || chess.history().length);
        } catch {
          // ignore stale move
        }
      };

      const delayMs = diff === 'beginner' || diff === 'easy' ? 420 : 280;

      if (workerRef.current) {
        const worker = workerRef.current;
        const onMsg = (
          ev: MessageEvent<{
            requestId: number;
            move: { from: string; to: string; promotion?: string } | null;
          }>
        ) => {
          if (ev.data.requestId !== reqId) return;
          worker.removeEventListener('message', onMsg);
          setTimeout(() => applyBotMove(ev.data.move), delayMs);
        };
        worker.addEventListener('message', onMsg);
        worker.postMessage({ requestId: reqId, fen: currentFen, difficulty: diff });
      } else {
        setTimeout(() => {
          const move = computeBestBotMove(currentFen, diff);
          applyBotMove(move);
        }, 450);
      }
    },
    [checkGameEnd]
  );

  const startGame = (chosenDiff = difficulty, chosenColor = colorChoice) => {
    const resolvedColor: PieceColor =
      chosenColor === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : chosenColor;
    const fresh = new Chess();
    chessRef.current = fresh;
    gameSessionRef.current += 1;
    const session = gameSessionRef.current;

    setPlayerColor(resolvedColor);
    setOrientation(resolvedColor);
    setFen(fresh.fen());
    setMoves([]);
    setLastMove(null);
    setGameResult(null);
    setBotThinking(false);
    setPhase('playing');
    soundEngine.playGameStart();

    if (resolvedColor === 'b') {
      triggerBotTurn(fresh.fen(), resolvedColor, chosenDiff, session);
    }
  };

  const handlePlayerMove = (move: { from: string; to: string; promotion?: string }) => {
    if (gameResult || botThinking) return;
    const chess = chessRef.current;
    if (chess.turn() !== playerColor) return;

    try {
      const applied = chess.move(move);
      if (!applied) return;

      const entry: MoveEntry = {
        san: applied.san,
        from: applied.from,
        to: applied.to,
        color: applied.color,
        piece: applied.piece,
        captured: applied.captured,
        promotion: applied.promotion,
      };

      const nextMoves = [...moves, entry];
      setMoves(nextMoves);
      const nextFen = chess.fen();
      setFen(nextFen);
      setLastMove({ from: applied.from, to: applied.to });

      if (chess.inCheck() && !chess.isCheckmate()) {
        soundEngine.playCheck();
      } else if (applied.captured) {
        soundEngine.playCapture();
      } else {
        soundEngine.playMove();
      }

      const ended = checkGameEnd(chess, playerColor, difficulty, nextMoves.length);
      if (!ended) {
        triggerBotTurn(nextFen, playerColor, difficulty, gameSessionRef.current);
      }
    } catch {
      // invalid move ignored
    }
  };

  const handleUndo = () => {
    if (gameResult || moves.length === 0) return;
    const chess = chessRef.current;

    if (botThinking) {
      gameSessionRef.current += 1;
      setBotThinking(false);
    }

    if (chess.turn() === playerColor && moves.length >= 2) {
      chess.undo();
      chess.undo();
      const updated = moves.slice(0, -2);
      setMoves(updated);
      const prev = updated[updated.length - 1];
      setLastMove(prev ? { from: prev.from, to: prev.to } : null);
      setFen(chess.fen());
    } else if (chess.turn() !== playerColor && moves.length >= 1) {
      chess.undo();
      const updated = moves.slice(0, -1);
      setMoves(updated);
      const prev = updated[updated.length - 1];
      setLastMove(prev ? { from: prev.from, to: prev.to } : null);
      setFen(chess.fen());
    }
  };

  const canUndo =
    !gameResult &&
    (moves.length >= 2 || (moves.length === 1 && playerColor === 'w'));

  const handleResign = () => {
    if (gameResult) return;
    soundEngine.playCheckmate();
    setBotThinking(false);
    gameSessionRef.current += 1;
    setGameResult({ result: 'loss', reason: 'resign' });
    onRecordMatch({
      mode: 'bot',
      difficulty,
      playerColor,
      result: 'loss',
      reason: 'resign',
      movesCount: Math.ceil(moves.length / 2),
    }).catch(() => {});
  };

  const captured = useMemo(() => computeCapturedFromFen(fen), [fen]);
  const chessView = useMemo(() => new Chess(fen), [fen]);
  const turn = chessView.turn();
  const inCheck = chessView.inCheck();

  if (phase === 'setup') {
    return (
      <div className="max-w-3xl mx-auto w-full">
        <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {t.playBot.title}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t.playBot.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.chess.backToMenu}
            </button>
          </div>

          {/* Difficulty levels */}
          <div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">
              {t.playBot.selectDifficulty}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {DIFFICULTIES.map((lvl) => {
                const info = t.playBot.difficulties[lvl];
                const active = difficulty === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/15 ring-1 ring-emerald-500'
                        : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-slate-900 dark:text-white">
                        {info.name}
                      </span>
                      <span className="text-xs font-mono-num text-emerald-600 dark:text-emerald-400 font-semibold">
                        {info.elo}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {info.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color choice */}
          <div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">
              {t.playBot.selectColor}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(['w', 'random', 'b'] as const).map((c) => {
                const active = colorChoice === c;
                const label =
                  c === 'w' ? t.chess.white : c === 'b' ? t.chess.black : t.chess.random;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColorChoice(c)}
                    className={`py-3 px-4 rounded-xl border font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'border-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500'
                        : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full border border-slate-400 ${
                        c === 'w'
                          ? 'bg-white'
                          : c === 'b'
                          ? 'bg-slate-900'
                          : 'bg-gradient-to-r from-white to-slate-900'
                      }`}
                    />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => startGame(difficulty, colorChoice)}
            className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-base shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Play className="w-5 h-5" />
            {t.playBot.startBotGame}
          </button>
        </div>
      </div>
    );
  }

  const botColor: PieceColor = playerColor === 'w' ? 'b' : 'w';
  const botInfo = t.playBot.difficulties[difficulty];

  const topIsBot = orientation === playerColor;
  const topColor: PieceColor = orientation === 'w' ? 'b' : 'w';
  const bottomColor: PieceColor = orientation;

  const renderBannerForColor = (c: PieceColor) => {
    const isPlayer = c === playerColor;
    return (
      <PlayerBanner
        username={isPlayer ? profile.username : `Bot · ${botInfo.name}`}
        avatarType="builtin"
        avatarValue={isPlayer ? profile.avatarValue : 'knight-obsidian'}
        elo={isPlayer ? profile.elo : Number(botInfo.elo)}
        color={c}
        isTurn={!gameResult && turn === c}
        isCheck={!gameResult && inCheck && turn === c}
        checkLabel={t.chess.check}
        capturedPieces={c === 'w' ? captured.capturedByWhite : captured.capturedByBlack}
        materialAdvantage={c === 'w' ? captured.whiteAdvantage : captured.blackAdvantage}
        pieceStyle={profile.pieceStyle}
        statusText={
          !isPlayer && botThinking
            ? t.playBot.botThinking
            : !gameResult && turn === c
            ? isPlayer
              ? t.chess.yourTurn
              : t.chess.opponentTurn
            : undefined
        }
      />
    );
  };

  return (
    <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left/Center: Board & Player bars */}
      <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-3 max-w-[620px] w-full mx-auto">
        {topIsBot ? renderBannerForColor(topColor) : renderBannerForColor(topColor)}

        <Chessboard
          fen={fen}
          orientation={orientation}
          canInteract={!gameResult && !botThinking && turn === playerColor}
          allowedColor={playerColor}
          boardTheme={profile.boardTheme}
          pieceStyle={profile.pieceStyle}
          language={profile.language}
          lastMove={lastMove}
          onMove={handlePlayerMove}
        />

        {renderBannerForColor(bottomColor)}
      </div>

      {/* Right: Bot Header, Move History (e.g. 1. d4), Controls (Undo, Restart, Resign) */}
      <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4 w-full">
        {/* Compact Bot Header */}
        <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
                {botInfo.name}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                ELO {botInfo.elo}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer"
          >
            {t.chess.newGame}
          </button>
        </div>

        {/* Right-side Move History */}
        <MoveHistoryPanel moves={moves} language={profile.language} />

        {/* Controls below move history: Undo, Restart, Flip, Resign */}
        <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-xl p-4">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              className="flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-40 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
              {t.chess.undo}
            </button>

            <button
              type="button"
              onClick={() => startGame(difficulty, playerColor)}
              className="flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {t.chess.restart}
            </button>

            <button
              type="button"
              onClick={() => setOrientation((prev) => (prev === 'w' ? 'b' : 'w'))}
              className="flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <ArrowUpDown className="w-4 h-4" />
              {t.chess.flipBoard}
            </button>

            <button
              type="button"
              onClick={handleResign}
              disabled={Boolean(gameResult)}
              className="flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-40 text-xs font-semibold text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
            >
              <Flag className="w-4 h-4" />
              {t.chess.resign}
            </button>
          </div>
        </div>

        {/* Game Result banner */}
        {gameResult && (
          <div className="bg-white dark:bg-[#131D2E] border-2 border-emerald-500/60 rounded-xl p-5 text-center space-y-3 shadow-lg">
            <div className="w-11 h-11 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {gameResult.result === 'win'
                  ? t.chess.youWin
                  : gameResult.result === 'loss'
                  ? t.chess.youLose
                  : t.chess.drawResult}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {gameResult.reason === 'checkmate'
                  ? t.chess.checkmate
                  : gameResult.reason === 'stalemate'
                  ? t.chess.stalemate
                  : gameResult.reason === 'resign'
                  ? t.chess.resigned
                  : t.chess.draw}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => startGame(difficulty, colorChoice)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-colors"
              >
                {t.chess.rematch}
              </button>
              <button
                type="button"
                onClick={onBack}
                className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
              >
                {t.chess.backToMenu}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
