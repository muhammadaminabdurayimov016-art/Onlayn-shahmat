import React, { useState } from 'react';
import { getBuiltinAvatar, type AvatarPieceIcon } from '../data/avatars';

interface PlayerAvatarProps {
  avatarType: 'builtin' | 'upload';
  avatarValue: string;
  username?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PlayerAvatarProps['size']>, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

function AvatarVectorIcon({ piece, fg }: { piece: AvatarPieceIcon; fg: string }) {
  switch (piece) {
    case 'king':
      return (
        <svg viewBox="0 0 40 40" className="w-[62%] h-[62%]" fill="none">
          <path d="M20 6v6M17 9h6" stroke={fg} strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M14 17c0-3 2.5-5 6-5s6 2 6 5l-1.5 9h-9L14 17Z"
            fill={fg}
          />
          <rect x="11" y="28" width="18" height="4" rx="1.5" fill={fg} />
        </svg>
      );
    case 'queen':
      return (
        <svg viewBox="0 0 40 40" className="w-[62%] h-[62%]" fill="none">
          <circle cx="9" cy="13" r="2" fill={fg} />
          <circle cx="15" cy="10" r="2" fill={fg} />
          <circle cx="25" cy="10" r="2" fill={fg} />
          <circle cx="31" cy="13" r="2" fill={fg} />
          <path d="M10 15l5 11h10l5-11-6 5-4-8-4 8-6-5Z" fill={fg} />
          <rect x="11" y="28" width="18" height="4" rx="1.5" fill={fg} />
        </svg>
      );
    case 'knight':
      return (
        <svg viewBox="0 0 40 40" className="w-[62%] h-[62%]" fill="none">
          <path
            d="M25 27H13l1.5-5.5 3.5-2.5-2-3-4 1-1.5-3 4.5-5.5L17 6l4 2.5c4 1 6.5 4.5 6.5 9.5 0 3.5-1.2 6.5-2.5 9Z"
            fill={fg}
          />
          <rect x="11" y="29" width="18" height="3.5" rx="1.5" fill={fg} />
        </svg>
      );
    case 'rook':
      return (
        <svg viewBox="0 0 40 40" className="w-[62%] h-[62%]" fill="none">
          <path
            d="M12 9h3v3h3V9h4v3h3V9h3v6l-2.5 2v10h2.5v4H12v-4h2.5V17L12 15V9Z"
            fill={fg}
          />
        </svg>
      );
    case 'bishop':
      return (
        <svg viewBox="0 0 40 40" className="w-[62%] h-[62%]" fill="none">
          <circle cx="20" cy="8.5" r="2.2" fill={fg} />
          <path
            d="M20 11.5c-4.5 3-6.5 7-4.5 11.5l-1.5 4h12l-1.5-4c2-4.5 0-8.5-4.5-11.5Z"
            fill={fg}
          />
          <rect x="11" y="28.5" width="18" height="3.5" rx="1.5" fill={fg} />
        </svg>
      );
    case 'pawn':
      return (
        <svg viewBox="0 0 40 40" className="w-[62%] h-[62%]" fill="none">
          <circle cx="20" cy="13" r="4.5" fill={fg} />
          <path d="M15.5 19h9l-1.5 8h-6l-1.5-8Z" fill={fg} />
          <rect x="12" y="28.5" width="16" height="3.5" rx="1.5" fill={fg} />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 40 40" className="w-[62%] h-[62%]" fill="none">
          <path d="M8 14l6 6 6-9 6 9 6-6-3 14H11L8 14Z" fill={fg} />
          <rect x="11" y="30" width="18" height="2.8" rx="1.4" fill={fg} />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 40 40" className="w-[62%] h-[62%]" fill="none">
          <path
            d="M20 7l10 4v8c0 6.5-4.2 11.5-10 14-5.8-2.5-10-7.5-10-14v-8l10-4Z"
            fill={fg}
          />
          <path d="M20 11v17" stroke="rgba(0,0,0,0.22)" strokeWidth="2" />
        </svg>
      );
  }
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  avatarType,
  avatarValue,
  username = 'Player',
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const builtin = getBuiltinAvatar(avatarValue);
  const sizeClass = SIZE_CLASSES[size];

  if (avatarType === 'upload' && avatarValue && !imgFailed) {
    return (
      <div
        className={`${sizeClass} rounded-xl overflow-hidden shrink-0 border border-slate-300/60 dark:border-white/15 bg-slate-800 ${className}`}
      >
        <img
          src={avatarValue}
          alt={username}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-xl shrink-0 flex items-center justify-center relative overflow-hidden shadow-sm ${className}`}
      style={{
        background: `linear-gradient(135deg, ${builtin.bgFrom}, ${builtin.bgTo})`,
        boxShadow: `inset 0 0 0 1.5px ${builtin.ring}55`,
      }}
      aria-label={username}
    >
      <AvatarVectorIcon piece={builtin.piece} fg={builtin.fg} />
    </div>
  );
};
