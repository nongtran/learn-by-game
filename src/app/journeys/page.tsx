'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Crown,
  Sparkles,
  Star,
  Clock,
  Swords,
} from 'lucide-react';
import { CAREER_JOURNEYS, getJourneyAllLevelIds } from '@/data/journeys';
import { getRelicById } from '@/data/rpg';
import { useProgress } from '@/context/ProgressContext';
import { TRACK_ACCENTS } from '@/lib/theme';

export default function JourneysHubPage() {
  const { progress, getLevelProgress } = useProgress();

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-cyan-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>

        <div className="glass-card border-violet-500/30 p-6 sm:p-8">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-300">
            <Compass className="h-3.5 w-3.5" />
            Curated Cross-Track Learning Paths
          </div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Career Learning Journeys
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Follow a guided RPG quest map across multiple tracks—unlock Milestone Chests, defeat
            Chapter Bosses to earn Mastery Crowns, and collect Legendary Relics.
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {CAREER_JOURNEYS.map((journey) => {
          const accent = TRACK_ACCENTS[journey.accent];
          const levelIds = getJourneyAllLevelIds(journey);
          const clearedCount = levelIds.filter((id) => getLevelProgress(id).gameStars > 0).length;
          const totalStars = levelIds.reduce((sum, id) => sum + getLevelProgress(id).gameStars, 0);
          const maxStars = levelIds.length * 3;
          const crowns = journey.chapters.filter((ch) =>
            progress.defeatedBosses.includes(ch.bossId)
          ).length;
          const pct = Math.round((clearedCount / Math.max(1, levelIds.length)) * 100);
          const finalRelic = getRelicById(journey.completionRelicId);

          return (
            <Link
              key={journey.id}
              href={`/journey/${journey.id}/`}
              className={`group glass-card flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:shadow-xl ${accent.border} ${accent.glow}`}
            >
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${accent.badge}`}>
                    {journey.roleTag}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" /> ~{journey.estimatedHours}h · {levelIds.length} Quests
                  </span>
                </div>

                <h2 className="text-xl font-extrabold text-white group-hover:text-cyan-200">
                  {journey.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {journey.description}
                </p>

                {/* Chapter Pills */}
                <div className="mt-4 space-y-1.5">
                  {journey.chapters.map((ch) => {
                    const defeated = progress.defeatedBosses.includes(ch.bossId);
                    return (
                      <div
                        key={ch.id}
                        className="flex items-center justify-between rounded-lg bg-surface-950/70 px-3 py-1.5 text-xs"
                      >
                        <span className="truncate font-medium text-slate-300">{ch.title}</span>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-bold ${
                            defeated ? 'text-amber-300' : 'text-rose-300'
                          }`}
                        >
                          {defeated ? (
                            <>
                              <Crown className="h-3 w-3" /> Crowned
                            </>
                          ) : (
                            <>
                              <Swords className="h-3 w-3" /> {ch.bossName}
                            </>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-800/80 pt-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {totalStars}/{maxStars}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Crown className="h-3.5 w-3.5 text-amber-400" />
                      {crowns}/{journey.chapters.length}
                    </span>
                    {finalRelic && (
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        {finalRelic.name}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 font-bold text-cyan-300">
                    {clearedCount > 0 ? 'Continue Path' : 'Start Journey'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-950">
                  <div
                    className={`h-full rounded-full transition-all ${accent.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
