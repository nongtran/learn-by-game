'use client';

import React, { useEffect, useState } from 'react';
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
  Code2,
  Scale,
  BrainCircuit,
  ExternalLink,
  XCircle,
  MousePointerClick,
  CheckSquare,
  Square,
  PenLine,
} from 'lucide-react';
import { Level } from '@/types/curriculum';
import { RichText } from '@/components/RichText';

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
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [compTab, setCompTab] = useState<'side-by-side' | 'bad' | 'good'>('side-by-side');
  const [quickPick, setQuickPick] = useState<Record<number, string>>({});
  const [openQaIdx, setOpenQaIdx] = useState<Record<number, boolean>>({});
  const [draftNotes, setDraftNotes] = useState<Record<number, string>>({});
  const [showPracticePad, setShowPracticePad] = useState<Record<number, boolean>>({});
  const [checkedRubric, setCheckedRubric] = useState<Record<string, boolean>>({});

  const slides = level.lesson;
  const current = slides[slideIdx];
  const isFirst = slideIdx === 0;
  const isLast = slideIdx === slides.length - 1;
  const qaList = level.interviewQA || [];
  const references = level.references || [];

  // Reset active diagram node when changing slides or levels
  useEffect(() => {
    const firstDetailed = current?.diagram?.nodes.find((n) => n.details || n.metric);
    setActiveNodeId(firstDetailed ? firstDetailed.id : null);
  }, [slideIdx, level.id, current]);

  // Keyboard navigation (Left/Right arrows when not typing in textarea)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.key === 'ArrowRight' && slideIdx < slides.length - 1) {
        setSlideIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && slideIdx > 0) {
        setSlideIdx((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slideIdx, slides.length]);

  const toggleQa = (idx: number) => {
    setOpenQaIdx((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleRubricItem = (key: string) => {
    setCheckedRubric((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFinishAndPlay = () => {
    onCompleteLesson();
    onSwitchToGame();
  };

  const selectedNode = current.diagram?.nodes.find((n) => n.id === activeNodeId);
  const pickedOptionId = quickPick[slideIdx];
  const pickedOption = current.quickCheck?.options.find((o) => o.id === pickedOptionId);
  const quickSolved = Boolean(
    current.quickCheck && pickedOptionId === current.quickCheck.correctId
  );

  return (
    <div className="space-y-5">
      {/* Slide Step Bar */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-cyan-300">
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
              {qaList.length} Senior Interview Q&amp;A
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setSlideIdx(i)}
              title={`Step ${i + 1}: ${s.title}`}
              className={`h-2.5 rounded-full transition-all ${
                i === slideIdx
                  ? 'w-9 bg-cyan-400'
                  : i < slideIdx
                    ? 'w-3.5 bg-emerald-400/75'
                    : 'w-3.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-600'
              }`}
              aria-label={`Go to slide ${i + 1}: ${s.title}`}
            />
          ))}
        </div>
      </div>

      {/* Slide Tabs Strip for Multi-Slide Quick Jump */}
      {slides.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {slides.map((s, i) => {
            const active = i === slideIdx;
            return (
              <button
                key={s.title}
                type="button"
                onClick={() => setSlideIdx(i)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200'
                    : 'border-slate-300 bg-surface-900/70 text-slate-600 hover:border-slate-400 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-600'
                }`}
              >
                <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold">
                  {i + 1}
                </span>
                <span className="max-w-[210px] truncate">{s.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Lesson Card */}
      <div className="glass-card p-6 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {current.badge && (
            <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-cyan-300">
              {current.badge}
            </span>
          )}
          <span className="text-[11px] text-slate-400">
            Tip: Use ← / → arrow keys to navigate steps
          </span>
        </div>

        <h2 className="mb-3 text-xl font-bold text-white sm:text-2xl">{current.title}</h2>

        {/* Formatted Markdown Body */}
        <RichText
          text={current.body}
          className="mb-6 text-sm leading-relaxed text-slate-300 sm:text-base"
        />

        {/* Interactive Visual Flow Diagram + Clickable Node Inspector */}
        {current.diagram && (
          <div className="grid-bg mb-6 rounded-xl border border-slate-700/70 bg-surface-950/80 p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Interactive Architecture / Mental Model
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-cyan-400">
                <MousePointerClick className="h-3.5 w-3.5" />
                Click any component node to inspect internals
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {current.diagram.nodes.map((node, idx) => {
                const isSelected = activeNodeId === node.id;
                return (
                  <React.Fragment key={node.id}>
                    <button
                      type="button"
                      onClick={() => setActiveNodeId(isSelected ? null : node.id)}
                      className={`min-w-[130px] rounded-xl border px-3.5 py-2.5 text-center shadow-sm transition-all ${
                        NODE_TONES[node.tone || 'slate']
                      } ${
                        isSelected
                          ? 'ring-2 ring-cyan-400 scale-[1.03]'
                          : 'hover:scale-[1.02] hover:opacity-95'
                      }`}
                    >
                      <div className="text-xs font-bold sm:text-sm">{node.label}</div>
                      {node.sub && <div className="mt-0.5 text-[11px] opacity-85">{node.sub}</div>}
                      {node.metric && (
                        <div className="mt-1 inline-block rounded bg-black/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold dark:bg-white/10">
                          {node.metric}
                        </div>
                      )}
                    </button>
                    {idx < current.diagram!.nodes.length - 1 && (
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <p className="mt-3 text-center text-xs text-slate-400">{current.diagram.flow}</p>

            {/* Node Deep-Dive Inspector Drawer */}
            {selectedNode && (
              <div className="mt-4 rounded-xl border border-cyan-500/30 bg-surface-900/90 p-3.5 text-xs">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-cyan-300">
                    Node Inspector: {selectedNode.label}
                  </span>
                  {selectedNode.metric && (
                    <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                      {selectedNode.metric}
                    </span>
                  )}
                </div>
                <RichText
                  text={
                    selectedNode.details ||
                    `${selectedNode.label}${selectedNode.sub ? ` — ${selectedNode.sub}.` : '.'} Part of flow: ${current.diagram.flow}`
                  }
                  className="leading-relaxed text-slate-300"
                />
              </div>
            )}
          </div>
        )}

        {/* Interactive Before (Junior/Naive) vs. After (Senior/Production) Code Comparison */}
        {current.comparison && (
          <div className="mb-6 overflow-hidden rounded-2xl border border-slate-700/80 bg-surface-950/90">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-surface-900 px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Code2 className="h-4 w-4" />
                Production Code Lab ({current.comparison.language})
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-slate-700 bg-surface-950 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setCompTab('side-by-side')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    compTab === 'side-by-side'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Compare Both
                </button>
                <button
                  type="button"
                  onClick={() => setCompTab('bad')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    compTab === 'bad'
                      ? 'bg-rose-500 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Anti-Pattern
                </button>
                <button
                  type="button"
                  onClick={() => setCompTab('good')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    compTab === 'good'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Senior Fix
                </button>
              </div>
            </div>

            <div
              className={`grid gap-0 ${
                compTab === 'side-by-side' ? 'lg:grid-cols-2 lg:divide-x lg:divide-slate-800' : ''
              }`}
            >
              {(compTab === 'side-by-side' || compTab === 'bad') && (
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5 border-b border-rose-500/20 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300">
                    <XCircle className="h-3.5 w-3.5 shrink-0" />
                    {current.comparison.badTitle}
                  </div>
                  <pre className="flex-1 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                    <code>{current.comparison.badCode}</code>
                  </pre>
                </div>
              )}
              {(compTab === 'side-by-side' || compTab === 'good') && (
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5 border-b border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    {current.comparison.goodTitle}
                  </div>
                  <pre className="flex-1 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                    <code>{current.comparison.goodCode}</code>
                  </pre>
                </div>
              )}
            </div>

            <div className="border-t border-slate-800 bg-surface-900/70 px-4 py-3 text-xs text-slate-300">
              <strong className="text-cyan-300">Why Senior Engineers Care: </strong>
              <RichText text={current.comparison.whyItMatters} className="inline" />
            </div>
          </div>
        )}

        {/* Standard Code Snippet */}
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

        {/* Senior Trade-Off Decision Matrix Table */}
        {current.tradeoffs && (
          <div className="mb-6 overflow-hidden rounded-xl border border-slate-700/80 bg-surface-950/70">
            <div className="flex items-center gap-2 border-b border-slate-800 bg-surface-900/90 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-violet-300">
              <Scale className="h-4 w-4" />
              {current.tradeoffs.title || 'Senior Interview Trade-Off Matrix'}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-surface-900/50 text-[11px] uppercase tracking-wider text-slate-400">
                    {current.tradeoffs.headers.map((h) => (
                      <th key={h} className="px-4 py-2.5 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {current.tradeoffs.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="transition hover:bg-surface-800/40"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-2.5 align-top ${
                            cIdx === 0
                              ? 'font-semibold text-white'
                              : 'text-slate-300'
                          }`}
                        >
                          <RichText text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Analogy & Pitfall Grid */}
        {(current.analogy || current.pitfall) && (
          <div className="mb-6 grid gap-4 md:grid-cols-2">
            {current.analogy && (
              <div className="rounded-xl border border-violet-300 bg-violet-50 p-4 dark:border-violet-500/30 dark:bg-violet-500/10">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-800 dark:text-violet-300">
                  <Lightbulb className="h-4 w-4" />
                  Real-World Analogy
                </div>
                <RichText
                  text={current.analogy}
                  className="text-xs leading-relaxed text-slate-800 dark:text-violet-100/90 sm:text-sm"
                />
              </div>
            )}
            {current.pitfall && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  Production / Interview Pitfall
                </div>
                <RichText
                  text={current.pitfall}
                  className="text-xs leading-relaxed text-slate-800 dark:text-amber-100/90 sm:text-sm"
                />
              </div>
            )}
          </div>
        )}

        {/* Interactive Active-Recall Quick Check */}
        {current.quickCheck && (
          <div className="mb-6 rounded-xl border border-cyan-400/40 bg-cyan-500/5 p-4 sm:p-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                <BrainCircuit className="h-4 w-4" />
                Active Recall Check — Test Your Intuition
              </span>
              {quickSolved && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Nailed it!
                </span>
              )}
            </div>
            <p className="mb-3 text-sm font-semibold text-white">
              {current.quickCheck.question}
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {current.quickCheck.options.map((opt) => {
                const chosen = pickedOptionId === opt.id;
                const isRight = opt.id === current.quickCheck!.correctId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setQuickPick((prev) => ({ ...prev, [slideIdx]: opt.id }))
                    }
                    className={`rounded-xl border p-3 text-left text-xs transition sm:text-sm ${
                      chosen && isRight
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-950 dark:text-emerald-100'
                        : chosen && !isRight
                          ? 'border-rose-500 bg-rose-500/15 text-rose-950 dark:text-rose-100'
                          : 'border-slate-300 bg-surface-900/80 text-slate-200 hover:border-cyan-400/70 dark:border-slate-700'
                    }`}
                  >
                    <div className="font-medium">{opt.label}</div>
                  </button>
                );
              })}
            </div>
            {pickedOption && (
              <div
                className={`mt-3 flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed ${
                  quickSolved
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200'
                    : 'border-rose-400/40 bg-rose-500/10 text-rose-950 dark:text-rose-200'
                }`}
              >
                {quickSolved ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-300" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500 dark:text-rose-300" />
                )}
                <RichText text={pickedOption.why} />
              </div>
            )}
          </div>
        )}

        {/* Key Takeaway */}
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            <Sparkles className="h-4 w-4" />
            Remember This
          </div>
          <RichText
            text={current.takeaway}
            className="text-sm font-medium text-emerald-950 dark:text-emerald-100"
          />
        </div>

        {/* Senior Mock Interview Simulator (shown on final slide) */}
        {isLast && qaList.length > 0 && (
          <div className="mt-6 rounded-xl border border-indigo-300 bg-indigo-50/70 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                <MessageSquareText className="h-4 w-4" />
                Senior Mock Interview Simulator — Practice, Self-Grade &amp; Reveal
              </div>
              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                Draft or speak your answer first, then check against the L5/L6 rubric!
              </span>
            </div>

            <div className="space-y-3">
              {qaList.map((qa, idx) => {
                const isOpen = Boolean(openQaIdx[idx]);
                const padOpen = Boolean(showPracticePad[idx]);
                const rubricItems = qa.rubric || [];

                return (
                  <div
                    key={qa.question}
                    className="overflow-hidden rounded-xl border border-indigo-200 bg-white dark:border-slate-700/80 dark:bg-surface-950/80"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleQa(idx)}
                        className="flex flex-1 items-center justify-between gap-3 text-left text-xs font-semibold text-slate-900 dark:text-slate-100 sm:text-sm"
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

                      <button
                        type="button"
                        onClick={() =>
                          setShowPracticePad((p) => ({ ...p, [idx]: !p[idx] }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                      >
                        <PenLine className="h-3 w-3" />
                        {padOpen ? 'Hide Scratchpad' : 'Practice Answer'}
                      </button>
                    </div>

                    {padOpen && (
                      <div className="border-t border-indigo-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-surface-900/60">
                        <textarea
                          rows={3}
                          value={draftNotes[idx] || ''}
                          onChange={(e) =>
                            setDraftNotes((prev) => ({ ...prev, [idx]: e.target.value }))
                          }
                          placeholder="Outline your key points & trade-offs here before revealing the Senior model answer..."
                          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-surface-950 dark:text-slate-100"
                        />
                        {!isOpen && (
                          <div className="mt-2 flex justify-end">
                            <button
                              type="button"
                              onClick={() => setOpenQaIdx((p) => ({ ...p, [idx]: true }))}
                              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
                            >
                              Compare with Senior Model Answer →
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {isOpen && (
                      <div className="space-y-3 border-t border-indigo-100 px-4 py-3.5 text-xs leading-relaxed dark:border-slate-800 sm:text-sm">
                        {qa.weakAnswer && (
                          <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-950 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                            <strong className="font-semibold">Weak / Junior Trap Answer: </strong>
                            <RichText text={qa.weakAnswer} className="inline" />
                          </div>
                        )}

                        <div className="rounded-lg border border-emerald-300 bg-emerald-50/70 px-3.5 py-2.5 text-slate-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-slate-200">
                          <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                            Strong Senior / Staff Answer
                          </div>
                          <RichText text={qa.answer} />
                        </div>

                        {rubricItems.length > 0 && (
                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-surface-900/70">
                            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Interviewer Self-Score Rubric (Check what you hit)
                            </div>
                            <div className="grid gap-1.5 sm:grid-cols-2">
                              {rubricItems.map((r, rIdx) => {
                                const rKey = `${idx}-${rIdx}`;
                                const checked = Boolean(checkedRubric[rKey]);
                                return (
                                  <button
                                    key={rKey}
                                    type="button"
                                    onClick={() => toggleRubricItem(rKey)}
                                    className="flex items-start gap-2 rounded-md px-1.5 py-1 text-left text-xs text-slate-700 hover:bg-slate-200/50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                                  >
                                    {checked ? (
                                      <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                                    ) : (
                                      <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    )}
                                    <span className={checked ? 'line-through opacity-75' : ''}>
                                      {r}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {qa.interviewerFollowUp && (
                          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                            <strong className="font-semibold">Interviewer Follow-Up Probe: </strong>
                            <RichText text={qa.interviewerFollowUp} className="inline" />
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

        {/* Authoritative Deep-Dive References */}
        {isLast && references.length > 0 && (
          <div className="mt-5 rounded-xl border border-slate-300 bg-slate-50 p-4 dark:border-slate-800 dark:bg-surface-900/60">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              <ExternalLink className="h-3.5 w-3.5" />
              Authoritative Further Reading &amp; Benchmarks
            </div>
            <div className="flex flex-wrap gap-2">
              {references.map((ref) => (
                <a
                  key={ref.url + ref.label}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-cyan-800 transition hover:border-cyan-500 hover:bg-cyan-50 dark:border-slate-700 dark:bg-surface-950 dark:text-cyan-300 dark:hover:border-cyan-400/60"
                >
                  <span>{ref.label}</span>
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </a>
              ))}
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
              Next Deep-Dive Step ({slideIdx + 2}/{slides.length})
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
