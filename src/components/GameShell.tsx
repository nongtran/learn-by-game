'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  HelpCircle,
  Star,
  Sparkles,
  RotateCcw,
  ArrowRight,
  BookOpen,
  Trophy,
  Heart,
  Timer,
  Flame,
  Volume2,
  VolumeX,
  ShieldAlert,
  Map,
} from 'lucide-react';
import { ArcadeRank, Level } from '@/types/curriculum';
import { useProgress, CompleteGameMeta } from '@/context/ProgressContext';
import { playSfx } from '@/lib/sfx';
import { RichText } from '@/components/RichText';
import { CanvasSimEngine } from '@/components/engines/CanvasSimEngine';
import { AlgoStepperEngine } from '@/components/engines/AlgoStepperEngine';
import { CodeLabEngine } from '@/components/engines/CodeLabEngine';
import { OpsSimEngine } from '@/components/engines/OpsSimEngine';

const MAX_HEARTS = 3;

const CONFETTI_PIECES = [
  { left: '8%', color: 'bg-cyan-400', delay: '0ms' },
  { left: '16%', color: 'bg-emerald-400', delay: '80ms' },
  { left: '24%', color: 'bg-amber-400', delay: '140ms' },
  { left: '34%', color: 'bg-violet-400', delay: '40ms' },
  { left: '46%', color: 'bg-rose-400', delay: '110ms' },
  { left: '56%', color: 'bg-cyan-300', delay: '60ms' },
  { left: '66%', color: 'bg-amber-300', delay: '150ms' },
  { left: '76%', color: 'bg-emerald-300', delay: '30ms' },
  { left: '84%', color: 'bg-fuchsia-400', delay: '120ms' },
  { left: '92%', color: 'bg-sky-400', delay: '70ms' },
];

const RANK_STYLES: Record<ArcadeRank, string> = {
  S: 'border-amber-400 bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/30',
  A: 'border-emerald-400 bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/25',
  B: 'border-cyan-400 bg-cyan-500/20 text-cyan-200',
  C: 'border-slate-500 bg-slate-700/40 text-slate-200',
};

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface GameShellProps {
  level: Level;
  nextLevel?: Level;
  journeyId?: string | null;
  journeyTitle?: string | null;
  onCompleteGame: (stars: 1 | 2 | 3, meta: CompleteGameMeta) => void;
  onSwitchToLesson: () => void;
}

