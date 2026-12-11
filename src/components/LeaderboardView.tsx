import React, { useEffect, useState } from 'react';
import { Loader2, Trophy } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { PlayerProfile } from '../types/chess';
import { PlayerAvatar } from './PlayerAvatar';

interface LeaderboardEntry {
  id: string;
  username: string;
  avatarType: 'builtin' | 'upload';
  avatarValue: string;
  elo: number;
  wins: number;
  losses: number;
  draws: number;
  gamesPlayed: number;
}

interface LeaderboardViewProps {
  profile: PlayerProfile;
  onBack: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ profile, onBack }) => {
  const t = TRANSLATIONS[profile.language];
  const [players, setPlayers] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch('/api/leaderboard')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { players?: LeaderboardEntry[] } | null) => {
        if (!active || !data) return;
        if (Array.isArray(data.players)) setPlayers(data.players);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.leaderboard.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.leaderboard.subtitle}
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

      <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
          </div>
        ) : players.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.leaderboard.empty}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4 font-semibold w-16">{t.leaderboard.rank}</th>
                  <th className="py-3.5 px-4 font-semibold">{t.leaderboard.player}</th>
                  <th className="py-3.5 px-4 font-semibold text-right">{t.leaderboard.rating}</th>
                  <th className="py-3.5 px-4 font-semibold text-right">{t.leaderboard.wins}</th>
                  <th className="py-3.5 px-4 font-semibold text-right hidden sm:table-cell">
                    {t.leaderboard.games}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10 text-sm">
                {players.map((p, index) => {
                  const rank = index + 1;
                  const isMe = p.id === profile.id;
                  return (
                    <tr
                      key={p.id}
                      className={
                        isMe
                          ? 'bg-emerald-500/10 dark:bg-emerald-500/10'
                          : 'hover:bg-slate-50 dark:hover:bg-white/[0.02]'
                      }
                    >
                      <td className="py-3.5 px-4 font-mono-num font-bold">
                        {rank <= 3 ? (
                          <span
                            className={`inline-flex items-center gap-1 ${
                              rank === 1
                                ? 'text-amber-500'
                                : rank === 2
                                ? 'text-slate-400'
                                : 'text-amber-700 dark:text-amber-600'
                            }`}
                          >
                            <Trophy className="w-4 h-4" />
                            {rank}
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-400">{rank}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <PlayerAvatar
                            avatarType={p.avatarType}
                            avatarValue={p.avatarValue}
                            username={p.username}
                            size="sm"
                          />
                          <span className="font-display font-semibold text-slate-900 dark:text-white">
                            {p.username}
                            {isMe && (
                              <span className="ml-2 text-xs text-emerald-600 dark:text-emerald-400">
                                ({t.onlinePlayers.youBadge})
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
                        {p.elo}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                        {p.wins}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                        {p.gamesPlayed}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
