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
} from 'lucide-react';
import { TRACKS } from '@/data/tracks';
import { ALL_LEVELS, getLevelById, getLevelsByTrack } from '@/data/curriculum';
import { useProgress } from '@/context/ProgressContext';
import { TRACK_ACCENTS, getPlayerRank } from '@/lib/theme';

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
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              11 Learning Tracks · Basic → Intermediate → Advanced
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Master Engineering by{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
                Seeing &amp; Playing
              </span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Switch seamlessly between <strong className="text-cyan-300">Lesson Mode</strong>{' '}
              (visual mental models, analogies &amp; diagrams) and{' '}
              <strong className="text-emerald-300">Game Mode</strong> (architecture simulators,
              algorithm steppers, code labs &amp; SRE war rooms).
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {lastLevel && (
                <Link
                  href={`/play/${lastLevel.id}/`}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
                >
                  <PlayCircle className="h-4 w-4" />
                  {progress.lastVisitedLevelId ? `Resume: ${lastLevel.title}` : 'Start First Quest'}
                </Link>
              )}
              <Link
                href="/review/"
                className="inline-flex items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2.5 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/25"
              >
                <Swords className="h-4 w-4" />
                Daily Boss Review
              </Link>
            </div>
          </div>

          {/* Player Mastery Card */}
          <div className="glass-panel w-full shrink-0 p-5 lg:w-80">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Player Rank
                </div>
                <div className="text-lg font-bold text-white">{rank.title}</div>
              </div>
              <div className="rounded-xl bg-cyan-500/15 px-3 py-1.5 text-center">
                <div className="text-xs font-bold text-cyan-300">Lv.{rank.level}</div>
              </div>
            </div>

            <div className="mb-1 flex justify-between text-[11px] text-slate-400">
              <span>{progress.xp} XP</span>
              <span>Next: {rank.nextXp} XP</span>
            </div>
            <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-surface-950">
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
        </div>
      </section>

      {/* 7 Learning Tracks Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">Choose Your Learning Track</h2>
            <p className="text-xs text-slate-400 sm:text-sm">
              Every level has both Lesson Mode and Game Mode, structured step-by-step from Basic to Advanced.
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
