import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bot,
  Home,
  Settings,
  Smartphone,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { LeaderboardView } from './components/LeaderboardView';
import { MainMenuView } from './components/MainMenuView';
import { OnlinePlayersView } from './components/OnlinePlayersView';
import { PlayBotView } from './components/PlayBotView';
import { PlayChessView } from './components/PlayChessView';
import { PlayFriendView } from './components/PlayFriendView';
import { PlayLocalView } from './components/PlayLocalView';
import { PlayerAvatar } from './components/PlayerAvatar';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { WelcomeScreen } from './components/WelcomeScreen';
import { useChessSocket } from './hooks/useChessSocket';
import { TRANSLATIONS } from './i18n/translations';
import type {
  AppView,
  BoardThemeId,
  BotDifficulty,
  Language,
  PieceColor,
  PlayerProfile,
  ThemeMode,
} from './types/chess';
import { soundEngine } from './utils/sound';

const PROFILE_STORAGE_KEY = 'chess_friend_profile_v1';

function loadSavedProfile(): PlayerProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlayerProfile;
    if (parsed && typeof parsed.id === 'string' && typeof parsed.username === 'string') {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile | null>(() => loadSavedProfile());
  const [languageDraft, setLanguageDraft] = useState<Language>(
    () => loadSavedProfile()?.language || 'uz'
  );
  const [themeDraft, setThemeDraft] = useState<ThemeMode>(
    () => loadSavedProfile()?.themeMode || 'dark'
  );
  const [view, setView] = useState<AppView>('menu');
  const pendingRoomJoinRef = useRef<string | null>(null);

  // Check URL ?room=CODE invite parameter on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    if (code && code.trim()) {
      pendingRoomJoinRef.current = code.trim().toUpperCase();
    }
  }, []);

  const activeThemeMode: ThemeMode = profile ? profile.themeMode : themeDraft;
  const activeLanguage: Language = profile ? profile.language : languageDraft;
  const t = TRANSLATIONS[activeLanguage];

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (activeThemeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [activeThemeMode]);

  // Sync sound engine
  useEffect(() => {
    soundEngine.setEnabled(profile ? profile.soundEnabled : true);
  }, [profile?.soundEnabled]);

  const persistLocalProfile = useCallback((p: PlayerProfile) => {
    setProfile(p);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(p));
    } catch {
      // ignore quota errors
    }
  }, []);

  // Re-sync saved profile with backend on startup
  useEffect(() => {
    if (!profile) return;
    fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { player?: PlayerProfile } | null) => {
        if (data?.player) {
          persistLocalProfile(data.player);
        }
      })
      .catch(() => {});
  }, []);

  const {
    connectionStatus,
    onlinePlayers,
    activeRoom,
    isQueued,
    incomingInvites,
    notice,
    actions,
  } = useChessSocket(profile, persistLocalProfile);

  // Auto-join ?room=CODE once connected
  useEffect(() => {
    if (
      profile &&
      connectionStatus === 'connected' &&
      pendingRoomJoinRef.current &&
      !activeRoom
    ) {
      const code = pendingRoomJoinRef.current;
      pendingRoomJoinRef.current = null;
      actions.joinRoom(code);
      setView('play-friend');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [profile, connectionStatus, activeRoom]);

  // Auto-open room view when a match is found via queue or invite
  useEffect(() => {
    if (activeRoom && view !== 'play-friend' && view !== 'play-chess') {
      setView('play-friend');
    }
  }, [activeRoom]);

  const handleRegister = async (data: {
    username: string;
    avatarType: 'builtin' | 'upload';
    avatarValue: string;
    boardTheme: BoardThemeId;
    language: Language;
    themeMode: ThemeMode;
  }) => {
    const res = await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = (await res.json()) as { player?: PlayerProfile; error?: string };
    if (!res.ok || !json.player) {
      throw new Error(json.error || 'Failed to save profile');
    }
    persistLocalProfile(json.player);
  };

  const handleUpdateProfile = async (patch: Partial<PlayerProfile>) => {
    if (!profile) return;
    const merged: PlayerProfile = { ...profile, ...patch, updatedAt: Date.now() };
    persistLocalProfile(merged);
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(merged),
      });
      if (res.ok) {
        const json = (await res.json()) as { player?: PlayerProfile };
        if (json.player) persistLocalProfile(json.player);
      }
    } catch {
      // keep local update if briefly offline
    }
  };

  const handleRecordBotMatch = async (payload: {
    mode: 'bot';
    difficulty: BotDifficulty;
    playerColor: PieceColor;
    result: 'win' | 'loss' | 'draw';
    reason: string;
    movesCount: number;
  }) => {
    if (!profile) return;
    try {
      const res = await fetch('/api/matches/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, playerId: profile.id }),
      });
      if (res.ok) {
        const json = (await res.json()) as { player?: PlayerProfile };
        if (json.player) persistLocalProfile(json.player);
      }
    } catch {
      // ignore transient offline error
    }
  };

  if (!profile) {
    return (
      <WelcomeScreen
        initialLanguage={languageDraft}
        initialThemeMode={themeDraft}
        onLanguageChange={setLanguageDraft}
        onThemeModeChange={setThemeDraft}
        onComplete={handleRegister}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B121E] text-slate-900 dark:text-slate-100 flex flex-col pb-20 md:pb-8">
      {/* Top Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0E1726]/95 backdrop-blur border-b border-slate-200 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => setView('menu')}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0 whitespace-nowrap"
          >
            <img
              src="/assets/aistudio/images_283edc02.jpg"
              alt="CHESS"
              className="w-11 h-7 rounded-lg object-cover border border-black/15 dark:border-white/15 shadow-sm"
            />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {t.appName}
            </span>
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {(
              [
                ['menu', t.nav.menu],
                ['play-local', t.nav.playLocal],
                ['play-friend', t.nav.playFriend],
                ['play-bot', t.nav.playBot],
                ['settings', t.nav.settings],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-emerald-600 dark:hover:text-emerald-400 ${
                  view === id ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Profile / Sound action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleUpdateProfile({ soundEnabled: !profile.soundEnabled })}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              aria-label={profile.soundEnabled ? t.chess.soundOn : t.chess.soundOff}
            >
              {profile.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setView('profile')}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <PlayerAvatar
                avatarType={profile.avatarType}
                avatarValue={profile.avatarValue}
                username={profile.username}
                size="xs"
              />
              <span className="text-xs font-semibold text-slate-900 dark:text-white max-w-[100px] truncate hidden sm:inline">
                {profile.username}
              </span>
              <span className="text-xs font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
                {profile.elo}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Network Reconnection Banner */}
      {(connectionStatus === 'reconnecting' || connectionStatus === 'disconnected') && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 text-center text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5" />
          {connectionStatus === 'reconnecting' ? t.status.reconnecting : t.status.offline}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full px-4 sm:px-6 pt-6">
        {view === 'menu' && (
          <MainMenuView
            profile={profile}
            connectionStatus={connectionStatus}
            onlineCount={onlinePlayers.length}
            onNavigate={setView}
          />
        )}

        {view === 'play-chess' && (
          <PlayChessView
            profile={profile}
            isQueued={isQueued}
            activeRoom={activeRoom}
            onlinePlayers={onlinePlayers}
            onJoinQueue={actions.joinQueue}
            onLeaveQueue={actions.leaveQueue}
            onGoToBot={() => setView('play-bot')}
            onGoToFriend={() => setView('play-friend')}
            onLeaveRoom={actions.leaveRoom}
            onMove={actions.makeMove}
            onSendChat={actions.sendChat}
            onResign={actions.resign}
            onOfferDraw={actions.offerDraw}
            onRespondDraw={actions.respondDraw}
            onRequestRematch={actions.requestRematch}
            onInvitePlayer={(targetId, code) => actions.sendInvite(targetId, code)}
            onBack={() => setView('menu')}
          />
        )}

        {view === 'play-friend' && (
          <PlayFriendView
            profile={profile}
            activeRoom={activeRoom}
            onlinePlayers={onlinePlayers}
            errorNotice={notice}
            onDismissNotice={actions.dismissNotice}
            onCreateRoom={actions.createRoom}
            onJoinRoom={actions.joinRoom}
            onLeaveRoom={actions.leaveRoom}
            onMove={actions.makeMove}
            onSendChat={actions.sendChat}
            onResign={actions.resign}
            onOfferDraw={actions.offerDraw}
            onRespondDraw={actions.respondDraw}
            onRequestRematch={actions.requestRematch}
            onInvitePlayer={(targetId, code) => actions.sendInvite(targetId, code)}
            onBack={() => setView('menu')}
          />
        )}

        {view === 'play-local' && (
          <PlayLocalView profile={profile} onBack={() => setView('menu')} />
        )}

        {view === 'play-bot' && (
          <PlayBotView
            profile={profile}
            onRecordMatch={handleRecordBotMatch}
            onBack={() => setView('menu')}
          />
        )}

        {view === 'online-players' && (
          <OnlinePlayersView
            profile={profile}
            onlinePlayers={onlinePlayers}
            onChallenge={(targetId) => {
              actions.sendInvite(targetId);
              setView('play-friend');
            }}
            onBack={() => setView('menu')}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            profile={profile}
            onProfileRefresh={persistLocalProfile}
            onBack={() => setView('menu')}
          />
        )}

        {view === 'leaderboard' && (
          <LeaderboardView profile={profile} onBack={() => setView('menu')} />
        )}

        {view === 'settings' && (
          <SettingsView
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onBack={() => setView('menu')}
          />
        )}
      </main>

      {/* Mobile Bottom Thumb Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0E1726]/95 backdrop-blur border-t border-slate-200 dark:border-white/10 px-2 py-1.5 flex items-center justify-around">
        {(
          [
            ['menu', Home, t.nav.menu],
            ['play-local', Smartphone, t.nav.playLocal],
            ['play-friend', Users, t.nav.playFriend],
            ['play-bot', Bot, t.nav.playBot],
            ['leaderboard', Trophy, t.nav.leaderboard],
            ['settings', Settings, t.nav.settings],
          ] as const
        ).map(([id, Icon, label]) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg min-w-[48px] ${
                active
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold truncate max-w-[56px]">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Incoming Game Invitation Modal */}
      {incomingInvites.length > 0 && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 max-w-sm w-[calc(100%-2rem)] bg-white dark:bg-[#131D2E] border-2 border-emerald-500 rounded-2xl p-4 shadow-2xl space-y-3">
          <div className="flex items-center gap-3">
            <PlayerAvatar
              avatarType={incomingInvites[0].fromPlayer.avatarType}
              avatarValue={incomingInvites[0].fromPlayer.avatarValue}
              username={incomingInvites[0].fromPlayer.username}
              size="md"
            />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
                {t.onlinePlayers.inviteModalTitle}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                <strong>{incomingInvites[0].fromPlayer.username}</strong>{' '}
                {t.onlinePlayers.inviteModalDesc}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                actions.respondInvite(incomingInvites[0], true);
                setView('play-friend');
              }}
              className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
            >
              {t.chess.accept}
            </button>
            <button
              type="button"
              onClick={() => actions.respondInvite(incomingInvites[0], false)}
              className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
            >
              {t.chess.decline}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
