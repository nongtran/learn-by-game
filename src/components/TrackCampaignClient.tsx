'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Gamepad2,
  Star,
  Lock,
  CheckCircle2,
  Clock,
  Zap,
  Map,
  LayoutGrid,
} from 'lucide-react';
import { Level, Tier, TrackMeta } from '@/types/curriculum';
import { useProgress } from '@/context/ProgressContext';
import { TIER_STYLES, TRACK_ACCENTS } from '@/lib/theme';
import { TIER_BOSS_PROFILES } from '@/data/rpg';
import { PathChapterData, WindingPathMap } from '@/components/WindingPathMap';

const TIERS: { id: Tier; title: string; subtitle: string }[] = [
  { id: 'basic', title: 'Tier 1 · Basic Foundations', subtitle: 'Build clear, visual mental models from scratch' },
  { id: 'intermediate', title: 'Tier 2 · Intermediate Mastery', subtitle: 'Real-world trade-offs, performance & patterns' },
  { id: 'advanced', title: 'Tier 3 · Advanced Production & Scale', subtitle: 'High-concurrency, distributed systems & SRE triage' },
];

export function TrackCampaignClient({
  track,
  levels,
}: {
  track: TrackMeta;
  levels: Level[];
}) {
  const { progress, getLevelProgress } = useProgress();
  const [viewMode, setViewMode] = useState<'map' | 'grid'>('map');
  const accent = TRACK_ACCENTS[track.accent];

  const isUnlocked = (levelIndex: number): boolean => {
    if (progress.freeExplore || levelIndex === 0) return true;
    const prevLevel = levels[levelIndex - 1];
    const prevProg = getLevelProgress(prevLevel.id);
    return prevProg.lessonCompleted || prevProg.gameStars > 0;
  };

  const chapters: PathChapterData[] = useMemo(() => {
    return TIERS.map((tier) => {
      const tierLevels = levels.filter((l) => l.tier === tier.id);
      const bossProfile = TIER_BOSS_PROFILES[tier.id];
      return {
        id: `${track.id}-${tier.id}`,
        title: tier.title,
        subtitle: tier.subtitle,
        levels: tierLevels,
        chestId: `chest-${track.id}-${tier.id}`,
        chestRewardXp: tier.id === 'basic' ? 75 : tier.id === 'intermediate' ? 95 : 120,
        chestRelicId: tier.id === 'basic' ? 'relic-chest-raider' : undefined,
        bossId: `boss-${track.id}-${tier.id}`,
        bossName: bossProfile.name,
        bossTitle: `${track.shortTitle} · ${bossProfile.title}`,
        bossTaunt: bossProfile.taunt,
        bossRewardXp: bossProfile.rewardXp,
        bossRelicId: tier.id === 'basic' ? 'relic-boss-slayer' : undefined,
      };
    }).filter((c) => c.levels.length > 0);
  }, [levels, track.id, track.shortTitle]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-cyan-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All 11 Learning Tracks
        </Link>

        <div className={`glass-card border p-6 sm:p-7 ${accent.border}`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span
                className={`mb-2 inline-block rounded-full border px-3 py-0.5 text-xs font-semibold ${accent.badge}`}
              >
                {track.shortTitle} Campaign Map
              </span>
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{track.title}</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-300">{track.description}</p>
            </div>

            <div className="flex flex-col items-end gap-3">
              {/* View Switcher */}
              <div className="flex items-center gap-1 rounded-xl border border-slate-700/80 bg-surface-950/80 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    viewMode === 'map'
                      ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Map className="h-3.5 w-3.5" />
                  Journey Map
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    viewMode === 'grid'
                      ? 'bg-cyan-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Compact Grid
                </button>
              </div>

              <div className="flex flex-wrap justify-end gap-1.5">
                {track.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-lg border border-slate-700 bg-surface-950/80 px-2.5 py-1 text-xs font-medium text-slate-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Journey Map View vs Compact Grid View */}
      {viewMode === 'map' ? (
        <WindingPathMap chapters={chapters} accentKey={track.accent} />
      ) : (
        TIERS.map((tier) => {
          const tierLevels = levels.filter((l) => l.tier === tier.id);
          if (tierLevels.length === 0) return null;
          const tierStyle = TIER_STYLES[tier.id];

          return (
            <section key={tier.id} className="space-y-4">
              <div className="flex items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${tierStyle.dot}`} />
                <div>
                  <h2 className="text-lg font-bold text-white">{tier.title}</h2>
                  <p className="text-xs text-slate-400">{tier.subtitle}</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {tierLevels.map((level) => {
                  const globalIndex = levels.findIndex((x) => x.id === level.id);
                  const unlocked = isUnlocked(globalIndex);
                  const lp = getLevelProgress(level.id);

                  return (
                    <div
                      key={level.id}
                      className={`glass-card flex flex-col justify-between p-5 transition ${
                        unlocked
                          ? 'border-slate-700/80 hover:border-cyan-500/50'
                          : 'border-slate-800/60 opacity-60'
                      }`}
                    >
                      <div>
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="rounded-md bg-surface-950 px-2 py-0.5 font-mono text-xs font-bold text-slate-300">
                            Step {level.order}
                          </span>
                          <div className="flex items-center gap-2">
                            {lp.bestRank && (
                              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                                {lp.bestRank}
                              </span>
                            )}
                            {lp.lessonCompleted && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                                <CheckCircle2 className="h-3 w-3" /> Lesson
                              </span>
                            )}
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`h-3.5 w-3.5 ${
                                    s <= lp.gameStars
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-700'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        <h3 className="text-base font-bold text-white">{level.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {level.subtitle}
                        </p>

                        <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {level.estimatedMinutes}m
                          </span>
                          <span className="inline-flex items-center gap-1 text-cyan-300">
                            <Zap className="h-3 w-3" /> +{level.xpReward} XP
                          </span>
                        </div>
                      </div>

                      {/* Dual-Mode Launch Buttons */}
                      <div className="mt-5 border-t border-slate-800/80 pt-3.5">
                        {unlocked ? (
                          <div className="grid grid-cols-2 gap-2">
                            <Link
                              href={`/play/${level.id}/?mode=lesson`}
                              className="flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              Lesson Mode
                            </Link>
                            <Link
                              href={`/play/${level.id}/?mode=game`}
                              className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
                            >
                              <Gamepad2 className="h-3.5 w-3.5" />
                              Game Mode
                            </Link>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-surface-950/70 py-2 text-xs text-slate-500">
                            <Lock className="h-3.5 w-3.5" />
                            Complete Step {level.order - 1} (or toggle Free Explore)
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
