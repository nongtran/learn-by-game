'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight, Cpu, History } from 'lucide-react';
import { AlgoStepperChallenge } from '@/types/curriculum';
import { RichText } from '@/components/RichText';

const ITEM_STYLES: Record<string, string> = {
  default: 'border-slate-700 bg-surface-900 text-slate-200',
  active: 'border-cyan-400 bg-cyan-500/20 text-cyan-100 shadow-md shadow-cyan-500/20 scale-105',
  highlight: 'border-amber-400 bg-amber-500/20 text-amber-100',
  eliminated: 'border-slate-800 bg-surface-950/60 text-slate-600 line-through opacity-50',
  found: 'border-emerald-400 bg-emerald-500/20 text-emerald-100 shadow-md shadow-emerald-500/20',
};

const POINTER_COLORS: Record<string, string> = {
  cyan: 'bg-cyan-500 text-slate-950',
  amber: 'bg-amber-400 text-slate-950',
  emerald: 'bg-emerald-400 text-slate-950',
  rose: 'bg-rose-500 text-white',
};

interface AlgoStepperEngineProps {
  challenge: AlgoStepperChallenge;
  onSuccess: () => void;
  onMistake: () => void;
}

export function AlgoStepperEngine({
  challenge,
  onSuccess,
  onMistake,
}: AlgoStepperEngineProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [solvedStep, setSolvedStep] = useState(false);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);
  const [traceLog, setTraceLog] = useState<{ title: string; choice: string; why: string }[]>([]);

  const step = challenge.steps[stepIdx];
  const isLastStep = stepIdx === challenge.steps.length - 1;

  const handleChoose = useCallback(
    (optId: string) => {
      if (solvedStep) return;
      setSelectedId(optId);
      const chosenOpt = step.options.find((o) => o.id === optId);
      if (optId === step.correctOptionId) {
        setSolvedStep(true);
        setWrongMsg(null);
        setTraceLog((prev) => [
          ...prev,
          {
            title: `Step ${stepIdx + 1}: ${step.visualTitle}`,
            choice: chosenOpt?.label || optId,
            why: step.explanation,
          },
        ]);
        if (isLastStep) {
          onSuccess();
        }
      } else {
        const trapReason = chosenOpt?.detail
          ? `Trap analysis (${chosenOpt.label}): ${chosenOpt.detail}`
          : 'Not optimal — trace the pointers/invariants carefully and pick a better move!';
        setWrongMsg(trapReason);
        onMistake();
      }
    },
    [solvedStep, step, stepIdx, isLastStep, onSuccess, onMistake]
  );

  const handleNextStep = useCallback(() => {
    if (!solvedStep || isLastStep) return;
    setStepIdx((i) => i + 1);
    setSelectedId(null);
    setSolvedStep(false);
    setWrongMsg(null);
  }, [solvedStep, isLastStep]);

  // Keyboard shortcuts: 1..4 selects option, Enter advances
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (['1', '2', '3', '4'].includes(e.key) && !solvedStep) {
        const idx = Number(e.key) - 1;
        if (step.options[idx]) handleChoose(step.options[idx].id);
      } else if (e.key === 'Enter' && solvedStep && !isLastStep) {
        handleNextStep();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step.options, solvedStep, isLastStep, handleChoose, handleNextStep]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="glass-card p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400">
            <Cpu className="h-4 w-4" />
            Step {stepIdx + 1} of {challenge.steps.length} · Keys 1–{step.options.length} supported
          </span>
          <span className="rounded-md border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-violet-200">
            Target Complexity: {challenge.complexityBadge}
          </span>
        </div>
        <RichText text={challenge.goal} className="text-sm text-slate-200 sm:text-base" />
      </div>

      {/* Interactive Visual Data Structure Board */}
      <div className="grid-bg rounded-2xl border border-slate-700/80 bg-surface-950/90 p-6">
        <div className="mb-4 text-center text-xs font-bold uppercase tracking-wider text-slate-400">
          {step.visualTitle}
        </div>
        <div className="flex flex-wrap items-end justify-center gap-2.5 sm:gap-3">
          {step.items.map((item, idx) => {
            const pointersHere = (step.pointers || []).filter((p) => p.index === idx);
            return (
              <div key={`${item.label}-${idx}`} className="flex flex-col items-center gap-1.5">
                <div className="flex min-h-[22px] gap-1">
                  {pointersHere.map((p) => (
                    <span
                      key={p.label}
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        POINTER_COLORS[p.color]
                      }`}
                    >
                      {p.label}
                    </span>
                  ))}
                </div>
                <div
                  className={`flex min-w-[64px] flex-col items-center justify-center rounded-xl border-2 px-3 py-3 font-mono transition-all sm:min-w-[76px] ${
                    ITEM_STYLES[item.state || 'default']
                  }`}
                >
                  <span className="text-sm font-bold sm:text-base">{item.value}</span>
                  <span className="mt-0.5 text-[10px] opacity-75">{item.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Decision Prompt */}
      <div className="glass-card p-5">
        <h3 className="mb-4 text-sm font-bold text-white sm:text-base">{step.question}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {step.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isCorrect = solvedStep && opt.id === step.correctOptionId;
            const isWrong = isSelected && !solvedStep && opt.id !== step.correctOptionId;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChoose(opt.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100'
                    : isWrong
                      ? 'border-rose-400 bg-rose-500/15 text-rose-100'
                      : 'border-slate-700 bg-surface-900/70 text-slate-200 hover:border-cyan-400/60 hover:bg-surface-800'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                    {idx + 1}
                  </span>
                  <div className="flex-1">
                    <div className="font-mono text-xs font-bold sm:text-sm">{opt.label}</div>
                    {opt.detail && (
                      <div className="mt-1 text-xs text-slate-400">{opt.detail}</div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {wrongMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3.5 text-xs text-rose-200">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <RichText text={wrongMsg} />
          </div>
        )}

        {solvedStep && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-4">
            <div className="flex flex-1 items-start gap-2 text-xs text-emerald-100 sm:text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <RichText text={step.explanation} />
            </div>
            {!isLastStep && (
              <button
                type="button"
                onClick={handleNextStep}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                Next Step (Enter)
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Execution History Trace */}
      {traceLog.length > 0 && (
        <div className="glass-panel p-4">
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
            <History className="h-3.5 w-3.5" />
            Verified Decision Trace ({traceLog.length}/{challenge.steps.length})
          </div>
          <div className="space-y-2">
            {traceLog.map((entry, i) => (
              <div
                key={i}
                className="rounded-lg border border-slate-700/70 bg-surface-950/60 px-3 py-2 text-xs"
              >
                <div className="font-semibold text-cyan-300">{entry.title}</div>
                <div className="font-mono text-emerald-300">✓ {entry.choice}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
