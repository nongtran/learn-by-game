'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  HelpCircle,
  Star,
  Sparkles,
  RotateCcw,
  ArrowRight,
  BookOpen,
  Trophy,
} from 'lucide-react';
import { Level } from '@/types/curriculum';
import { RichText } from '@/components/RichText';
import { CanvasSimEngine } from '@/components/engines/CanvasSimEngine';
import { AlgoStepperEngine } from '@/components/engines/AlgoStepperEngine';
import { CodeLabEngine } from '@/components/engines/CodeLabEngine';
import { OpsSimEngine } from '@/components/engines/OpsSimEngine';

interface GameShellProps {
  level: Level;
  nextLevel?: Level;
  onCompleteGame: (stars: 1 | 2 | 3) => void;
  onSwitchToLesson: () => void;
}

export function GameShell({
  level,
  nextLevel,
  onCompleteGame,
  onSwitchToLesson,
}: GameShellProps) {
  const [hintsShown, setHintsShown] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [completedStars, setCompletedStars] = useState<0 | 1 | 2 | 3>(0);
  const [runKey, setRunKey] = useState(0);

  const handleSuccess = () => {
    let stars: 1 | 2 | 3 = 3;
    if (mistakes >= 2 || hintsShown >= 2) {
      stars = 1;
    } else if (mistakes === 1 || hintsShown === 1) {
      stars = 2;
    }
    setCompletedStars(stars);
    onCompleteGame(stars);
  };

  const handleMistake = () => {
    setMistakes((m) => m + 1);
  };

  const handleReplay = () => {
    setCompletedStars(0);
    setMistakes(0);
    setHintsShown(0);
    setRunKey((k) => k + 1);
  };

  return (
    <div className="space-y-5">
      {/* Top Game Toolbar */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-md bg-violet-500/15 px-2.5 py-1 font-semibold uppercase tracking-wide text-violet-300">
            Engine: {level.game.engine}
          </span>
          <span className="text-slate-400">
            Reward: <strong className="text-cyan-300">+{level.xpReward} XP</strong>
          </span>
          {mistakes > 0 && (
            <span className="text-amber-300">Mistakes: {mistakes}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSwitchToLesson}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surface-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-200"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Review Lesson
          </button>
          <button
            type="button"
            disabled={hintsShown >= level.hints.length}
            onClick={() => setHintsShown((h) => Math.min(level.hints.length, h + 1))}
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
            <div key={hint} className="flex items-start gap-2 text-xs text-slate-800 dark:text-amber-100 sm:text-sm">
              <span className="mt-0.5 rounded bg-amber-200 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                H{i + 1}
              </span>
              <RichText text={hint} className="flex-1" />
            </div>
          ))}
        </div>
      )}

      {/* Active Game Engine Stage */}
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

      {/* Victory & "Aha!" Concept Recap Card */}
      {completedStars > 0 && (
        <div className="glass-card border-emerald-400/60 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-6 shadow-2xl shadow-emerald-500/10 dark:border-emerald-500/40 dark:from-emerald-950/60 dark:via-surface-900 dark:to-cyan-950/40">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Level Cleared!</h3>
                <p className="text-xs text-emerald-300">
                  +{Math.round((level.xpReward * completedStars) / 3)} XP earned
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`h-7 w-7 ${
                    s <= completedStars
                      ? 'fill-amber-400 text-amber-400 drop-shadow'
                      : 'text-slate-700'
                  }`}
                />
              ))}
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
            <button
              type="button"
              onClick={handleReplay}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-surface-800 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay for 3★
            </button>

            {nextLevel ? (
              <Link
                href={`/play/${nextLevel.id}/`}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110"
              >
                Next: {nextLevel.title}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href={`/track/${level.trackId}/`}
                className="flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
              >
                Back to Track Map
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
