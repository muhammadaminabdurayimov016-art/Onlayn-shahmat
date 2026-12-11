import React from 'react';
import type { PieceColor, PieceStyleId } from '../types/chess';
import { ChessPieceSvg } from './ChessPieceSvg';
import { PlayerAvatar } from './PlayerAvatar';
import type { PieceType } from '../utils/chessHelpers';

interface PlayerBannerProps {
  username: string;
  avatarType: 'builtin' | 'upload';
  avatarValue: string;
  elo?: number;
  color: PieceColor;
  isTurn: boolean;
  isCheck?: boolean;
  capturedPieces: PieceType[];
  materialAdvantage: number;
  pieceStyle: PieceStyleId;
  connected?: boolean;
  statusText?: string;
  checkLabel?: string;
}

export const PlayerBanner: React.FC<PlayerBannerProps> = ({
  username,
  avatarType,
  avatarValue,
  elo,
  color,
  isTurn,
  isCheck,
  capturedPieces,
  materialAdvantage,
  pieceStyle,
  connected,
  statusText,
  checkLabel = 'Check!',
}) => {
  const capturedColor: PieceColor = color === 'w' ? 'b' : 'w';

  return (
    <div
      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border transition-colors ${
        isTurn
          ? 'bg-emerald-50 dark:bg-[#16273B] border-emerald-500/60 shadow-sm'
          : 'bg-white dark:bg-[#131D2E] border-slate-200 dark:border-white/10'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative shrink-0">
          <PlayerAvatar
            avatarType={avatarType}
            avatarValue={avatarValue}
            username={username}
            size="sm"
          />
          <span
            className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-[#131D2E] ${
              color === 'w' ? 'bg-slate-100' : 'bg-slate-900'
            }`}
          />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-display font-semibold text-sm sm:text-base text-slate-900 dark:text-white truncate">
              {username}
            </span>
            {typeof elo === 'number' && (
              <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                · {elo}
              </span>
            )}
            {connected === false && (
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                · Offline
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 min-h-[18px] flex-wrap">
            {capturedPieces.map((pt, idx) => (
              <div key={`${pt}-${idx}`} className="w-4 h-4">
                <ChessPieceSvg type={pt} color={capturedColor} styleId={pieceStyle} />
              </div>
            ))}
            {materialAdvantage > 0 && (
              <span className="text-xs font-mono-num font-bold text-emerald-600 dark:text-emerald-400 ml-1">
                +{materialAdvantage}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isCheck && (
          <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
            {checkLabel}
          </span>
        )}
        {statusText && (
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap ${
              isTurn
                ? 'bg-emerald-600 text-white'
                : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/5'
            }`}
          >
            {statusText}
          </span>
        )}
      </div>
    </div>
  );
};
