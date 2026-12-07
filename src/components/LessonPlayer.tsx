'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  AlertTriangle,
  Sparkles,
  Gamepad2,
  CheckCircle2,
  ArrowRight,
  MessageSquareText,
  ChevronDown,
} from 'lucide-react';
import { Level } from '@/types/curriculum';

const NODE_TONES: Record<string, string> = {
  blue: 'border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-200',
  emerald: 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200',
  amber: 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200',
  rose: 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200',
  violet: 'border-violet-300 bg-violet-50 text-violet-950 dark:border-violet-500/40 dark:bg-violet-500/15 dark:text-violet-200',
  slate: 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-600/60 dark:bg-slate-800/80 dark:text-slate-200',
};

interface LessonPlayerProps {
  level: Level;
  lessonCompleted: boolean;
  onCompleteLesson: () => void;
  onSwitchToGame: () => void;
}

export function LessonPlayer({
  level,
  lessonCompleted,
  onCompleteLesson,
  onSwitchToGame,
}: LessonPlayerProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [openQaIdx, setOpenQaIdx] = useState<Record<number, boolean>>({});
  const slides = level.lesson;
  const current = slides[slideIdx];
  const isFirst = slideIdx === 0;
  const isLast = slideIdx === slides.length - 1;
  const qaList = level.interviewQA || [];

  const toggleQa = (idx: number) => {
    setOpenQaIdx((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleFinishAndPlay = () => {
    onCompleteLesson();
    onSwitchToGame();
  };

  return (
    <div className="space-y-5">
      {/* Slide Step Bar */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-medium text-cyan-300">
          <BookOpen className="h-4 w-4" />
          <span>
            Lesson Step {slideIdx + 1} of {slides.length}
          </span>
          {lessonCompleted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> Read
            </span>
          )}
          {qaList.length > 0 && (
            <button
              type="button"
              onClick={() => setSlideIdx(slides.length - 1)}
              className="inline-flex items-center gap-1 rounded-full border border-indigo-400/40 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-300"
            >
              <MessageSquareText className="h-3 w-3" />
              {qaList.length} Interview Q&amp;A
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setSlideIdx(i)}
              className={`h-2 rounded-full transition-all ${
                i === slideIdx
                  ? 'w-8 bg-cyan-400'
                  : i < slideIdx
                    ? 'w-3 bg-emerald-400/70'
                    : 'w-3 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-600'
              }`}
              aria-label={`Go to slide ${i + 1}: ${s.title}`}
            />
          ))}
        </div>
      </div>

      {/* Main Lesson Card */}
      <div className="glass-card p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {current.badge && (
            <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-cyan-300">
              {current.badge}
            </span>
          )}
        </div>

        <h2 className="mb-3 text-xl font-bold text-white sm:text-2xl">{current.title}</h2>
        <p className="mb-6 text-sm leading-relaxed text-slate-300 sm:text-base">{current.body}</p>

        {/* Visual Flow Diagram */}
        {current.diagram && (
          <div className="grid-bg mb-6 rounded-xl border border-slate-700/70 bg-surface-950/80 p-5">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Visual Mental Model
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {current.diagram.nodes.map((node, idx) => (
                <React.Fragment key={node.id}>
                  <div
                    className={`min-w-[120px] rounded-xl border px-3.5 py-2.5 text-center shadow-sm ${
                      NODE_TONES[node.tone || 'slate']
                    }`}
                  >
                    <div className="text-xs font-bold sm:text-sm">{node.label}</div>
                    {node.sub && <div className="mt-0.5 text-[11px] opacity-80">{node.sub}</div>}
                  </div>
                  {idx < current.diagram!.nodes.length - 1 && (
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
                  )}
                </React.Fragment>
              ))}
            </div>
            <p className="mt-3 text-center text-xs text-slate-400">{current.diagram.flow}</p>
          </div>
        )}

        {/* Code Snippet */}
        {current.code && (
          <div className="mb-6 overflow-hidden rounded-xl border border-slate-700/80 bg-surface-950">
            <div className="flex items-center justify-between border-b border-slate-800 bg-surface-900/90 px-4 py-2 text-xs text-slate-400">
              <span className="font-mono uppercase text-cyan-300">{current.code.language}</span>
              {current.code.caption && <span>{current.code.caption}</span>}
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200 sm:text-sm">
              <code>{current.code.snippet}</code>
            </pre>
          </div>
        )}

        {/* Analogy & Pitfall Grid */}
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          {current.analogy && (
            <div className="rounded-xl border border-violet-300 bg-violet-50 p-4 dark:border-violet-500/30 dark:bg-violet-500/10">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-800 dark:text-violet-300">
                <Lightbulb className="h-4 w-4" />
                Real-World Analogy
              </div>
              <p className="text-xs leading-relaxed text-slate-800 dark:text-violet-100/90 sm:text-sm">
                {current.analogy}
              </p>
            </div>
          )}
          {current.pitfall && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4" />
                Common Pitfall
              </div>
              <p className="text-xs leading-relaxed text-slate-800 dark:text-amber-100/90 sm:text-sm">
                {current.pitfall}
              </p>
            </div>
          )}
        </div>

        {/* Key Takeaway */}
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            <Sparkles className="h-4 w-4" />
            Remember This
          </div>
          <p className="text-sm font-medium text-emerald-950 dark:text-emerald-100">{current.takeaway}</p>
        </div>

        {/* Real Interview Q&A Section (shown on final slide) */}
        {isLast && qaList.length > 0 && (
          <div className="mt-6 rounded-xl border border-indigo-300 bg-indigo-50/70 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                <MessageSquareText className="h-4 w-4" />
                Real Interview Q&amp;A — Click to Reveal Model Answer
              </div>
              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                Try answering out loud first!
              </span>
            </div>
            <div className="space-y-2.5">
              {qaList.map((qa, idx) => {
                const isOpen = Boolean(openQaIdx[idx]);
                return (
                  <div
                    key={qa.question}
                    className="overflow-hidden rounded-xl border border-indigo-200 bg-white dark:border-slate-700/80 dark:bg-surface-950/70"
                  >
                    <button
                      type="button"
                      onClick={() => toggleQa(idx)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-semibold text-slate-900 transition hover:bg-indigo-50/60 dark:text-slate-100 dark:hover:bg-surface-800/70 sm:text-sm"
                    >
                      <span>
                        <span className="mr-2 font-mono text-indigo-700 dark:text-indigo-400">
                          Q{idx + 1}.
                        </span>
                        {qa.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-indigo-100 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300 sm:text-sm">
                        <p>{qa.answer}</p>
                        {qa.interviewerFollowUp && (
                          <div className="mt-2.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                            <strong className="font-semibold">Interviewer Follow-Up:</strong>{' '}
                            {qa.interviewerFollowUp}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={isFirst}
          onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-surface-800 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>

        <div className="flex items-center gap-3">
          {!isLast ? (
            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
              className="flex items-center gap-1.5 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
            >
              Next Concept
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinishAndPlay}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
            >
              <Gamepad2 className="h-4 w-4" />
              Complete Lesson &amp; Play Game Mode
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
