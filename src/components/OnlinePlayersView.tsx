import React, { useState } from 'react';
import { Search, UserPlus, Users } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { OnlinePlayerInfo, PlayerProfile } from '../types/chess';
import { PlayerAvatar } from './PlayerAvatar';

interface OnlinePlayersViewProps {
  profile: PlayerProfile;
  onlinePlayers: OnlinePlayerInfo[];
  onChallenge: (playerId: string) => void;
  onBack: () => void;
}

export const OnlinePlayersView: React.FC<OnlinePlayersViewProps> = ({
  profile,
  onlinePlayers,
  onChallenge,
  onBack,
}) => {
  const t = TRANSLATIONS[profile.language];
  const [query, setQuery] = useState('');

  const filtered = onlinePlayers.filter((p) =>
    p.username.toLowerCase().includes(query.trim().toLowerCase())
  );
  const othersCount = onlinePlayers.filter((p) => p.id !== profile.id).length;

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.onlinePlayers.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.onlinePlayers.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
        >
          {t.chess.backToMenu}
        </button>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.onlinePlayers.searchPlaceholder}
          className="w-full pl-11 pr-4 py-3 rounded-xl bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Players list */}
      <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden divide-y divide-slate-200 dark:divide-white/10">
        {filtered.map((p) => {
          const isMe = p.id === profile.id;
          return (
            <div
              key={p.id}
              className="flex items-center justify-between gap-4 p-4 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <PlayerAvatar
                  avatarType={p.avatarType}
                  avatarValue={p.avatarValue}
                  username={p.username}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-slate-900 dark:text-white truncate">
                      {p.username}
                    </span>
                    {isMe && (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        ({t.onlinePlayers.youBadge})
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-mono-num text-slate-500 dark:text-slate-400 mt-0.5">
                    ELO {p.elo} · {p.wins} {t.leaderboard.wins} ·{' '}
                    <span className={p.inGame ? 'text-amber-500' : 'text-emerald-500'}>
                      {p.inGame ? t.status.inGame : t.status.available}
                    </span>
                  </div>
                </div>
              </div>

              {!isMe && (
                <button
                  type="button"
                  disabled={p.inGame}
                  onClick={() => onChallenge(p.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  {t.onlinePlayers.challenge}
                </button>
              )}
            </div>
          );
        })}

        {othersCount === 0 && (
          <div className="p-8 text-center space-y-2">
            <Users className="w-8 h-8 text-slate-400 mx-auto" />
            <div className="font-display font-semibold text-sm text-slate-700 dark:text-slate-200">
              {t.onlinePlayers.noPlayers}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {t.onlinePlayers.noPlayersDesc}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
