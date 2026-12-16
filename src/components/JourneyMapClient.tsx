'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Crown, Sparkles, Clock, Star, Compass } from 'lucide-react';
import { CareerJourney, Level } from '@/types/curriculum';
import { useProgress } from '@/context/ProgressContext';
import { TRACK_ACCENTS } from '@/lib/theme';
import { getRelicById } from '@/data/rpg';
import { PathChapterData, WindingPathMap } from '@/components/WindingPathMap';

export function JourneyMapClient({
  journey,
  resolvedChapters,
}: {
  journey: CareerJourney;
  resolvedChapters: {
    chapterId: string;
    levels: Level[];
  }[];
}) {
  const { progress, getLevelProgress } = useProgress();
  const accent = TRACK_ACCENTS[journey.accent];
  const finalRelic = getRelicById(journey.completionRelicId);

  const chapters: PathChapterData[] = useMemo(() => {
    return journey.chapters.map((ch) => {
      const found = resolvedChapters.find((rc) => rc.chapterId === ch.id);
      return {
        id: ch.id,
        title: ch.title,
        subtitle: ch.subtitle,
        levels: found?.levels || [],
        chestId: ch.chestId,
        chestRewardXp: ch.chestRewardXp,
        chestRelicId: ch.chestRelicId,
        bossId: ch.bossId,
        bossName: ch.bossName,
        bossTitle: ch.bossTitle,
        bossTaunt: ch.bossTaunt,
        bossRewardXp: ch.bossRewardXp,
        bossRelicId: ch.bossRelicId,
      };
    });
  }, [journey.chapters, resolvedChapters]);

  const allLevels = chapters.flatMap((c) => c.levels);
  const earnedStars = allLevels.reduce((sum, l) => sum + getLevelProgress(l.id).gameStars, 0);
  const maxStars = allLevels.length * 3;
  const crownsEarned = journey.chapters.filter((ch) =>
    progress.defeatedBosses.includes(ch.bossId)
  ).length;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          href="/journeys/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-cyan-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Career Learning Journeys
        </Link>

        <div className={`glass-card border p-6 sm:p-7 ${accent.border}`}>
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="max-w-2xl">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-xs font-bold ${accent.badge}`}>
                  <Compass className="h-3.5 w-3.5" />
                  {journey.roleTag}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-surface-950 px-2.5 py-0.5 text-xs text-slate-300">
                  <Clock className="h-3 w-3" /> ~{journey.estimatedHours}h Journey
                </span>
              </div>
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{journey.title}</h1>
              <p className="mt-1.5 text-sm text-slate-300">{journey.description}</p>
            </div>

            <div className="glass-panel flex flex-col gap-2.5 p-4 text-xs sm:min-w-[230px]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Journey Stars
                </span>
                <span className="font-bold text-white">
                  {earnedStars} / {maxStars}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Crown className="h-3.5 w-3.5 text-amber-400" /> Boss Crowns
                </span>
                <span className="font-bold text-amber-300">
                  {crownsEarned} / {journey.chapters.length}
                </span>
              </div>
              {finalRelic && (
                <div className="mt-1 flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>Final Relic: {finalRelic.name}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <WindingPathMap chapters={chapters} accentKey={journey.accent} journeyId={journey.id} />
    </div>
  );
}
