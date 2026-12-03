'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight, Cpu } from 'lucide-react';
import { AlgoStepperChallenge } from '@/types/curriculum';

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

  const step = challenge.steps[stepIdx];
  const isLastStep = stepIdx === challenge.steps.length - 1;

  const handleChoose = (optId: string) => {
    if (solvedStep) return;
    setSelectedId(optId);
    if (optId === step.correctOptionId) {
      setSolvedStep(true);
      setWrongMsg(null);
      if (isLastStep) {
        onSuccess();
      }
    } else {
      setWrongMsg('Not quite — trace the pointers/state carefully and try again!');
      onMistake();
    }
  };

  const handleNextStep = () => {
    setStepIdx((i) => i + 1);
    setSelectedId(null);
    setSolvedStep(false);
    setWrongMsg(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="glass-card p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400">
            <Cpu className="h-4 w-4" />
            Step {stepIdx + 1} of {challenge.steps.length}
          </span>
          <span className="rounded-md border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-violet-200">
            Target Complexity: {challenge.complexityBadge}
          </span>
        </div>
        <p className="text-sm text-slate-200 sm:text-base">{challenge.goal}</p>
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
                {/* Pointers above */}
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
                {/* Cell */}
                <div
                  className={`flex min-w-[60px] flex-col items-center justify-center rounded-xl border-2 px-3 py-3 font-mono transition-all sm:min-w-[72px] ${
                    ITEM_STYLES[item.state || 'default']
                  }`}
                >
                  <span className="text-base font-bold sm:text-lg">{item.value}</span>
                  <span className="mt-0.5 text-[10px] opacity-70">{item.label}</span>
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
          {step.options.map((opt) => {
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
                <div className="font-mono text-sm font-bold">{opt.label}</div>
                {opt.detail && <div className="mt-1 text-xs text-slate-400">{opt.detail}</div>}
              </button>
            );
          })}
        </div>

        {wrongMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-200">
            <XCircle className="h-4 w-4 shrink-0" />
            {wrongMsg}
          </div>
        )}

        {solvedStep && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-4">
            <div className="flex items-start gap-2 text-xs text-emerald-100 sm:text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <span>{step.explanation}</span>
            </div>
            {!isLastStep && (
              <button
                type="button"
                onClick={handleNextStep}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                Next Step
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
