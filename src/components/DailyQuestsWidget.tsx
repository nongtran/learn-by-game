'use client';

import React from 'react';
import { ScrollText, CheckCircle2, Sparkles } from 'lucide-react';
import { useProgress } from '@/context/ProgressContext';
import { DAILY_QUESTS } from '@/data/rpg';
import { playSfx } from '@/lib/sfx';

export function DailyQuestsWidget() {
  const { progress, claimDailyQuest } = useProgress();
  const dq = progress.dailyQuests;

  return (
    <div className="glass-panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
          <ScrollText className="h-3.5 w-3.5" />
          Daily Quests
        </div>
        <span className="text-[11px] text-slate-400">
          {dq.claimedIds.length}/{DAILY_QUESTS.length} Claimed
        </span>
      </div>

      <div className="space-y-2.5">
        {DAILY_QUESTS.map((quest) => {
          const currentVal = dq[quest.metricKey] || 0;
          const pct = Math.min(100, Math.round((currentVal / quest.target) * 100));
          const completed = currentVal >= quest.target;
          const claimed = dq.claimedIds.includes(quest.id);

          return (
            <div
              key={quest.id}
              className="rounded-xl border border-slate-700/70 bg-surface-950/60 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white">{quest.title}</div>
                  <div className="text-[11px] text-slate-400">{quest.description}</div>
                </div>
                {claimed ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Done
                  </span>
                ) : completed ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (claimDailyQuest(quest.id, quest.rewardXp)) {
                        playSfx('chest', progress.sfxEnabled);
                      }
                    }}
                    className="animate-dq-pop inline-flex shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 shadow transition hover:brightness-110"
                  >
                    <Sparkles className="h-3 w-3" /> +{quest.rewardXp} XP
                  </button>
                ) : (
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-cyan-300">
                    {currentVal}/{quest.target}
                  </span>
                )}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-900">
                <div
                  className={`h-full rounded-full transition-all ${
                    claimed || completed
                      ? 'bg-gradient-to-r from-emerald-400 to-amber-400'
                      : 'bg-gradient-to-r from-cyan-500 to-violet-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