export function GameShell({
  level,
  nextLevel,
  journeyId,
  journeyTitle,
  onCompleteGame,
  onSwitchToLesson,
}: GameShellProps) {
  const { progress, toggleSfx } = useProgress();
  const [hintsShown, setHintsShown] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [shakeTick, setShakeTick] = useState(0);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [completed, setCompleted] = useState<{
    stars: 1 | 2 | 3;
    rank: ArcadeRank;
    baseXp: number;
    speedBonus: number;
    flawlessBonus: number;
    timeSec: number;
  } | null>(null);
  const [runKey, setRunKey] = useState(0);

  // Par time scales with level estimate, clamped 60s–180s
  const parTimeSec = useMemo(
    () => Math.min(180, Math.max(60, level.estimatedMinutes * 15)),
    [level.estimatedMinutes]
  );

  const isFailed = hearts <= 0 && !completed;
  const comboMultiplier = mistakes === 0 && hintsShown === 0 ? '2.0x' : mistakes === 0 ? '1.5x' : '1.0x';

  useEffect(() => {
    if (!timerEnabled || completed || isFailed) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerEnabled, completed, isFailed]);

  const handleSuccess = () => {
    let stars: 1 | 2 | 3 = 3;
    if (mistakes >= 2 || hintsShown >= 2) {
      stars = 1;
    } else if (mistakes === 1 || hintsShown === 1) {
      stars = 2;
    }

    const beatPar = timerEnabled && elapsedSec <= parTimeSec;
    let rank: ArcadeRank = 'C';
    if (stars === 3 && beatPar) rank = 'S';
    else if (stars === 3) rank = 'A';
    else if (stars === 2) rank = 'B';

    const baseXp = Math.round((level.xpReward * stars) / 3);
    const speedBonus = beatPar && stars >= 2 ? 25 : 0;
    const flawlessBonus = mistakes === 0 && hintsShown === 0 ? 20 : 0;

    playSfx('victory', progress.sfxEnabled);
    setCompleted({
      stars,
      rank,
      baseXp,
      speedBonus,
      flawlessBonus,
      timeSec: elapsedSec,
    });
    onCompleteGame(stars, {
      timeSec: timerEnabled ? elapsedSec : undefined,
      rank,
      bonusXp: speedBonus + flawlessBonus,
    });
  };

  const handleMistake = () => {
    playSfx('wrong', progress.sfxEnabled);
    setMistakes((m) => m + 1);
    setHearts((h) => Math.max(0, h - 1));
    setShakeTick((t) => t + 1);
  };

  const handleReplay = () => {
    playSfx('click', progress.sfxEnabled);
    setCompleted(null);
    setMistakes(0);
    setHearts(MAX_HEARTS);
    setHintsShown(0);
    setElapsedSec(0);
    setRunKey((k) => k + 1);
  };

  const nextHref = nextLevel
    ? journeyId
      ? `/play/${nextLevel.id}/?mode=game&journey=${journeyId}`
      : `/play/${nextLevel.id}/?mode=game`
    : journeyId
      ? `/journey/${journeyId}/`
      : `/track/${level.trackId}/`;

  return (
    <div className="space-y-5">
      {/* Arcade Mission HUD */}
      <div
        key={`hud-${shakeTick}`}
        className={`glass-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${
          shakeTick > 0 && !completed ? 'animate-dq-shake border-rose-500/50' : ''
        }`}
      >
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Hearts */}
          <div
            className="flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1"
            title="Mission Integrity — lose all 3 hearts and the system crashes!"
          >
            {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
              const alive = idx < hearts;
              return (
                <Heart
                  key={idx}
                  className={`h-4 w-4 transition-all ${
                    alive
                      ? 'fill-rose-500 text-rose-400 drop-shadow'
                      : 'scale-90 text-slate-600 opacity-40'
                  }`}
                />
              );
            })}
          </div>

          {/* Combo / Multiplier Badge */}
          <div
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 font-bold ${
              mistakes === 0
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                : 'border-slate-700 bg-surface-900 text-slate-400'
            }`}
            title="Keep 0 mistakes & 0 hints for Flawless +20 XP bonus!"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>{mistakes === 0 ? `Flawless ${comboMultiplier}` : `Mistakes: ${mistakes}`}</span>
          </div>

          {/* Speedrun Timer */}
          <button
            type="button"
            onClick={() => setTimerEnabled((v) => !v)}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono font-semibold transition ${
              timerEnabled
                ? elapsedSec <= parTimeSec
                  ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300'
                  : 'border-amber-500/35 bg-amber-500/10 text-amber-300'
                : 'border-slate-700 bg-surface-900 text-slate-500'
            }`}
            title={`Toggle Speedrun Timer (Par: ${formatTime(parTimeSec)} for S-Rank & +25 XP)`}
          >
            <Timer className="h-3.5 w-3.5" />
            {timerEnabled ? (
              <span>
                {formatTime(elapsedSec)} <span className="opacity-65">/ {formatTime(parTimeSec)}</span>
              </span>
            ) : (
              <span>Timer OFF</span>
            )}
          </button>

          <span className="hidden rounded-md bg-violet-500/15 px-2.5 py-1 font-semibold uppercase tracking-wide text-violet-300 sm:inline">
            {level.game.engine}
          </span>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              toggleSfx();
              if (!progress.sfxEnabled) playSfx('click', true);
            }}
            className="rounded-lg border border-slate-700 bg-surface-900 p-1.5 text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
            title={progress.sfxEnabled ? 'Mute Game SFX' : 'Enable Game SFX'}
            aria-label={progress.sfxEnabled ? 'Mute Game SFX' : 'Enable Game SFX'}
          >
            {progress.sfxEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-slate-500" />
            )}
          </button>

          <button
            type="button"
            onClick={onSwitchToLesson}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surface-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-200"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Lesson</span>
          </button>

          <button
            type="button"
            disabled={hintsShown >= level.hints.length || Boolean(completed) || isFailed}
            onClick={() => {
              playSfx('click', progress.sfxEnabled);
              setHintsShown((h) => Math.min(level.hints.length, h + 1));
            }}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 transition hover:bg-amber-500/20 disabled:opacity-40"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Hint ({hintsShown}/{level.hints.length})
          </button>
        </div>
      </div>

      {/* Hints Drawer */}
      {hintsShown > 0 && (
        <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
          {level.hints.slice(0, hintsShown).map((hint, i) => (
            <div
              key={hint}
              className="flex items-start gap-2 text-xs text-slate-800 dark:text-amber-100 sm:text-sm"
            >
              <span className="mt-0.5 rounded bg-amber-200 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                H{i + 1}
              </span>
              <RichText text={hint} className="flex-1" />
            </div>
          ))}
        </div>
      )}

      {/* System Crash (Out of Hearts) State */}
      {isFailed ? (
        <div className="animate-dq-pop glass-card border-rose-500/50 bg-gradient-to-br from-rose-950/60 via-surface-900 to-surface-950 p-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-500/20 text-rose-400">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h3 className="text-xl font-extrabold text-white">System Crash — Out of Hearts!</h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-300">
            Production took too many hits. Regroup, review the core mental model if needed, and
            re-deploy with fresh hearts!
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110"
            >
              <RotateCcw className="h-4 w-4" />
              Retry Mission (3 ♥)
            </button>
            <button
              type="button"
              onClick={onSwitchToLesson}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-surface-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/60"
            >
              <BookOpen className="h-4 w-4" />
              Quick Lesson Refresh
            </button>
          </div>
        </div>
      ) : (
        /* Active Game Engine Stage */
        <div key={runKey}>
          {level.game.engine === 'canvas-sim' && (
            <CanvasSimEngine
              challenge={level.game}
              onSuccess={handleSuccess}
              onMistake={handleMistake}
            />
          )}
          {level.game.engine === 'algo-stepper' && (
            <AlgoStepperEngine
              challenge={level.game}
              onSuccess={handleSuccess}
              onMistake={handleMistake}
            />
          )}
          {level.game.engine === 'code-lab' && (
            <CodeLabEngine
              challenge={level.game}
              onSuccess={handleSuccess}
              onMistake={handleMistake}
            />
          )}
          {level.game.engine === 'ops-sim' && (
            <OpsSimEngine
              challenge={level.game}
              onSuccess={handleSuccess}
              onMistake={handleMistake}
            />
          )}
        </div>
      )}

      {/* Victory & "Aha!" Concept Recap Card */}
      {completed && (
        <div className="animate-dq-pop glass-card relative overflow-hidden border-emerald-400/60 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-6 shadow-2xl shadow-emerald-500/10 dark:border-emerald-500/40 dark:from-emerald-950/60 dark:via-surface-900 dark:to-cyan-950/40">
          {/* Pure-CSS Confetti Burst */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 overflow-hidden">
            {CONFETTI_PIECES.map((c, idx) => (
              <span
                key={idx}
                className={`animate-dq-confetti absolute top-0 h-2.5 w-2 rounded-sm ${c.color}`}
                style={{ left: c.left, animationDelay: c.delay }}
              />
            ))}
          </div>

          <div className="relative z-10">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
                  <Trophy className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">Mission Cleared!</h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-300">
                    <span>+{completed.baseXp} Base XP</span>
                    {completed.flawlessBonus > 0 && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-semibold text-amber-300">
                        +{completed.flawlessBonus} Flawless
                      </span>
                    )}
                    {completed.speedBonus > 0 && (
                      <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-semibold text-cyan-300">
                        +{completed.speedBonus} Speed ({formatTime(completed.timeSec)})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Arcade Rank Stamp */}
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 text-xl font-black ${
                    RANK_STYLES[completed.rank]
                  }`}
                  title={`Arcade Rank ${completed.rank}`}
                >
                  {completed.rank}
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`h-7 w-7 ${
                        s <= completed.stars
                          ? 'fill-amber-400 text-amber-400 drop-shadow'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mb-5 rounded-xl border border-cyan-500/30 bg-surface-950/70 p-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Sparkles className="h-4 w-4" />
                Aha! Concept Card — {level.ahaCard.headline}
              </div>
              <RichText text={level.ahaCard.mentalModel} className="mb-2 text-sm text-slate-200" />
              <div className="text-xs text-slate-400">
                <strong className="text-slate-200">When to use: </strong>
                <RichText text={level.ahaCard.whenToUse} className="inline" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-surface-800 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replay for S-Rank
                </button>
                <Link
                  href={journeyId ? `/journey/${journeyId}/` : `/track/${level.trackId}/`}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-surface-800 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/50"
                >
                  <Map className="h-3.5 w-3.5" />
                  {journeyTitle ? 'Journey Map' : 'Track Map'}
                </Link>
              </div>

              <Link
                href={nextHref}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110"
              >
                {nextLevel
                  ? `Next: ${nextLevel.title}`
                  : journeyTitle
                    ? `Finish ${journeyTitle} Map`
                    : 'Back to Track Map'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
