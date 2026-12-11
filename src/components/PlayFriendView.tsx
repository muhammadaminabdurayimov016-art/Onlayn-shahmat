import React, { useState } from 'react';
import { KeyRound, Plus, UserPlus } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { OnlinePlayerInfo, OnlineRoomState, PlayerProfile } from '../types/chess';
import { OnlineRoomArena } from './OnlineRoomArena';
import { PlayerAvatar } from './PlayerAvatar';

interface PlayFriendViewProps {
  profile: PlayerProfile;
  activeRoom: OnlineRoomState | null;
  onlinePlayers: OnlinePlayerInfo[];
  errorNotice: { code?: string; text: string } | null;
  onDismissNotice: () => void;
  onCreateRoom: (preferredColor: 'w' | 'b' | 'random') => void;
  onJoinRoom: (code: string) => void;
  onLeaveRoom: (code: string) => void;
  onMove: (code: string, move: { from: string; to: string; promotion?: string }) => void;
  onSendChat: (code: string, text: string) => void;
  onResign: (code: string) => void;
  onOfferDraw: (code: string) => void;
  onRespondDraw: (code: string, accept: boolean) => void;
  onRequestRematch: (code: string) => void;
  onInvitePlayer: (targetPlayerId: string, roomCode?: string) => void;
  onBack: () => void;
}

export const PlayFriendView: React.FC<PlayFriendViewProps> = ({
  profile,
  activeRoom,
  onlinePlayers,
  errorNotice,
  onDismissNotice,
  onCreateRoom,
  onJoinRoom,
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
  const [preferredColor, setPreferredColor] = useState<'w' | 'b' | 'random'>('random');
  const [joinCode, setJoinCode] = useState('');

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
        onInvitePlayer={(targetId, code) => onInvitePlayer(targetId, code)}
      />
    );
  }

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (!cleaned) return;
    onDismissNotice();
    onJoinRoom(cleaned);
  };

  const otherOnline = onlinePlayers.filter((p) => p.id !== profile.id && !p.inGame);

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.playFriend.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.playFriend.subtitle}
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

      {errorNotice && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-sm font-semibold">
          {errorNotice.code === 'ROOM_NOT_FOUND'
            ? t.playFriend.roomNotFound
            : errorNotice.code === 'ROOM_FULL'
            ? t.playFriend.roomFull
            : errorNotice.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Create Private Room */}
        <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 space-y-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Plus className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {t.playFriend.createRoom}
            </h2>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
              {t.playFriend.chooseSide}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['w', 'random', 'b'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setPreferredColor(c)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                    preferredColor === c
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {c === 'w' ? t.chess.white : c === 'b' ? t.chess.black : t.chess.random}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onDismissNotice();
              onCreateRoom(preferredColor);
            }}
            className="w-full py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-sm shadow-lg shadow-emerald-600/20 cursor-pointer transition-colors"
          >
            {t.playFriend.createRoom}
          </button>
        </div>

        {/* Join Room by Code */}
        <form
          onSubmit={handleJoinSubmit}
          className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 space-y-5 shadow-sm flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {t.playFriend.joinRoom}
              </h2>
            </div>

            <input
              type="text"
              maxLength={10}
              value={joinCode}
              onChange={(e) => {
                setJoinCode(e.target.value.toUpperCase());
                if (errorNotice) onDismissNotice();
              }}
              placeholder={t.playFriend.roomCodePlaceholder}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0B121E] border border-slate-300 dark:border-white/15 font-mono-num text-base tracking-widest uppercase text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={!joinCode.trim()}
            className="w-full py-3 px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 disabled:opacity-45 font-display font-bold text-sm cursor-pointer transition-opacity"
          >
            {t.playFriend.joinBtn}
          </button>
        </form>
      </div>

      {/* Direct invite online friends */}
      {otherOnline.length > 0 && (
        <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {t.playFriend.inviteByUsername}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {otherOnline.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70 border border-slate-200 dark:border-white/10"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PlayerAvatar
                    avatarType={p.avatarType}
                    avatarValue={p.avatarValue}
                    username={p.username}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="font-display font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {p.username}
                    </div>
                    <div className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                      ELO {p.elo} · {p.wins}W
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onInvitePlayer(p.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  {t.onlinePlayers.challenge}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
