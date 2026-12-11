import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Flag,
  Handshake,
  Link2,
  LogOut,
  MessageSquare,
  RotateCw,
  Send,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { OnlinePlayerInfo, OnlineRoomState, PieceColor, PlayerProfile } from '../types/chess';
import { computeCapturedFromFen } from '../utils/chessHelpers';
import { Chessboard } from './Chessboard';
import { MoveHistoryPanel } from './MoveHistoryPanel';
import { PlayerAvatar } from './PlayerAvatar';
import { PlayerBanner } from './PlayerBanner';

interface OnlineRoomArenaProps {
  room: OnlineRoomState;
  profile: PlayerProfile;
  onlinePlayers: OnlinePlayerInfo[];
  onMove: (code: string, move: { from: string; to: string; promotion?: string }) => void;
  onSendChat: (code: string, text: string) => void;
  onResign: (code: string) => void;
  onOfferDraw: (code: string) => void;
  onRespondDraw: (code: string, accept: boolean) => void;
  onRequestRematch: (code: string) => void;
  onLeaveRoom: (code: string) => void;
  onInvitePlayer: (targetPlayerId: string, roomCode: string) => void;
}

export const OnlineRoomArena: React.FC<OnlineRoomArenaProps> = ({
  room,
  profile,
  onlinePlayers,
  onMove,
  onSendChat,
  onResign,
  onOfferDraw,
  onRespondDraw,
  onRequestRematch,
  onLeaveRoom,
  onInvitePlayer,
}) => {
  const t = TRANSLATIONS[profile.language];
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);
  const [chatText, setChatText] = useState('');
  const [invitedIds, setInvitedIds] = useState<string[]>([]);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const myColor: PieceColor = room.black?.id === profile.id ? 'b' : 'w';
  const orientation: PieceColor = myColor;
  const topColor: PieceColor = orientation === 'w' ? 'b' : 'w';
  const bottomColor: PieceColor = orientation;

  const captured = useMemo(() => computeCapturedFromFen(room.fen), [room.fen]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [room.chat.length]);

  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopiedType('code');
      setTimeout(() => setCopiedType(null), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const copyInviteLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${room.code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedType('link');
      setTimeout(() => setCopiedType(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatText.trim();
    if (!trimmed) return;
    onSendChat(room.code, trimmed);
    setChatText('');
  };

  const availableToInvite = onlinePlayers.filter((p) => p.id !== profile.id && !p.inGame);

  const renderSeatBanner = (color: PieceColor) => {
    const seat = color === 'w' ? room.white : room.black;
    if (!seat) {
      return (
        <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-dashed border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#131D2E]/60">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {t.playFriend.waitingFriend}
          </span>
          <span className="text-xs font-mono-num text-emerald-600 dark:text-emerald-400 font-semibold">
            {room.code}
          </span>
        </div>
      );
    }

    const isMe = seat.id === profile.id;
    const isTurn = room.status === 'playing' && room.turn === color;
    return (
      <PlayerBanner
        username={seat.username}
        avatarType={seat.avatarType}
        avatarValue={seat.avatarValue}
        elo={seat.elo}
        color={color}
        isTurn={isTurn}
        isCheck={room.status === 'playing' && room.inCheck && room.turn === color}
        checkLabel={t.chess.check}
        capturedPieces={color === 'w' ? captured.capturedByWhite : captured.capturedByBlack}
        materialAdvantage={color === 'w' ? captured.whiteAdvantage : captured.blackAdvantage}
        pieceStyle={profile.pieceStyle}
        connected={seat.connected}
        statusText={
          isTurn ? (isMe ? t.chess.yourTurn : t.chess.opponentTurn) : undefined
        }
      />
    );
  };

  const opponentSeat = myColor === 'w' ? room.black : room.white;
  const opponentDisconnected =
    room.status === 'playing' && opponentSeat && !opponentSeat.connected;

  const myRematchVoted = room.rematchVotes.includes(profile.id);
  const oppRematchVoted = opponentSeat ? room.rematchVotes.includes(opponentSeat.id) : false;

  const didIWin =
    room.winner && room.winner !== 'draw' && room.winner === myColor;
  const didILose =
    room.winner && room.winner !== 'draw' && room.winner !== myColor;

  return (
    <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Board Column */}
      <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-3 max-w-[620px] w-full mx-auto">
        {/* Waiting Room Banner */}
        {room.status === 'waiting' && (
          <div className="bg-white dark:bg-[#131D2E] border border-emerald-500/40 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {t.playFriend.waitingFriend}
                </div>
                <div className="font-mono-num text-3xl font-bold tracking-widest text-slate-900 dark:text-white mt-0.5">
                  {room.code}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyRoomCode}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer transition-colors"
                >
                  {copiedType === 'code' ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copiedType === 'code' ? t.playFriend.copied : t.playFriend.copyCode}
                </button>
                <button
                  type="button"
                  onClick={copyInviteLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  {copiedType === 'link' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Link2 className="w-4 h-4" />
                  )}
                  {copiedType === 'link' ? t.playFriend.copied : t.playFriend.copyLink}
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t.playFriend.waitingDesc}
            </p>

            {/* Quick invite online players */}
            {availableToInvite.length > 0 && (
              <div className="pt-3 border-t border-slate-200 dark:border-white/10">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  {t.playFriend.inviteByUsername}
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableToInvite.slice(0, 6).map((p) => {
                    const sent = invitedIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={sent}
                        onClick={() => {
                          onInvitePlayer(p.id, room.code);
                          setInvitedIds((prev) => [...prev, p.id]);
                        }}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0B121E] border border-slate-200 dark:border-white/10 hover:border-emerald-500 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer disabled:opacity-60"
                      >
                        <PlayerAvatar
                          avatarType={p.avatarType}
                          avatarValue={p.avatarValue}
                          size="xs"
                          className="!w-5 !h-5 !rounded-md"
                        />
                        <span>{p.username}</span>
                        <UserPlus className="w-3.5 h-3.5 text-emerald-500" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {opponentDisconnected && (
          <div className="px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold">
            {t.playFriend.opponentDisconnected}
          </div>
        )}

        {renderSeatBanner(topColor)}

        <Chessboard
          fen={room.fen}
          orientation={orientation}
          canInteract={room.status === 'playing' && room.turn === myColor}
          allowedColor={myColor}
          boardTheme={profile.boardTheme}
          pieceStyle={profile.pieceStyle}
          language={profile.language}
          lastMove={room.lastMove}
          onMove={(m) => onMove(room.code, m)}
        />

        {renderSeatBanner(bottomColor)}
      </div>

      {/* Right Sidebar: Room header, Move History, Controls, Result & Real-time Chat */}
      <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4 w-full">
        <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 flex items-center justify-between">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {t.playFriend.roomCodeLabel}:{' '}
            <span className="font-mono-num font-bold text-slate-900 dark:text-white">
              {room.code}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onLeaveRoom(room.code)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-500 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.playFriend.leaveRoom}
          </button>
        </div>

        <MoveHistoryPanel moves={room.moves} language={profile.language} />

        {/* Room Actions (Draw / Resign) */}
        {(room.status === 'playing' || (room.drawOfferBy && room.drawOfferBy !== myColor)) && (
          <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-xl p-4 space-y-3">
            {room.status === 'playing' &&
              room.drawOfferBy &&
              room.drawOfferBy !== myColor && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 space-y-2">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                    {t.chess.drawOffered}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onRespondDraw(room.code, true)}
                      className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      {t.chess.accept}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRespondDraw(room.code, false)}
                      className="flex-1 py-1.5 rounded-lg bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      {t.chess.decline}
                    </button>
                  </div>
                </div>
              )}

            {room.status === 'playing' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onOfferDraw(room.code)}
                  disabled={room.drawOfferBy === myColor}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-45 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <Handshake className="w-4 h-4" />
                  {t.chess.offerDraw}
                </button>
                <button
                  type="button"
                  onClick={() => onResign(room.code)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  {t.chess.resign}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Game Over & Rematch Card */}
        {room.status === 'finished' && (
          <div className="bg-white dark:bg-[#131D2E] border-2 border-emerald-500/60 rounded-xl p-5 text-center space-y-3 shadow-lg">
            <div className="w-11 h-11 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {didIWin
                  ? t.chess.youWin
                  : didILose
                  ? t.chess.youLose
                  : t.chess.drawResult}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {room.endReason === 'checkmate'
                  ? t.chess.checkmate
                  : room.endReason === 'stalemate'
                  ? t.chess.stalemate
                  : room.endReason === 'resign'
                  ? t.chess.resigned
                  : t.chess.draw}
              </p>
              {oppRematchVoted && !myRematchVoted && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2">
                  {t.chess.rematchOpponentAsked}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onRequestRematch(room.code)}
                disabled={myRematchVoted}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {myRematchVoted ? t.chess.rematchWaiting : t.chess.rematch}
              </button>
              <button
                type="button"
                onClick={() => onLeaveRoom(room.code)}
                className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
              >
                {t.playFriend.leaveRoom}
              </button>
            </div>
          </div>
        )}

        {/* Real-time Chat */}
        <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-xl flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-white/10 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-500" />
            <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {t.playFriend.chatTitle}
            </span>
          </div>

          <div
            ref={chatScrollRef}
            className="h-44 overflow-y-auto p-3 space-y-2.5 text-sm"
          >
            {room.chat.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                {t.playFriend.noChatYet}
              </div>
            ) : (
              room.chat.map((c) => {
                const mine = c.senderId === profile.id;
                return (
                  <div
                    key={c.id}
                    className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 mb-0.5 px-1">
                      {c.senderName}
                    </span>
                    <div
                      className={`px-3 py-1.5 rounded-xl max-w-[85%] break-words text-xs sm:text-sm ${
                        mine
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-[#0B121E] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {c.text}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleChatSubmit}
            className="p-2 border-t border-slate-200 dark:border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              maxLength={300}
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder={t.playFriend.chatPlaceholder}
              className="flex-1 px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#0B121E] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer transition-colors"
              aria-label={t.playFriend.send}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
