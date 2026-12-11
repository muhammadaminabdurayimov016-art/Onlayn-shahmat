import React, { useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { BOARD_THEMES } from '../data/themes';
import { TRANSLATIONS } from '../i18n/translations';
import type { BoardThemeId, Language, PieceColor, PieceStyleId } from '../types/chess';
import { findKingSquare } from '../utils/chessHelpers';
import { ChessPieceSvg } from './ChessPieceSvg';

interface ChessboardProps {
  fen: string;
  orientation?: PieceColor;
  canInteract?: boolean;
  allowedColor?: PieceColor | 'both';
  boardTheme: BoardThemeId;
  pieceStyle: PieceStyleId;
  language: Language;
  lastMove?: { from: string; to: string } | null;
  onMove: (move: { from: string; to: string; promotion?: string }) => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export const Chessboard: React.FC<ChessboardProps> = ({
  fen,
  orientation = 'w',
  canInteract = true,
  allowedColor = 'both',
  boardTheme,
  pieceStyle,
  language,
  lastMove,
  onMove,
}) => {
  const theme = BOARD_THEMES[boardTheme] || BOARD_THEMES['tournament-green'];
  const t = TRANSLATIONS[language];

  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
    color: PieceColor;
  } | null>(null);

  const [dragState, setDragState] = useState<{
    from: string;
    pieceType: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
    pieceColor: PieceColor;
    x: number;
    y: number;
    squareSize: number;
    moved: boolean;
  } | null>(null);

  const boardRef = useRef<HTMLDivElement>(null);

  const chess = useMemo(() => new Chess(fen), [fen]);
  const board = useMemo(() => chess.board(), [chess]);
  const currentTurn = chess.turn();
  const inCheck = chess.inCheck();
  const checkKingSq = useMemo(
    () => (inCheck ? findKingSquare(fen, currentTurn) : null),
    [inCheck, fen, currentTurn]
  );

  const legalMovesFromSelected = useMemo(() => {
    if (!selectedSquare) return new Map<string, { isCapture: boolean; isPromotion: boolean }>();
    const moves = chess.moves({ square: selectedSquare as Square, verbose: true });
    const map = new Map<string, { isCapture: boolean; isPromotion: boolean }>();
    for (const m of moves) {
      map.set(m.to, {
        isCapture: Boolean(m.captured) || m.flags.includes('e'),
        isPromotion: Boolean(m.promotion),
      });
    }
    return map;
  }, [chess, selectedSquare]);

  const canPickColor = (color: PieceColor) => {
    if (!canInteract) return false;
    if (color !== currentTurn) return false;
    if (allowedColor !== 'both' && color !== allowedColor) return false;
    return true;
  };

  const tryExecuteMove = (from: string, to: string) => {
    const moves = chess.moves({ square: from as Square, verbose: true });
    const matching = moves.filter((m) => m.to === to);
    if (matching.length === 0) return false;

    const isPromotion = matching.some((m) => Boolean(m.promotion));
    if (isPromotion) {
      setPendingPromotion({ from, to, color: currentTurn });
      setSelectedSquare(null);
      return true;
    }

    setSelectedSquare(null);
    onMove({ from, to });
    return true;
  };

  const getSquareFromCoords = (clientX: number, clientY: number): string | null => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return null;
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    const colIdx = Math.min(7, Math.max(0, Math.floor((relX / rect.width) * 8)));
    const rowIdx = Math.min(7, Math.max(0, Math.floor((relY / rect.height) * 8)));

    const file = orientation === 'w' ? FILES[colIdx] : FILES[7 - colIdx];
    const rank = orientation === 'w' ? RANKS[rowIdx] : RANKS[7 - rowIdx];
    return `${file}${rank}`;
  };

  const handlePointerDown = (
    e: React.PointerEvent,
    sqName: string,
    piece: { type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k'; color: PieceColor } | null
  ) => {
    if (!canInteract || pendingPromotion) return;

    // If user already selected a piece and clicks a legal destination square -> tap-to-move
    if (selectedSquare && legalMovesFromSelected.has(sqName)) {
      e.preventDefault();
      tryExecuteMove(selectedSquare, sqName);
      return;
    }

    if (piece && canPickColor(piece.color)) {
      e.preventDefault();
      const rect = boardRef.current?.getBoundingClientRect();
      const squareSize = rect ? rect.width / 8 : 56;
      setSelectedSquare(sqName);
      setDragState({
        from: sqName,
        pieceType: piece.type,
        pieceColor: piece.color,
        x: e.clientX,
        y: e.clientY,
        squareSize,
        moved: false,
      });
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    } else {
      setSelectedSquare(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState) return;
    const dx = Math.abs(e.clientX - dragState.x);
    const dy = Math.abs(e.clientY - dragState.y);
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            moved: prev.moved || dx > 4 || dy > 4,
          }
        : null
    );
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragState) return;
    const targetSq = getSquareFromCoords(e.clientX, e.clientY);
    if (targetSq && targetSq !== dragState.from) {
      tryExecuteMove(dragState.from, targetSq);
    } else if (dragState.moved && targetSq === dragState.from) {
      // Dropped back on origin square: keep selected for tap-to-move
      setSelectedSquare(dragState.from);
    }
    setDragState(null);
  };

  const displayRows = orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const displayCols = orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];

  return (
    <div className="relative w-full aspect-square select-none touch-none">
      <div
        ref={boardRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDragState(null)}
        className="w-full h-full grid grid-cols-8 grid-rows-8 rounded-xl overflow-hidden shadow-2xl border-2 border-slate-800/40 dark:border-white/10"
      >
        {displayRows.map((r, visualRow) =>
          displayCols.map((c, visualCol) => {
            const sqName = `${FILES[c]}${RANKS[r]}`;
            const isLight = (r + c) % 2 === 0;
            const piece = board[r][c];
            const isSelected = selectedSquare === sqName;
            const isLast = lastMove && (lastMove.from === sqName || lastMove.to === sqName);
            const isCheckSq = checkKingSq === sqName;
            const legalInfo = legalMovesFromSelected.get(sqName);
            const isBeingDragged = dragState?.moved && dragState.from === sqName;

            let bg = isLight ? theme.lightSquare : theme.darkSquare;
            if (isLast) {
              bg = isLight ? theme.highlightLastLight : theme.highlightLastDark;
            }
            if (isSelected) {
              bg = theme.highlightSelected;
            }

            const coordColor = isLight ? theme.coordLight : theme.coordDark;
            const showRank = visualCol === 0;
            const showFile = visualRow === 7;

            return (
              <div
                key={sqName}
                data-square={sqName}
                onPointerDown={(e) =>
                  handlePointerDown(
                    e,
                    sqName,
                    piece
                      ? {
                          type: piece.type as 'p' | 'n' | 'b' | 'r' | 'q' | 'k',
                          color: piece.color,
                        }
                      : null
                  )
                }
                style={{ backgroundColor: bg }}
                className="relative flex items-center justify-center cursor-pointer transition-colors duration-100"
              >
                {/* Check radial alert */}
                {isCheckSq && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(239,68,68,0.88) 0%, rgba(220,38,38,0.45) 55%, rgba(220,38,38,0) 80%)',
                    }}
                  />
                )}

                {/* Rank coordinate (top-left of first column) */}
                {showRank && (
                  <span
                    style={{ color: coordColor }}
                    className="absolute top-0.5 left-1 text-[10px] sm:text-xs font-bold leading-none pointer-events-none font-mono-num"
                  >
                    {RANKS[r]}
                  </span>
                )}

                {/* File coordinate (bottom-right of bottom row) */}
                {showFile && (
                  <span
                    style={{ color: coordColor }}
                    className="absolute bottom-0.5 right-1 text-[10px] sm:text-xs font-bold leading-none pointer-events-none font-mono-num"
                  >
                    {FILES[c]}
                  </span>
                )}

                {/* Piece */}
                {piece && !isBeingDragged && (
                  <div className="w-[84%] h-[84%] flex items-center justify-center transition-transform duration-150 ease-out hover:scale-[1.04]">
                    <ChessPieceSvg
                      type={piece.type as 'p' | 'n' | 'b' | 'r' | 'q' | 'k'}
                      color={piece.color}
                      styleId={pieceStyle}
                    />
                  </div>
                )}

                {/* Legal move indicator */}
                {legalInfo && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {legalInfo.isCapture ? (
                      <div className="w-[86%] h-[86%] rounded-full border-[4px] sm:border-[5px] border-black/25 dark:border-black/30" />
                    ) : (
                      <div className="w-[30%] h-[30%] rounded-full bg-black/22 dark:bg-black/28" />
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Floating dragged piece */}
      {dragState && dragState.moved && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            width: dragState.squareSize * 1.05,
            height: dragState.squareSize * 1.05,
            left: dragState.x,
            top: dragState.y,
            transform: 'translate(-50%, -58%) scale(1.12)',
          }}
        >
          <ChessPieceSvg
            type={dragState.pieceType}
            color={dragState.pieceColor}
            styleId={pieceStyle}
          />
        </div>
      )}

      {/* Pawn Promotion Modal */}
      {pendingPromotion && (
        <div className="absolute inset-0 z-40 bg-black/55 backdrop-blur-[2px] rounded-xl flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/15 rounded-2xl p-4 sm:p-5 shadow-2xl max-w-xs w-full text-center">
            <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-3">
              {t.chess.promoteTitle}
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {(['q', 'r', 'b', 'n'] as const).map((promoPiece) => (
                <button
                  key={promoPiece}
                  type="button"
                  onClick={() => {
                    onMove({
                      from: pendingPromotion.from,
                      to: pendingPromotion.to,
                      promotion: promoPiece,
                    });
                    setPendingPromotion(null);
                  }}
                  className="aspect-square rounded-xl bg-slate-100 dark:bg-[#0B121E] hover:bg-emerald-500/20 border border-slate-200 dark:border-white/10 hover:border-emerald-500 p-2 transition-all cursor-pointer flex items-center justify-center"
                >
                  <ChessPieceSvg
                    type={promoPiece}
                    color={pendingPromotion.color}
                    styleId={pieceStyle}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
