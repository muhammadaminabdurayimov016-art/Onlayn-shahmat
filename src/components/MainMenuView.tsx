import React from 'react';
import {
  Bot,
  Globe,
  Settings,
  Smartphone,
  Swords,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import type { ConnectionStatus } from '../hooks/useChessSocket';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppView, PlayerProfile } from '../types/chess';
import { PlayerAvatar } from './PlayerAvatar';

interface MainMenuViewProps {
  profile: PlayerProfile;
  connectionStatus: ConnectionStatus;
  onlineCount: number;
  onNavigate: (view: AppView) => void;
}

export const MainMenuView: React.FC<MainMenuViewProps> = ({
  profile,
  connectionStatus,
  onlineCount,
  onNavigate,
}) => {
  const t = TRANSLATIONS[profile.language];

  const statusLabel =
    connectionStatus === 'connected'
      ? t.status.online
      : connectionStatus === 'connecting'
      ? t.status.connecting
      : connectionStatus === 'reconnecting'
      ? t.status.reconnecting
      : t.status.offline;

  const menuCards: Array<{
    view: AppView;
    title: string;
    desc: string;
    icon: React.ReactNode;
    accent: string;
    extra?: string;
  }> = [
    {
      view: 'play-chess',
      title: t.nav.playChess,
      desc: t.menu.playChessDesc,
      icon: <Swords className="w-6 h-6" />,
      accent: 'bg-emerald-600 text-white',
    },
    {
      view: 'play-friend',
      title: t.nav.playFriend,
      desc: t.menu.playFriendDesc,
      icon: <Users className="w-6 h-6" />,
      accent: 'bg-sky-600 text-white',
    },
    {
      view: 'play-local',
      title: t.nav.playLocal,
      desc: t.menu.playLocalDesc,
      icon: <Smartphone className="w-6 h-6" />,
      accent: 'bg-amber-600 text-white',
    },
    {
      view: 'play-bot',
      title: t.nav.playBot,
      desc: t.menu.playBotDesc,
      icon: <Bot className="w-6 h-6" />,
      accent: 'bg-indigo-600 text-white',
    },
    {
      view: 'online-players',
      title: t.nav.onlinePlayers,
      desc: t.menu.onlinePlayersDesc,
      icon: <Globe className="w-6 h-6" />,
      accent: 'bg-teal-600 text-white',
      extra: `${onlineCount}`,
    },
    {
      view: 'profile',
      title: t.nav.profile,
      desc: t.menu.profileDesc,
      icon: <User className="w-6 h-6" />,
      accent: 'bg-slate-700 text-white',
    },
    {
      view: 'leaderboard',
      title: t.nav.leaderboard,
      desc: t.menu.leaderboardDesc,
      icon: <Trophy className="w-6 h-6" />,
      accent: 'bg-yellow-600 text-white',
    },
    {
      view: 'settings',
      title: t.nav.settings,
      desc: t.menu.settingsDesc,
      icon: <Settings className="w-6 h-6" />,
      accent: 'bg-slate-600 text-white',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto w-full space-y-8">
      {/* Player Dashboard Hero */}
      <section className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-4 relative min-h-[160px] sm:min-h-[190px]">
          <img
            src="/assets/aistudio/images_283edc02.jpg"
            alt="CHESS"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <PlayerAvatar
              avatarType={profile.avatarType}
              avatarValue={profile.avatarValue}
              username={profile.username}
              size="xl"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {profile.username}
                </h1>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      connectionStatus === 'connected'
                        ? 'bg-emerald-500'
                        : connectionStatus === 'disconnected'
                        ? 'bg-rose-500'
                        : 'bg-amber-500'
                    }`}
                  />
                  {statusLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400 font-mono-num">
                <span>
                  {t.menu.ratingLabel}:{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">{profile.elo}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.menu.winsLabel}: <strong className="text-slate-900 dark:text-white">{profile.wins}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.menu.gamesLabel}:{' '}
                  <strong className="text-slate-900 dark:text-white">{profile.gamesPlayed}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('play-local')}
              className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-sm shadow-lg shadow-emerald-600/20 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="w-4 h-4" />
              {t.nav.playLocal}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('play-friend')}
              className="px-5 py-3.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-900 dark:text-white font-display font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.nav.playFriend}
            </button>
          </div>
        </div>
      </section>

      {/* 8 Action Cards Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {menuCards.map((card) => (
          <button
            key={card.view}
            type="button"
            onClick={() => onNavigate(card.view)}
            className="group text-left bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div
                className={`w-12 h-12 rounded-xl ${card.accent} flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}
              >
                {card.icon}
              </div>
              {card.extra !== undefined && (
                <span className="font-mono-num text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {card.extra} {t.status.online}
                </span>
              )}
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {card.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                {card.desc}
              </p>
            </div>
          </button>
        ))}
      </section>
    </div>
  );
};
