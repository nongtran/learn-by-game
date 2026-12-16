'use client';

import React from 'react';
import Link from 'next/link';
import {
  Coffee,
  Cpu,
  Network,
  Code2,
  Cloud,
  Terminal,
  Database,
  Languages,
  Briefcase,
  MessageSquareCode,
  Bot,
  Layout,
  Shapes,
  BookOpen,
  Gamepad2,
  Star,
  ArrowRight,
  Sparkles,
  PlayCircle,
  Swords,
  Compass,
  Crown,
} from 'lucide-react';
import { TRACKS } from '@/data/tracks';
import { CAREER_JOURNEYS, getJourneyAllLevelIds } from '@/data/journeys';
import { ALL_LEVELS, getLevelById, getLevelsByTrack } from '@/data/curriculum';
import { getHeroClass } from '@/data/rpg';
import { useProgress } from '@/context/ProgressContext';
import { TRACK_ACCENTS, getPlayerRank } from '@/lib/theme';
import { DailyQuestsWidget } from '@/components/DailyQuestsWidget';

function TrackIcon({ icon, className }: { icon: string; className?: string }) {
  switch (icon) {
    case 'coffee':
      return <Coffee className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'network':
      return <Network className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'languages':
      return <Languages className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'message-square-code':
      return <MessageSquareCode className={className} />;
    case 'bot':
      return <Bot className={className} />;
    case 'layout':
      return <Layout className={className} />;
    case 'shapes':
      return <Shapes className={className} />;
    default:
      return <Gamepad2 className={className} />;
  }
}

