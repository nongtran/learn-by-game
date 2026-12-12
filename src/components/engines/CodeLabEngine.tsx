'use client';

import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  Bug,
  CheckCircle2,
  XCircle,
  Layers,
  Code2,
  ArrowUp,
  ArrowDown,
  X,
} from 'lucide-react';
import { CodeLabChallenge } from '@/types/curriculum';
import { RichText } from '@/components/RichText';

interface CodeLabEngineProps {
  challenge: CodeLabChallenge;
  onSuccess: () => void;
  onMistake: () => void;
}

export function CodeLabEngine({ challenge, onSuccess, onMistake }: CodeLabEngineProps) {
  const [assembledIds, setAssembledIds] = useState<string[]>([]);
  const [seqFeedback, setSeqFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [selectedFix, setSelectedFix] = useState<string | null>(null);
  const [debugFeedback, setDebugFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  if (challenge.subMode === 'sequence') {
    const remainingBlocks = challenge.blocks.filter((b) => !assembledIds.includes(b.id));
    const assembledBlocks = assembledIds
      .map((id) => challenge.blocks.find((b) => b.id === id))
      .filter((b): b is NonNullable<typeof b> => Boolean(b));

    const moveBlock = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (target < 0 || target >= assembledIds.length) return;
      setSeqFeedback(null);
      setAssembledIds((prev) => {
        const copy = [...prev];
        const [item] = copy.splice(idx, 1);
        copy.splice(target, 0, item);
        return copy;
      });
    };

    const handleRunSequence = () => {
      const firstWrongIdx = assembledIds.findIndex(
        (id, i) => id !== challenge.correctOrder[i]
      );
      const isMatch =
        assembledIds.length === challenge.correctOrder.length && firstWrongIdx === -1;

      if (isMatch) {
        setSeqFeedback({
          ok: true,
          msg: 'Execution succeeded! All steps ran in the exact right order.',
        });
        onSuccess();
      } else {
        setSeqFeedback({
          ok: false,
          msg: `Order mismatch starting at step #${firstWrongIdx + 1} — use the ↑/↓ buttons to adjust dependencies or transaction sequence!`,
        });
        onMistake();
      }
    };

    return (
      <div className="space-y-5">
        <div className="glass-card p-5">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400">
            <Code2 className="h-4 w-4" />
            Code &amp; Logic Assembler ({challenge.language})
          </div>
          <RichText text={challenge.prompt} className="text-sm text-slate-200 sm:text-base" />
          {challenge.contextCode && (
            <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-surface-950 p-3 font-mono text-xs text-slate-300">
              <code>{challenge.contextCode}</code>
            </pre>
          )}
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Tray */}
          <div className="glass-panel p-4">
            <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Available Blocks (Click to Add)
            </div>
            <div className="space-y-2">
              {remainingBlocks.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-700 p-4 text-center text-xs text-slate-500">
                  All blocks placed! Reorder with ↑/↓ if needed, then click Run &amp; Verify.
                </div>
              ) : (
                remainingBlocks.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSeqFeedback(null);
                      setAssembledIds((prev) => [...prev, b.id]);
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-surface-900 p-3 text-left font-mono text-xs text-slate-100 transition hover:border-cyan-400/70 hover:bg-surface-800"
                  >
                    <div>{b.code}</div>
                    {b.comment && <div className="mt-1 text-[11px] text-slate-400">{b.comment}</div>}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Assembled Execution Pipeline */}
          <div className="glass-panel p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                Your Execution Order (↑/↓ Reorder · × Remove)
              </span>
              <button
                type="button"
                onClick={() => {
                  setAssembledIds([]);
                  setSeqFeedback(null);
                }}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>
            <div className="min-h-[160px] space-y-2 rounded-xl border border-dashed border-slate-700 bg-surface-950/70 p-3">
              {assembledBlocks.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  Click blocks on the left in execution order...
                </div>
              ) : (
                assembledBlocks.map((b, idx) => (
                  <div
                    key={b.id}
                    className="flex w-full items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 p-2.5 font-mono text-xs text-cyan-100"
                  >
                    <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                      {idx + 1}
                    </span>
                    <span className="flex-1">{b.code}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveBlock(idx, -1)}
                        className="rounded p-1 hover:bg-cyan-500/20 disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === assembledBlocks.length - 1}
                        onClick={() => moveBlock(idx, 1)}
                        className="rounded p-1 hover:bg-cyan-500/20 disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSeqFeedback(null);
                          setAssembledIds((prev) => prev.filter((x) => x !== b.id));
                        }}
                        className="rounded p-1 hover:bg-rose-500/25 hover:text-rose-300"
                        title="Remove"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Optional Memory / Lock Trace Visualizer */}
        {challenge.memoryTrace && seqFeedback?.ok && (
          <div className="glass-card border-violet-500/30 p-5">
            <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-300">
              <Layers className="h-4 w-4" />
              Live Execution Trace (Stack &amp; Heap / State)
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {challenge.memoryTrace.map((t) => (
                <div key={t.step} className="rounded-xl border border-slate-700 bg-surface-950 p-3">
                  <div className="mb-2 text-xs font-bold text-cyan-300">{t.step}</div>
                  <div className="mb-1.5 text-[11px] font-semibold text-slate-400">Stack / Tx:</div>
                  <div className="mb-2 space-y-1 font-mono text-[11px] text-emerald-300">
                    {t.stack.map((s) => (
                      <div key={s} className="rounded bg-emerald-500/10 px-2 py-0.5">
                        {s}
                      </div>
                    ))}
                  </div>
                  <div className="mb-1 text-[11px] font-semibold text-slate-400">Heap / Store:</div>
                  <div className="space-y-1 font-mono text-[11px] text-amber-300">
                    {t.heap.map((h) => (
                      <div key={h} className="rounded bg-amber-500/10 px-2 py-0.5">
                        {h}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={assembledIds.length !== challenge.blocks.length}
            onClick={handleRunSequence}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-4 w-4" />
            Run &amp; Verify
          </button>

          {seqFeedback && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs sm:text-sm ${
                seqFeedback.ok
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-100'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-100'
              }`}
            >
              {seqFeedback.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-rose-300" />
              )}
              {seqFeedback.msg}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Debug sub-mode
  const handleVerifyDebug = () => {
    if (selectedLine !== challenge.bugLineNum) {
      const clickedCode =
        challenge.lines.find((l) => l.num === selectedLine)?.code.trim() || '';
      setDebugFeedback({
        ok: false,
        msg: `Line ${selectedLine ?? '?'} (\`${clickedCode}\`) is safe — inspect the other lines for the root bug or bottleneck!`,
      });
      onMistake();
      return;
    }
    const chosenFix = challenge.fixes.find((f) => f.id === selectedFix);
    if (selectedFix === challenge.correctFixId) {
      setDebugFeedback({
        ok: true,
        msg: chosenFix?.explanation || 'Bug fixed! Tests pass.',
      });
      onSuccess();
    } else {
      setDebugFeedback({
        ok: false,
        msg: chosenFix?.explanation || 'Right line, wrong fix — try another patch!',
      });
      onMistake();
    }
  };

  return (
    <div className="space-y-5">
      <div className="glass-card p-5">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-400">
          <Bug className="h-4 w-4" />
          Bug &amp; Bottleneck Hunter ({challenge.language})
        </div>
        <RichText text={challenge.prompt} className="text-sm text-slate-200 sm:text-base" />
      </div>

      {/* Step 1: Click buggy line */}
      <div className="terminal-dark overflow-hidden rounded-2xl border border-slate-700 bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-400">
          <span>Step 1: Click the buggy or bottleneck line</span>
          {selectedLine !== null && (
            <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[11px] text-rose-300">
              Selected: Line {selectedLine}
            </span>
          )}
        </div>
        <div className="divide-y divide-slate-800/50 font-mono text-xs sm:text-sm">
          {challenge.lines.map((line) => {
            const active = selectedLine === line.num;
            return (
              <button
                key={line.num}
                type="button"
                onClick={() => {
                  setSelectedLine(line.num);
                  setDebugFeedback(null);
                }}
                className={`flex w-full items-center gap-4 px-4 py-2.5 text-left transition ${
                  active
                    ? 'bg-rose-500/25 text-white'
                    : 'text-slate-200 hover:bg-slate-800/70'
                }`}
              >
                <span className="w-6 shrink-0 text-right text-slate-500">{line.num}</span>
                <span className="whitespace-pre">{line.code}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Pick the patch */}
      <div className="glass-card p-5">
        <div className="mb-3 text-xs font-bold uppercase tracking-wider text-cyan-300">
          Step 2: Choose the production-grade fix
        </div>
        <div className="space-y-2.5">
          {challenge.fixes.map((fix) => (
            <button
              key={fix.id}
              type="button"
              onClick={() => {
                setSelectedFix(fix.id);
                setDebugFeedback(null);
              }}
              className={`w-full rounded-xl border p-3.5 text-left font-mono text-xs transition sm:text-sm ${
                selectedFix === fix.id
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100'
                  : 'border-slate-700 bg-surface-900/70 text-slate-200 hover:border-slate-500'
              }`}
            >
              {fix.code}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={selectedLine === null || !selectedFix}
            onClick={handleVerifyDebug}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-4 w-4" />
            Apply Patch &amp; Run Tests
          </button>

          {debugFeedback && (
            <div
              className={`flex flex-1 items-center gap-2 rounded-xl border px-4 py-2.5 text-xs sm:text-sm ${
                debugFeedback.ok
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-100'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-100'
              }`}
            >
              {debugFeedback.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-rose-300" />
              )}
              <RichText text={debugFeedback.msg} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
