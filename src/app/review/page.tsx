'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Swords,
  Sparkles,
  RotateCw,
  Gamepad2,
  BookOpen,
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { ALL_LEVELS } from '@/data/curriculum';
import { TRACKS } from '@/data/tracks';
import { useProgress } from '@/context/ProgressContext';
import { TIER_STYLES } from '@/lib/theme';
import { playSfx } from '@/lib/sfx';
import { RichText } from '@/components/RichText';

export default function ReviewPage() {
  const { progress, getLevelProgress, recordReviewClear } = useProgress();
  const [filterTrack, setFilterTrack] = useState<string>('all');
  const [cardIdx, setCardIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const deck = useMemo(() => {
    const base =
      filterTrack === 'all'
        ? ALL_LEVELS
        : ALL_LEVELS.filter((l) => l.trackId === filterTrack);
    // Prioritize levels the user has already started/completed, followed by the rest
    return [...base].sort((a, b) => {
      const pa = getLevelProgress(a.id);
      const pb = getLevelProgress(b.id);
      const scoreA = (pa.lessonCompleted ? 1 : 0) + pa.gameStars;
      const scoreB = (pb.lessonCompleted ? 1 : 0) + pb.gameStars;
      return scoreB - scoreA;
    });
  }, [filterTrack, getLevelProgress]);

  const current = deck[cardIdx % Math.max(1, deck.length)];

  const handleNext = () => {
    playSfx('correct', progress.sfxEnabled);
    recordReviewClear();
    setRevealed(false);
    setCardIdx((i) => (i + 1) % deck.length);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-cyan-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>

      <div className="glass-card p-6">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
          <Swords className="h-4 w-4" />
          Daily Boss · Spaced-Repetition Recall
        </div>
        <h1 className="text-2xl font-extrabold text-white">Active Memory Flash Deck</h1>
        <p className="mt-1 text-sm text-slate-400">
          Test your recall of core mental models across all 7 tracks before flipping the Aha! card,
          or jump straight into Game Mode to replay the simulation.
        </p>

        {/* Track Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setFilterTrack('all');
              setCardIdx(0);
              setRevealed(false);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filterTrack === 'all'
                ? 'bg-violet-500 text-white'
                : 'border border-slate-700 bg-surface-900 text-slate-300 hover:border-slate-500'
            }`}
          >
            All Tracks ({ALL_LEVELS.length})
          </button>
          {TRACKS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setFilterTrack(t.id);
                setCardIdx(0);
                setRevealed(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filterTrack === t.id
                  ? 'bg-cyan-500 text-slate-950'
                  : 'border border-slate-700 bg-surface-900 text-slate-300 hover:border-slate-500'
              }`}
            >
              {t.shortTitle}
            </button>
          ))}
        </div>
      </div>

      {current && (
        <div className="glass-card border-violet-500/30 p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between text-xs">
            <span
              className={`rounded-full border px-2.5 py-0.5 font-semibold ${
                TIER_STYLES[current.tier].badge
              }`}
            >
              {current.trackId.toUpperCase()} · {TIER_STYLES[current.tier].label}
            </span>
            <span className="font-mono text-slate-400">
              Card {(cardIdx % deck.length) + 1} / {deck.length}
            </span>
          </div>

          <h2 className="text-xl font-bold text-white sm:text-2xl">{current.title}</h2>
          <p className="mt-1.5 text-sm text-slate-300">{current.subtitle}</p>

          {!revealed ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-700 bg-surface-950/70 p-8 text-center">
              <p className="mb-4 text-sm text-slate-400">
                Pause for 3 seconds: What is the core mental model and when should you use it?
              </p>
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
              >
                <RotateCw className="h-4 w-4" />
                Reveal Aha! Mental Model
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-500/40 dark:bg-emerald-500/10">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  <Sparkles className="h-4 w-4" />
                  {current.ahaCard.headline}
                </div>
                <RichText text={current.ahaCard.mentalModel} className="text-sm font-medium text-slate-900 dark:text-white" />
                <div className="mt-2 text-xs text-emerald-900 dark:text-emerald-100/80">
                  <strong>When to use: </strong>
                  <RichText text={current.ahaCard.whenToUse} className="inline" />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/play/${current.id}/?mode=lesson`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-surface-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/60"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Re-read Lesson
                  </Link>
                  <Link
                    href={`/play/${current.id}/?mode=game`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <Gamepad2 className="h-3.5 w-3.5" />
                    Play Challenge
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-5 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Got It · Next Card
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
