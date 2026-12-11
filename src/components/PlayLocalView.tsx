import React, { useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { ArrowUpDown, Flag, RotateCcw, Undo2, Users, Trophy, Play } from 'lucide-react';
import { BUILTIN_AVATARS } from '../data/avatars';
import { TRANSLATIONS } from '../i18n/translations';
import type { MoveEntry, PieceColor, PlayerProfile } from '../types/chess';
import { computeCapturedFromFen } from '../utils/chessHelpers';
import { soundEngine } from '../utils/sound';
import { Chessboard } from './Chessboard';
import { MoveHistoryPanel } from './MoveHistoryPanel';
import { PlayerAvatar } from './PlayerAvatar';
import { PlayerBanner } from './PlayerBanner';

interface PlayLocalViewProps {
  profile: PlayerProfile;
  onBack: () => void;
}

export const PlayLocalView: React.FC<PlayLocalViewProps> = ({ profile, onBack }) => {
  const t = TRANSLATIONS[profile.language];

  const [phase, setPhase] = useState<'setup' | 'playing'>('setup');
  const [p1Name, setP1Name] = useState(profile.username);
  const [p1Avatar, setP1Avatar] = useState(
    profile.avatarType === 'builtin' ? profile.avatarValue : BUILTIN_AVATARS[0].id
  );
  const [p2Name, setP2Name] = useState('Player 2');
  const [p2Avatar, setP2Avatar] = useState(BUILTIN_AVATARS[1].id);
  const [autoRotate, setAutoRotate] = useState(false);

  const chessRef = useRef<Chess>(new Chess());
  const [fen, setFen] = useState<string>(() => new Chess().fen());
  const [moves, setMoves] = useState<MoveEntry[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [manualFlip, setManualFlip] = useState<PieceColor>('w');
  const [gameResult, setGameResult] = useState<{
    winner: PieceColor | 'draw';
    reason: 'checkmate' | 'stalemate' | 'draw' | 'resign';
  } | null>(null);

  const startLocalGame = () => {
    const fresh = new Chess();
    chessRef.current = fresh;
    setFen(fresh.fen());
    setMoves([]);
    setLastMove(null);
    setGameResult(null);
    setManualFlip('w');
    setPhase('playing');
    soundEngine.playGameStart();
  };

  const handleMove = (move: { from: string; to: string; promotion?: string }) => {
    if (gameResult) return;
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
      setMoves((prev) => [...prev, entry]);
      setFen(chess.fen());
      setLastMove({ from: applied.from, to: applied.to });

      if (chess.inCheck() && !chess.isCheckmate()) {
        soundEngine.playCheck();
      } else if (applied.captured) {
        soundEngine.playCapture();
      } else {
        soundEngine.playMove();
      }

      if (chess.isCheckmate()) {
        soundEngine.playCheckmate();
        setGameResult({ winner: applied.color, reason: 'checkmate' });
      } else if (chess.isStalemate()) {
        soundEngine.playCheckmate();
        setGameResult({ winner: 'draw', reason: 'stalemate' });
      } else if (chess.isDraw()) {
        soundEngine.playCheckmate();
        setGameResult({ winner: 'draw', reason: 'draw' });
      }
    } catch {
      // ignore illegal
    }
  };

  const handleUndo = () => {
    if (gameResult || moves.length === 0) return;
    const chess = chessRef.current;
    chess.undo();
    const updated = moves.slice(0, -1);
    setMoves(updated);
    const prev = updated[updated.length - 1];
    setLastMove(prev ? { from: prev.from, to: prev.to } : null);
    setFen(chess.fen());
  };

  const handleResign = () => {
    if (gameResult) return;
    soundEngine.playCheckmate();
    const currentTurn = chessRef.current.turn();
    setGameResult({
      winner: currentTurn === 'w' ? 'b' : 'w',
      reason: 'resign',
    });
  };

  const chessView = useMemo(() => new Chess(fen), [fen]);
  const turn = chessView.turn();
  const inCheck = chessView.inCheck();
  const captured = useMemo(() => computeCapturedFromFen(fen), [fen]);

  const effectiveOrientation: PieceColor = autoRotate ? turn : manualFlip;

  if (phase === 'setup') {
    const quickAvatars = BUILTIN_AVATARS.slice(0, 12);
    return (
      <div className="max-w-3xl mx-auto w-full">
        <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {t.playLocal.title}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t.playLocal.subtitle}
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Player 1 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70 border border-slate-200 dark:border-white/10 space-y-4">
              <div className="flex items-center gap-3">
                <PlayerAvatar avatarType="builtin" avatarValue={p1Avatar} username={p1Name} size="md" />
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {t.playLocal.player1Label}
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={p1Name}
                    onChange={(e) => setP1Name(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#131D2E] border border-slate-300 dark:border-white/15 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {quickAvatars.map((av) => (
                  <button
                    key={`p1-${av.id}`}
                    type="button"
                    onClick={() => setP1Avatar(av.id)}
                    className={`rounded-lg p-0.5 cursor-pointer transition-transform ${
                      p1Avatar === av.id ? 'ring-2 ring-emerald-500 scale-105' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <PlayerAvatar avatarType="builtin" avatarValue={av.id} size="xs" className="!w-full !h-auto aspect-square" />
                  </button>
                ))}
              </div>
            </div>

            {/* Player 2 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70 border border-slate-200 dark:border-white/10 space-y-4">
              <div className="flex items-center gap-3">
                <PlayerAvatar avatarType="builtin" avatarValue={p2Avatar} username={p2Name} size="md" />
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {t.playLocal.player2Label}
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={p2Name}
                    onChange={(e) => setP2Name(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#131D2E] border border-slate-300 dark:border-white/15 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {quickAvatars.map((av) => (
                  <button
                    key={`p2-${av.id}`}
                    type="button"
                    onClick={() => setP2Avatar(av.id)}
                    className={`rounded-lg p-0.5 cursor-pointer transition-transform ${
                      p2Avatar === av.id ? 'ring-2 ring-emerald-500 scale-105' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <PlayerAvatar avatarType="builtin" avatarValue={av.id} size="xs" className="!w-full !h-auto aspect-square" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-[#0B121E]/60 border border-slate-200 dark:border-white/10 cursor-pointer">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {t.chess.autoRotate}
            </span>
            <input
              type="checkbox"
              checked={autoRotate}
              onChange={(e) => setAutoRotate(e.target.checked)}
              className="w-5 h-5 accent-emerald-600 rounded"
            />
          </label>

          <button
            type="button"
            onClick={startLocalGame}
            className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-base shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Play className="w-5 h-5" />
            {t.playLocal.startMatch}
          </button>
        </div>
      </div>
    );
  }

  const topColor: PieceColor = effectiveOrientation === 'w' ? 'b' : 'w';
  const bottomColor: PieceColor = effectiveOrientation;

  const renderLocalBanner = (c: PieceColor) => {
    const isWhite = c === 'w';
    return (
      <PlayerBanner
        username={(isWhite ? p1Name : p2Name).trim() || (isWhite ? 'Player 1' : 'Player 2')}
        avatarType="builtin"
        avatarValue={isWhite ? p1Avatar : p2Avatar}
        color={c}
        isTurn={!gameResult && turn === c}
        isCheck={!gameResult && inCheck && turn === c}
        checkLabel={t.chess.check}
        capturedPieces={isWhite ? captured.capturedByWhite : captured.capturedByBlack}
        materialAdvantage={isWhite ? captured.whiteAdvantage : captured.blackAdvantage}
        pieceStyle={profile.pieceStyle}
        statusText={
          !gameResult && turn === c
            ? isWhite
              ? t.chess.whiteTurn
              : t.chess.blackTurn
            : undefined
        }
      />
    );
  };

  return (
    <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-3 max-w-[620px] w-full mx-auto">
        {renderLocalBanner(topColor)}

        <Chessboard
          fen={fen}
          orientation={effectiveOrientation}
          canInteract={!gameResult}
          allowedColor="both"
          boardTheme={profile.boardTheme}
          pieceStyle={profile.pieceStyle}
          language={profile.language}
          lastMove={lastMove}
          onMove={handleMove}
        />

        {renderLocalBanner(bottomColor)}
      </div>

      <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4 w-full">
        <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-sm text-slate-900 dark:text-white">
              {t.nav.playLocal}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 cursor-pointer"
          >
            {t.playLocal.changePlayers}
          </button>
        </div>

        <MoveHistoryPanel moves={moves} language={profile.language} />

        <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-xl p-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={Boolean(gameResult) || moves.length === 0}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-40 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
              {t.chess.undo}
            </button>

            <button
              type="button"
              onClick={startLocalGame}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {t.chess.restart}
            </button>

            <button
              type="button"
              onClick={() => setManualFlip((prev) => (prev === 'w' ? 'b' : 'w'))}
              disabled={autoRotate}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-40 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <ArrowUpDown className="w-4 h-4" />
              {t.chess.flipBoard}
            </button>

            <button
              type="button"
              onClick={handleResign}
              disabled={Boolean(gameResult)}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-40 text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer"
            >
              <Flag className="w-4 h-4" />
              {t.chess.resign}
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className={`col-span-2 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                autoRotate
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
              }`}
            >
              <ArrowUpDown className="w-4 h-4" />
              {t.chess.autoRotate}: {autoRotate ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {gameResult && (
          <div className="bg-white dark:bg-[#131D2E] border-2 border-emerald-500/60 rounded-xl p-5 text-center space-y-3 shadow-lg">
            <div className="w-11 h-11 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {gameResult.winner === 'w'
                  ? `${p1Name || 'Player 1'} (${t.chess.whiteWins})`
                  : gameResult.winner === 'b'
                  ? `${p2Name || 'Player 2'} (${t.chess.blackWins})`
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
                onClick={startLocalGame}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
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
