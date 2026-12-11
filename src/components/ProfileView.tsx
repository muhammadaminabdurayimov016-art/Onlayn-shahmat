import React, { useEffect, useState } from 'react';
import { History, Loader2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { MatchRecord, PlayerProfile } from '../types/chess';
import { PlayerAvatar } from './PlayerAvatar';

interface ProfileViewProps {
  profile: PlayerProfile;
  onProfileRefresh: (player: PlayerProfile) => void;
  onBack: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onProfileRefresh,
  onBack,
}) => {
  const t = TRANSLATIONS[profile.language];
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/profile/${encodeURIComponent(profile.id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { player?: PlayerProfile; matches?: MatchRecord[] } | null) => {
        if (!active || !data) return;
        if (data.player) onProfileRefresh(data.player);
        if (Array.isArray(data.matches)) setMatches(data.matches);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profile.id]);

  const winRate =
    profile.gamesPlayed > 0
      ? Math.round((profile.wins / profile.gamesPlayed) * 100)
      : 0;

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {t.profile.title}
        </h1>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
        >
          {t.chess.backToMenu}
        </button>
      </div>

      {/* Player Header & KPI Strip */}
      <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PlayerAvatar
              avatarType={profile.avatarType}
              avatarValue={profile.avatarValue}
              username={profile.username}
              size="xl"
            />
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {profile.username}
              </h2>
              <div className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-mono-num">
                {t.profile.elo}:{' '}
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {profile.elo}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-slate-200 dark:border-white/10">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.profile.totalGames}</div>
            <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-white mt-1">
              {profile.gamesPlayed}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.profile.wins}</div>
            <div className="font-mono-num text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {profile.wins}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.profile.losses}</div>
            <div className="font-mono-num text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
              {profile.losses}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.profile.draws}</div>
            <div className="font-mono-num text-xl font-bold text-slate-700 dark:text-slate-300 mt-1">
              {profile.draws}
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B121E]/70">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.profile.winRate}</div>
            <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-white mt-1">
              {winRate}%
            </div>
          </div>
        </div>
      </div>

      {/* Match History */}
      <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-white/10 flex items-center gap-2.5">
          <History className="w-5 h-5 text-emerald-500" />
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {t.profile.recentMatches}
          </h3>
        </div>

        {loading ? (
          <div className="p-10 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
          </div>
        ) : matches.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.profile.noMatches}
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {matches.map((m) => {
              const resultColor =
                m.result === 'win'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : m.result === 'loss'
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400';
              const deltaText =
                m.eloDelta > 0 ? `+${m.eloDelta}` : m.eloDelta < 0 ? `${m.eloDelta}` : '0';

              return (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-3.5 hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar
                      avatarType={m.opponentAvatarType}
                      avatarValue={m.opponentAvatarValue}
                      username={m.opponentName}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="font-display font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {t.profile.vs} {m.opponentName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                        {t.profile.modes[m.mode]} · {m.movesCount} {t.profile.moves} ·{' '}
                        {new Date(m.playedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className={`text-sm font-bold ${resultColor}`}>
                      {t.profile.results[m.result]}
                    </span>
                    <span className="text-xs font-mono-num font-semibold text-slate-600 dark:text-slate-300 w-12 text-right">
                      {deltaText}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
