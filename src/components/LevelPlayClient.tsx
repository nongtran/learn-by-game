'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Gamepad2, Star, CheckCircle2, Compass } from 'lucide-react';
import { LearningMode, Level, TrackMeta } from '@/types/curriculum';
import { useProgress } from '@/context/ProgressContext';
import { TIER_STYLES } from '@/lib/theme';
import { getJourneyById, getNextLevelInJourney } from '@/data/journeys';
import { getLevelById } from '@/data/curriculum';
import { LessonPlayer } from '@/components/LessonPlayer';
import { GameShell } from '@/components/GameShell';

export function LevelPlayClient({
  level,
  track,
  nextLevel,
}: {
  level: Level;
  track: TrackMeta;
  nextLevel?: Level;
}) {
  const { getLevelProgress, completeLesson, completeGame, setLastVisitedLevel } = useProgress();
  const lp = getLevelProgress(level.id);
  const [mode, setMode] = useState<LearningMode>('lesson');
  const [journeyId, setJourneyId] = useState<string | null>(null);
  const tierStyle = TIER_STYLES[level.tier];

  useEffect(() => {
    setLastVisitedLevel(level.id);
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('mode');
    if (requested === 'game' || requested === 'lesson') {
      setMode(requested);
    }
    const jId = params.get('journey');
    setJourneyId(jId);
  }, [level.id, setLastVisitedLevel]);

  const activeJourney = journeyId ? getJourneyById(journeyId) : undefined;
  const resolvedNextLevel = activeJourney
    ? (() => {
        const nextId = getNextLevelInJourney(activeJourney, level.id);
        return nextId ? getLevelById(nextId) : undefined;
      })()
    : nextLevel;

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            {activeJourney ? (
              <Link
                href={`/journey/${activeJourney.id}/`}
                className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-300 transition hover:bg-violet-500/20"
              >
                <Compass className="h-3.5 w-3.5" />
                Back to {activeJourney.shortTitle} Journey
              </Link>
            ) : null}
            <Link
              href={`/track/${track.id}/`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-cyan-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {track.title}
            </Link>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tierStyle.badge}`}>
              {tierStyle.label} · Step {level.order}
            </span>
            {lp.bestRank && (
              <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-black text-amber-300">
                Best: {lp.bestRank}
              </span>
            )}
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">{level.title}</h1>
          </div>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">{level.subtitle}</p>
        </div>

        {/* Prominent Dual-Mode Toggle */}
        <div className="flex items-center gap-1 rounded-2xl border border-slate-700/80 bg-surface-900 p-1.5">
          <button
            type="button"
            onClick={() => setMode('lesson')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              mode === 'lesson'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Lesson Mode
            {lp.lessonCompleted && (
              <CheckCircle2
                className={`h-3.5 w-3.5 ${mode === 'lesson' ? 'text-slate-950' : 'text-emerald-400'}`}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMode('game')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              mode === 'game'
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            Game Mode
            {lp.gameStars > 0 && (
              <span className="inline-flex items-center gap-0.5">
                <Star
                  className={`h-3.5 w-3.5 ${
                    mode === 'game' ? 'fill-slate-950 text-slate-950' : 'fill-amber-400 text-amber-400'
                  }`}
                />
                {lp.gameStars}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Active Mode Content */}
      {mode === 'lesson' ? (
        <LessonPlayer
          level={level}
          lessonCompleted={lp.lessonCompleted}
          onCompleteLesson={() => completeLesson(level.id)}
          onSwitchToGame={() => setMode('game')}
        />
      ) : (
        <GameShell
          level={level}
          nextLevel={resolvedNextLevel}
          journeyId={activeJourney?.id ?? null}
          journeyTitle={activeJourney?.shortTitle ?? null}
          onCompleteGame={(stars, meta) => completeGame(level.id, stars, level.xpReward, meta)}
          onSwitchToLesson={() => setMode('lesson')}
        />
      )}
    </div>
  );
}
