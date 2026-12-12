'use client';

import React, { useState } from 'react';
import {
  Terminal,
  Play,
  RotateCcw,
  AlertOctagon,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUp,
  ArrowDown,
  X,
  Activity,
} from 'lucide-react';
import { OpsSimChallenge } from '@/types/curriculum';
import { RichText } from '@/components/RichText';

interface OpsSimEngineProps {
  challenge: OpsSimChallenge;
  onSuccess: () => void;
  onMistake: () => void;
}

export function OpsSimEngine({ challenge, onSuccess, onMistake }: OpsSimEngineProps) {
  const [orderedIds, setOrderedIds] = useState<string[]>([]);
  const [pipeResult, setPipeResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const [chosenActionId, setChosenActionId] = useState<string | null>(null);
  const [telemetryView, setTelemetryView] = useState<'all' | 'metrics' | 'logs'>('all');
  const [incidentResult, setIncidentResult] = useState<{ ok: boolean; msg: string } | null>(null);

  if (challenge.subMode === 'pipeline') {
    const remaining = challenge.stages.filter((s) => !orderedIds.includes(s.id));
    const placed = orderedIds
      .map((id) => challenge.stages.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
    const totalSec = placed.reduce((sum, s) => sum + s.durationSec, 0);

    const moveStage = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (target < 0 || target >= orderedIds.length) return;
      setPipeResult(null);
      setOrderedIds((prev) => {
        const copy = [...prev];
        const [item] = copy.splice(idx, 1);
        copy.splice(target, 0, item);
        return copy;
      });
    };

    const runPipeline = () => {
      const firstWrongIdx = orderedIds.findIndex(
        (id, i) => id !== challenge.correctOrder[i]
      );
      const ok =
        orderedIds.length === challenge.correctOrder.length && firstWrongIdx === -1;
      if (ok) {
        setPipeResult({ ok: true, msg: 'Pipeline green! All stages passed cleanly.' });
        onSuccess();
      } else {
        setPipeResult({
          ok: false,
          msg: `Stage #${firstWrongIdx + 1} ran out of order — reorder with ↑/↓ to fix dependencies, caching, or safety gates!`,
        });
        onMistake();
      }
    };

    return (
      <div className="space-y-5">
        <div className="glass-card p-5">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-400">
            <Terminal className="h-4 w-4" />
            Workflow &amp; Pipeline Builder
          </div>
          <RichText text={challenge.prompt} className="text-sm text-slate-200 sm:text-base" />
          <p className="mt-1.5 text-xs text-slate-400">{challenge.context}</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Available stages */}
          <div className="glass-panel p-4">
            <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Available Stages (Click to Queue)
            </div>
            <div className="space-y-2">
              {remaining.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setPipeResult(null);
                    setOrderedIds((prev) => [...prev, s.id]);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-700 bg-surface-900 p-3 text-left transition hover:border-sky-400/70"
                >
                  <div>
                    <div className="text-xs font-bold text-white sm:text-sm">{s.label}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-sky-300">{s.command}</div>
                  </div>
                  <span className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" /> {s.durationSec}s
                  </span>
                </button>
              ))}
              {remaining.length === 0 && (
                <div className="rounded-lg border border-dashed border-slate-700 p-4 text-center text-xs text-slate-500">
                  All stages queued! Adjust order with ↑/↓ if needed, then execute.
                </div>
              )}
            </div>
          </div>

          {/* Pipeline Sequence */}
          <div className="glass-panel p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                Pipeline Sequence ({totalSec}s · ↑/↓ Reorder)
              </span>
              <button
                type="button"
                onClick={() => {
                  setOrderedIds([]);
                  setPipeResult(null);
                }}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>
            <div className="min-h-[160px] space-y-2 rounded-xl border border-dashed border-slate-700 bg-surface-950/70 p-3">
              {placed.map((s, idx) => (
                <div
                  key={s.id}
                  className="flex w-full items-center gap-2.5 rounded-lg border border-sky-500/40 bg-sky-500/10 p-2.5"
                >
                  <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-300">
                    {idx + 1}
                  </span>
                  <div className="flex-1">
                    <div className="text-xs font-bold text-white">{s.label}</div>
                    <div className="font-mono text-[11px] text-sky-800 dark:text-sky-200/80">
                      {s.command}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sky-300">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveStage(idx, -1)}
                      className="rounded p-1 hover:bg-sky-500/20 disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === placed.length - 1}
                      onClick={() => moveStage(idx, 1)}
                      className="rounded p-1 hover:bg-sky-500/20 disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPipeResult(null);
                        setOrderedIds((prev) => prev.filter((x) => x !== s.id));
                      }}
                      className="rounded p-1 hover:bg-rose-500/25 hover:text-rose-300"
                      title="Remove"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {placed.length === 0 && (
                <div className="py-10 text-center text-xs text-slate-500">
                  Click stages on the left to build your pipeline...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Simulated Terminal Output on Success */}
        {pipeResult?.ok && (
          <div className="terminal-dark rounded-xl border border-emerald-500/30 bg-slate-950 p-4 font-mono text-xs text-emerald-300">
            {challenge.successOutput.map((line) => (
              <div key={line}>&gt; {line}</div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={orderedIds.length !== challenge.stages.length}
            onClick={runPipeline}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-4 w-4" />
            Execute Pipeline
          </button>

          {pipeResult && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs sm:text-sm ${
                pipeResult.ok
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-100'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-100'
              }`}
            >
              {pipeResult.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-rose-300" />
              )}
              {pipeResult.msg}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Incident War Room sub-mode
  const handleRunAction = (actionId: string) => {
    const act = challenge.actions.find((a) => a.id === actionId);
    if (!act) return;
    setChosenActionId(actionId);
    if (actionId === challenge.correctActionId) {
      setIncidentResult({ ok: true, msg: act.outcome });
      onSuccess();
    } else {
      setIncidentResult({ ok: false, msg: act.outcome });
      onMistake();
    }
  };

  return (
    <div className="space-y-5">
      {/* Alert Banner + Telemetry View Filter */}
      <div className="glass-card border-rose-500/40 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-300">
              <AlertOctagon className="h-3.5 w-3.5" />
              {challenge.severity} WAR ROOM
            </span>
            <h3 className="text-base font-bold text-white">{challenge.alertTitle}</h3>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-700 bg-surface-900 p-0.5 text-[11px]">
            {(['all', 'metrics', 'logs'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTelemetryView(tab)}
                className={`rounded-md px-2.5 py-1 font-semibold capitalize transition ${
                  telemetryView === tab
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {(telemetryView === 'all' || telemetryView === 'metrics') && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {challenge.metrics.map((m) => (
              <div
                key={m.label}
                className={`rounded-xl border p-3 ${
                  m.status === 'crit'
                    ? 'border-rose-500/40 bg-rose-500/10'
                    : m.status === 'warn'
                      ? 'border-amber-500/40 bg-amber-500/10'
                      : 'border-emerald-500/30 bg-emerald-500/10'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{m.label}</span>
                  <Activity className="h-3 w-3 opacity-60" />
                </div>
                <div className="mt-0.5 font-mono text-base font-bold text-white">{m.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Simulated Log Stream */}
      {(telemetryView === 'all' || telemetryView === 'logs') && (
        <div className="terminal-dark overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
          <div className="border-b border-slate-800 bg-slate-900 px-4 py-2 font-mono text-xs text-slate-400">
            live-production-logs.stream
          </div>
          <div className="space-y-1 p-4 font-mono text-xs text-slate-200">
            {challenge.logs.map((log, i) => (
              <div
                key={i}
                className={
                  log.includes('ERROR') || log.includes('FATAL') || log.includes('DEADLOCK')
                    ? 'text-rose-300'
                    : log.includes('WARN')
                      ? 'text-amber-300'
                      : 'text-slate-200'
                }
              >
                {log}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Remediation Actions */}
      <div className="glass-card p-5">
        <h4 className="mb-3 text-sm font-bold text-white">{challenge.question}</h4>
        <div className="grid gap-3 sm:grid-cols-2">
          {challenge.actions.map((act) => {
            const selected = chosenActionId === act.id;
            const isCorrect = selected && incidentResult?.ok;
            const isWrong = selected && incidentResult && !incidentResult.ok;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => handleRunAction(act.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-500/15'
                    : isWrong
                      ? 'border-rose-400 bg-rose-500/15'
                      : 'border-slate-700 bg-surface-900/70 hover:border-cyan-400/60'
                }`}
              >
                <div className="text-sm font-bold text-white">{act.label}</div>
                <div className="mt-1.5 rounded bg-slate-950 px-2 py-1 font-mono text-[11px] text-cyan-300">
                  $ {act.command}
                </div>
              </button>
            );
          })}
        </div>

        {incidentResult && (
          <div
            className={`mt-4 flex items-start gap-2 rounded-xl border p-4 text-xs sm:text-sm ${
              incidentResult.ok
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-100'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-100'
            }`}
          >
            {incidentResult.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            )}
            <RichText text={incidentResult.msg} />
          </div>
        )}
      </div>
    </div>
  );
}