export default function HomePage() {
  const { progress, getLevelProgress } = useProgress();
  const rank = getPlayerRank(progress.xp);
  const hero = getHeroClass(progress.heroClass);

  const totalLevels = ALL_LEVELS.length;
  const totalLessonsRead = ALL_LEVELS.filter((l) => getLevelProgress(l.id).lessonCompleted).length;
  const totalStars = ALL_LEVELS.reduce((acc, l) => acc + getLevelProgress(l.id).gameStars, 0);
  const maxStars = totalLevels * 3;
  const lastLevel = progress.lastVisitedLevelId
    ? getLevelById(progress.lastVisitedLevelId)
    : ALL_LEVELS[0];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="glass-card relative overflow-hidden p-6 sm:p-8">
        <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-3 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              5 Career Journeys · 11 Learning Tracks · Chapter Boss Battles
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Master Engineering by{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
                Questing &amp; Playing
              </span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Travel along winding RPG learning paths, unlock Milestone Chests, defeat Chapter
              Bosses for Mastery Crowns, and switch seamlessly between{' '}
              <strong className="text-cyan-300">Lesson Mode</strong> and{' '}
              <strong className="text-emerald-300">Arcade Game Mode</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {lastLevel && (
                <Link
                  href={`/play/${lastLevel.id}/?mode=game`}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
                >
                  <PlayCircle className="h-4 w-4" />
                  {progress.lastVisitedLevelId ? `Resume: ${lastLevel.title}` : 'Start First Quest'}
                </Link>
              )}
              <Link
                href="/journeys/"
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                <Compass className="h-4 w-4" />
                Career Journeys
              </Link>
              <Link
                href="/review/"
                className="inline-flex items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2.5 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/25"
              >
                <Swords className="h-4 w-4" />
                Daily Boss
              </Link>
            </div>
          </div>

          {/* Player Mastery + Daily Quests Column */}
          <div className="space-y-4 lg:col-span-5">
            <div className="glass-panel p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {hero.name} · {hero.title}
                  </div>
                  <div className="text-lg font-bold text-white">{rank.title}</div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-center">
                    <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                      <Crown className="h-3.5 w-3.5" /> {progress.defeatedBosses.length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-cyan-500/15 px-3 py-1 text-center">
                    <div className="text-xs font-bold text-cyan-300">Lv.{rank.level}</div>
                  </div>
                </div>
              </div>

              <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                <span>{progress.xp} XP</span>
                <span>Next: {rank.nextXp} XP</span>
              </div>
              <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-surface-950">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all"
                  style={{ width: `${rank.pct}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-surface-950/70 p-2.5">
                  <div className="flex items-center gap-1 text-slate-400">
                    <BookOpen className="h-3.5 w-3.5 text-cyan-400" /> Lessons
                  </div>
                  <div className="mt-0.5 text-base font-bold text-white">
                    {totalLessonsRead} / {totalLevels}
                  </div>
                </div>
                <div className="rounded-lg bg-surface-950/70 p-2.5">
                  <div className="flex items-center gap-1 text-slate-400">
                    <Star className="h-3.5 w-3.5 text-amber-400" /> Game Stars
                  </div>
                  <div className="mt-0.5 text-base font-bold text-white">
                    {totalStars} / {maxStars}
                  </div>
                </div>
              </div>
            </div>

            <DailyQuestsWidget />
          </div>
        </div>
      </section>

      {/* Featured Career Learning Journeys */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-300">
              <Compass className="h-3.5 w-3.5" />
              New · Cross-Track RPG Paths
            </div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">Career Learning Journeys</h2>
            <p className="text-xs text-slate-400 sm:text-sm">
              Pick a role-focused quest map combining curated levels, Milestone Chests, and Chapter
              Boss Battles.
            </p>
          </div>
          <Link
            href="/journeys/"
            className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 transition hover:text-cyan-200"
          >
            View All 5 Journeys <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {CAREER_JOURNEYS.slice(0, 3).map((journey) => {
            const accent = TRACK_ACCENTS[journey.accent];
            const levelIds = getJourneyAllLevelIds(journey);
            const cleared = levelIds.filter((id) => getLevelProgress(id).gameStars > 0).length;
            const crowns = journey.chapters.filter((ch) =>
              progress.defeatedBosses.includes(ch.bossId)
            ).length;
            const pct = Math.round((cleared / Math.max(1, levelIds.length)) * 100);

            return (
              <Link
                key={journey.id}
                href={`/journey/${journey.id}/`}
                className={`group glass-card flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:shadow-xl ${accent.border} ${accent.glow}`}
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${accent.badge}`}>
                      {journey.roleTag}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                      <Crown className="h-3.5 w-3.5" /> {crowns}/{journey.chapters.length} Bosses
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-white group-hover:text-cyan-200 sm:text-lg">
                    {journey.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{journey.tagline}</p>
                </div>

                <div className="mt-4 border-t border-slate-800/80 pt-3">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      {cleared}/{levelIds.length} Quests Cleared
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-cyan-300">
                      Open Path <ArrowRight className="h-3.5 w-3.5" />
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
      </section>

      {/* 11 Learning Tracks Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">Choose Your Learning Track</h2>
            <p className="text-xs text-slate-400 sm:text-sm">
              Every track features a Winding Journey Map, Milestone Chests, and Tier Boss Battles
              from Basic to Advanced.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {TRACKS.map((track) => {
            const accent = TRACK_ACCENTS[track.accent];
            const levels = getLevelsByTrack(track.id);
            const lessonsDone = levels.filter((l) => getLevelProgress(l.id).lessonCompleted).length;
            const stars = levels.reduce((sum, l) => sum + getLevelProgress(l.id).gameStars, 0);
            const maxTrackStars = levels.length * 3;
            const pct = Math.round(((lessonsDone + stars) / (levels.length + maxTrackStars)) * 100);

            return (
              <Link
                key={track.id}
                href={`/track/${track.id}/`}
                className={`group glass-card flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:shadow-xl ${accent.border} ${accent.glow}`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${accent.bg} ${accent.border} ${accent.text}`}
                    >
                      <TrackIcon icon={track.icon} className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${accent.badge}`}
                    >
                      {levels.length} Levels
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-cyan-200">
                    {track.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {track.description}
                  </p>

                  {/* Skill Pills */}
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {track.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-surface-950/80 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Track Progress Footer */}
                <div className="mt-5 border-t border-slate-800/80 pt-3.5">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3 w-3 text-cyan-400" />
                        {lessonsDone}/{levels.length}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 text-amber-400" />
                        {stars}/{maxTrackStars}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-200 group-hover:text-cyan-300">
                      Open Map <ArrowRight className="h-3.5 w-3.5" />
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
      </section>
    </div>
  );
}
