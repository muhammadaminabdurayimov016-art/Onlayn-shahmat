import React from 'react';
import { Bot, Loader2, Swords, Users } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { OnlinePlayerInfo, OnlineRoomState, PlayerProfile } from '../types/chess';
import { OnlineRoomArena } from './OnlineRoomArena';

interface PlayChessViewProps {
  profile: PlayerProfile;
  isQueued: boolean;
  activeRoom: OnlineRoomState | null;
  onlinePlayers: OnlinePlayerInfo[];
  onJoinQueue: () => void;
  onLeaveQueue: () => void;
  onGoToBot: () => void;
  onGoToFriend: () => void;
  onLeaveRoom: (code: string) => void;
  onMove: (code: string, move: { from: string; to: string; promotion?: string }) => void;
  onSendChat: (code: string, text: string) => void;
  onResign: (code: string) => void;
  onOfferDraw: (code: string) => void;
  onRespondDraw: (code: string, accept: boolean) => void;
  onRequestRematch: (code: string) => void;
  onInvitePlayer: (targetPlayerId: string, roomCode: string) => void;
  onBack: () => void;
}

export const PlayChessView: React.FC<PlayChessViewProps> = ({
  profile,
  isQueued,
  activeRoom,
  onlinePlayers,
  onJoinQueue,
  onLeaveQueue,
  onGoToBot,
  onGoToFriend,
  onLeaveRoom,
  onMove,
  onSendChat,
  onResign,
  onOfferDraw,
  onRespondDraw,
  onRequestRematch,
  onInvitePlayer,
  onBack,
}) => {
  const t = TRANSLATIONS[profile.language];

  if (activeRoom) {
    return (
      <OnlineRoomArena
        room={activeRoom}
        profile={profile}
        onlinePlayers={onlinePlayers}
        onMove={onMove}
        onSendChat={onSendChat}
        onResign={onResign}
        onOfferDraw={onOfferDraw}
        onRespondDraw={onRespondDraw}
        onRequestRematch={onRequestRematch}
        onLeaveRoom={onLeaveRoom}
        onInvitePlayer={onInvitePlayer}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full">
      <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 text-center">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (isQueued) onLeaveQueue();
              onBack();
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
          >
            {t.chess.backToMenu}
          </button>
        </div>

        <div className="w-16 h-16 rounded-2xl bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          {isQueued ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : (
            <Swords className="w-8 h-8" />
          )}
        </div>

        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {isQueued ? t.playChess.searchingTitle : t.playChess.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
            {isQueued ? t.playChess.searchingDesc : t.playChess.subtitle}
          </p>
          <p className="text-xs font-mono-num text-emerald-600 dark:text-emerald-400 font-semibold mt-3">
            {t.playChess.onlineNow}: {onlinePlayers.length}
          </p>
        </div>

        {isQueued ? (
          <button
            type="button"
            onClick={onLeaveQueue}
            className="w-full max-w-xs mx-auto py-3.5 px-6 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-display font-bold text-sm cursor-pointer transition-colors"
          >
            {t.playChess.cancelSearch}
          </button>
        ) : (
          <button
            type="button"
            onClick={onJoinQueue}
            className="w-full max-w-xs mx-auto py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-base shadow-lg shadow-emerald-600/20 cursor-pointer transition-colors"
          >
            {t.playChess.findMatch}
          </button>
        )}

        <div className="pt-4 border-t border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              if (isQueued) onLeaveQueue();
              onGoToFriend();
            }}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-100 dark:bg-[#0B121E] hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer transition-colors"
          >
            <Users className="w-4 h-4 text-emerald-500" />
            {t.playChess.orCreateRoom}
          </button>
          <button
            type="button"
            onClick={() => {
              if (isQueued) onLeaveQueue();
              onGoToBot();
            }}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-100 dark:bg-[#0B121E] hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer transition-colors"
          >
            <Bot className="w-4 h-4 text-sky-500" />
            {t.playChess.orPlayBot}
          </button>
        </div>
      </div>
    </div>
  );
};
