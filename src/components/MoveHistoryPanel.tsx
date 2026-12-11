import React, { useEffect, useRef } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, MoveEntry } from '../types/chess';
import { groupMovePairs } from '../utils/chessHelpers';

interface MoveHistoryPanelProps {
  moves: MoveEntry[];
  language: Language;
}

export const MoveHistoryPanel: React.FC<MoveHistoryPanelProps> = ({ moves, language }) => {
  const t = TRANSLATIONS[language];
  const scrollRef = useRef<HTMLDivElement>(null);
  const pairs = groupMovePairs(moves);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [moves.length]);

  return (
    <div className="bg-white dark:bg-[#131D2E] border border-slate-200 dark:border-white/10 rounded-xl flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
        <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
          {t.chess.moveHistory}
        </span>
        <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
          {moves.length}
        </span>
      </div>

      <div
        ref={scrollRef}
        className="min-h-[200px] max-h-80 overflow-y-auto p-2 text-sm font-mono-num"
      >
        {pairs.length === 0 ? (
          <div className="h-[180px] flex items-center justify-center text-center px-4 text-xs text-slate-500 dark:text-slate-400 font-sans">
            {t.chess.noMovesYet}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {pairs.map((pair, idx) => {
              const isLastPair = idx === pairs.length - 1;
              const isLastWhite = isLastPair && !pair.black;
              const isLastBlack = isLastPair && Boolean(pair.black);
              return (
                <div
                  key={pair.moveNumber}
                  className="grid grid-cols-12 items-center py-1.5 px-2 rounded hover:bg-slate-50 dark:hover:bg-white/5"
                >
                  <span className="col-span-2 text-xs text-slate-400 dark:text-slate-500">
                    {pair.moveNumber}.
                  </span>
                  <span
                    className={`col-span-5 px-2 py-0.5 rounded font-semibold ${
                      isLastWhite
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {pair.white?.san}
                  </span>
                  <span
                    className={`col-span-5 px-2 py-0.5 rounded font-semibold ${
                      isLastBlack
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {pair.black?.san || ''}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
