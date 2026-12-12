'use client';

import React, { useMemo, useState } from 'react';
import {
  Play,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Activity,
  Gauge,
  ShieldCheck,
  DollarSign,
  Server,
  Database,
  Layers,
  Globe,
  Cpu,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { CanvasSimChallenge } from '@/types/curriculum';

function NodeIcon({ name, className }: { name: string; className?: string }) {
  switch (name) {
    case 'db':
      return <Database className={className} />;
    case 'cache':
      return <Layers className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    default:
      return <Server className={className} />;
  }
}

interface CanvasSimEngineProps {
  challenge: CanvasSimChallenge;
  onSuccess: () => void;
  onMistake: () => void;
}

export function CanvasSimEngine({ challenge, onSuccess, onMistake }: CanvasSimEngineProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [chaosMode, setChaosMode] = useState(false);
  const [simResult, setSimResult] = useState<{
    passed: boolean;
    messages: string[];
  } | null>(null);
  const [animating, setAnimating] = useState(false);

  const selectedNodes = useMemo(
    () =>
      selectedIds
        .map((id) => challenge.availableNodes.find((n) => n.id === id))
        .filter((n): n is NonNullable<typeof n> => Boolean(n)),
    [selectedIds, challenge.availableNodes]
  );

  const metrics = useMemo(() => {
    const rawLatency = Math.max(
      5,
      challenge.baseMetrics.latencyMs +
        selectedNodes.reduce((acc, n) => acc + n.latencyDelta, 0)
    );
    const rawThroughput = Math.max(
      10,
      challenge.baseMetrics.throughputRps +
        selectedNodes.reduce((acc, n) => acc + n.throughputBonus, 0)
    );
    const rawAvail = Math.min(
      99.99,
      Number(
        (
          challenge.baseMetrics.availabilityPct +
          selectedNodes.reduce((acc, n) => acc + n.availabilityBonus, 0)
        ).toFixed(2)
      )
    );
    const cost =
      challenge.baseMetrics.cost + selectedNodes.reduce((acc, n) => acc + n.cost, 0);

    // Optional Chaos Preview (shows what happens under a sudden 1.3x spike / AZ blip)
    const latencyMs = chaosMode ? Math.round(rawLatency * 1.18) : rawLatency;
    const throughputRps = chaosMode ? Math.round(rawThroughput * 0.92) : rawThroughput;
    const availabilityPct = chaosMode
      ? Number(Math.max(90, rawAvail - (selectedNodes.length < 2 ? 1.5 : 0.03)).toFixed(2))
      : rawAvail;

    return { latencyMs, throughputRps, availabilityPct, cost, rawLatency, rawThroughput, rawAvail };
  }, [challenge.baseMetrics, selectedNodes, chaosMode]);

  const toggleNode = (id: string) => {
    setSimResult(null);
    if (selectedIds.includes(id)) {
      setSelectedIds((prev) => prev.filter((x) => x !== id));
    } else if (selectedIds.length < challenge.maxNodes) {
      setSelectedIds((prev) => [...prev, id]);
    }
  };

  const runSimulation = () => {
    setAnimating(true);
    setTimeout(() => {
      const failures: string[] = [];
      if (metrics.rawLatency > challenge.targets.maxLatencyMs) {
        failures.push(
          `Latency too high: ${metrics.rawLatency}ms (SLA target ≤ ${challenge.targets.maxLatencyMs}ms)`
        );
      }
      if (metrics.rawThroughput < challenge.targets.minThroughputRps) {
        failures.push(
          `Throughput too low: ${metrics.rawThroughput} req/s (SLA target ≥ ${challenge.targets.minThroughputRps} req/s)`
        );
      }
      if (metrics.rawAvail < challenge.targets.minAvailabilityPct) {
        failures.push(
          `Availability too low: ${metrics.rawAvail}% (SLA target ≥ ${challenge.targets.minAvailabilityPct}%)`
        );
      }
      if (metrics.cost > challenge.targets.maxCost) {
        failures.push(
          `Over FinOps budget: $${metrics.cost}/mo (budget ≤ $${challenge.targets.maxCost}/mo)`
        );
      }

      const missingRequired = challenge.requiredNodeIds.filter(
        (req) => !selectedIds.includes(req)
      );
      if (missingRequired.length > 0) {
        const names = missingRequired
          .map((id) => challenge.availableNodes.find((n) => n.id === id)?.label || id)
          .join(', ');
        failures.push(`Missing essential architectural pillar(s): ${names}`);
      }

      const usedForbidden = (challenge.forbiddenNodeIds || []).filter((forb) =>
        selectedIds.includes(forb)
      );
      if (usedForbidden.length > 0) {
        const names = usedForbidden
          .map((id) => challenge.availableNodes.find((n) => n.id === id)?.label || id)
          .join(', ');
        failures.push(`Production anti-pattern detected — remove: ${names}`);
      }

      setAnimating(false);
      if (failures.length === 0) {
        setSimResult({
          passed: true,
          messages: [
            `All SLA & FinOps targets met! Flow verified: ${challenge.flowLabels.join(' → ')}.`,
          ],
        });
        onSuccess();
      } else {
        setSimResult({ passed: false, messages: failures });
        onMistake();
      }
    }, 450);
  };

  const latOk = metrics.latencyMs <= challenge.targets.maxLatencyMs;
  const rpsOk = metrics.throughputRps >= challenge.targets.minThroughputRps;
  const availOk = metrics.availabilityPct >= challenge.targets.minAvailabilityPct;
  const costOk = metrics.cost <= challenge.targets.maxCost;

  return (
    <div className="space-y-5">
      {/* Scenario Brief */}
      <div className="glass-card p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
            Architecture Blueprint Simulator
          </div>
          <button
            type="button"
            onClick={() => setChaosMode((c) => !c)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
              chaosMode
                ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                : 'border-slate-700 bg-surface-900 text-slate-400 hover:border-amber-400/50'
            }`}
            title="Preview how your architecture behaves during a traffic surge & single-node blip"
          >
            <Flame className="h-3.5 w-3.5" />
            {chaosMode ? 'Chaos Surge Preview: ON' : 'Preview Chaos Surge'}
          </button>
        </div>
        <p className="text-sm text-slate-200 sm:text-base">{challenge.scenario}</p>

        {/* Live Metrics vs Targets */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div
            className={`rounded-xl border p-3 ${
              latOk
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-rose-500/40 bg-rose-500/10'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <Gauge className="h-3.5 w-3.5" /> P99 Latency
            </div>
            <div className="mt-1 text-lg font-bold text-white">{metrics.latencyMs}ms</div>
            <div className="text-[11px] text-slate-400">
              Target ≤ {challenge.targets.maxLatencyMs}ms
            </div>
          </div>

          <div
            className={`rounded-xl border p-3 ${
              rpsOk
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-rose-500/40 bg-rose-500/10'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <Activity className="h-3.5 w-3.5" /> Throughput
            </div>
            <div className="mt-1 text-lg font-bold text-white">{metrics.throughputRps}/s</div>
            <div className="text-[11px] text-slate-400">
              Target ≥ {challenge.targets.minThroughputRps}/s
            </div>
          </div>

          <div
            className={`rounded-xl border p-3 ${
              availOk
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-rose-500/40 bg-rose-500/10'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Availability
            </div>
            <div className="mt-1 text-lg font-bold text-white">{metrics.availabilityPct}%</div>
            <div className="text-[11px] text-slate-400">
              Target ≥ {challenge.targets.minAvailabilityPct}%
            </div>
          </div>

          <div
            className={`rounded-xl border p-3 ${
              costOk
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-amber-500/40 bg-amber-500/10'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <DollarSign className="h-3.5 w-3.5" /> Monthly Cost
            </div>
            <div className="mt-1 text-lg font-bold text-white">${metrics.cost}</div>
            <div className="text-[11px] text-slate-400">
              Budget ≤ ${challenge.targets.maxCost}
            </div>
          </div>
        </div>
      </div>

      {/* Live Blueprint Canvas */}
      <div className="grid-bg rounded-2xl border border-slate-700/80 bg-surface-950/90 p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Active Blueprint ({selectedNodes.length}/{challenge.maxNodes} slots)
          </span>
          {selectedNodes.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedIds([]);
                setSimResult(null);
              }}
              className="text-xs text-slate-400 hover:text-rose-300"
            >
              Clear Blueprint
            </button>
          )}
        </div>

        <div className="flex min-h-[116px] flex-wrap items-center justify-center gap-3 rounded-xl border border-dashed border-slate-700 bg-surface-900/50 p-4">
          <div className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-200">
            Users / Traffic
          </div>
          <ArrowRight className={`h-4 w-4 text-slate-500 ${animating ? 'animate-pulse text-cyan-400' : ''}`} />

          {selectedNodes.length === 0 ? (
            <div className="text-xs text-slate-500">
              Click components below to deploy them into your architecture pipeline
            </div>
          ) : (
            selectedNodes.map((node, i) => (
              <React.Fragment key={node.id}>
                <button
                  type="button"
                  onClick={() => toggleNode(node.id)}
                  className={`group flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left transition ${
                    animating
                      ? 'border-cyan-400 bg-cyan-500/20 shadow-lg shadow-cyan-500/20'
                      : 'border-violet-500/40 bg-violet-500/15 hover:border-rose-400/60'
                  }`}
                  title="Click to remove"
                >
                  <NodeIcon name={node.icon} className="h-4 w-4 text-violet-300" />
                  <div>
                    <div className="text-xs font-bold text-white">{node.label}</div>
                    <div className="text-[10px] text-slate-300">
                      ${node.cost}/mo · {node.latencyDelta > 0 ? `+${node.latencyDelta}` : node.latencyDelta}ms
                    </div>
                  </div>
                  <Trash2 className="ml-1 h-3.5 w-3.5 text-slate-400 opacity-0 transition group-hover:text-rose-300 group-hover:opacity-100" />
                </button>
                {i < selectedNodes.length - 1 && (
                  <ArrowRight
                    className={`h-4 w-4 text-slate-500 ${animating ? 'animate-pulse text-cyan-400' : ''}`}
                  />
                )}
              </React.Fragment>
            ))
          )}
        </div>
      </div>

      {/* Component Palette */}
      <div>
        <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
          Available Components (Click to Add / Remove)
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {challenge.availableNodes.map((node) => {
            const active = selectedIds.includes(node.id);
            const disabled = !active && selectedIds.length >= challenge.maxNodes;
            return (
              <button
                key={node.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleNode(node.id)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/15 shadow-md shadow-cyan-500/10'
                    : 'border-slate-700/80 bg-surface-900/70 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40'
                }`}
              >
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-sm font-bold text-white">
                      <NodeIcon name={node.icon} className="h-4 w-4 text-cyan-300" />
                      {node.label}
                    </span>
                    <span className="rounded bg-surface-950 px-1.5 py-0.5 font-mono text-[11px] text-amber-300">
                      ${node.cost}
                    </span>
                  </div>
                  <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {node.category}
                  </div>
                  <p className="text-xs text-slate-400">{node.description}</p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] font-medium">
                  {node.latencyDelta !== 0 && (
                    <span
                      className={
                        node.latencyDelta < 0 ? 'text-emerald-300' : 'text-amber-300'
                      }
                    >
                      {node.latencyDelta > 0 ? `+${node.latencyDelta}` : node.latencyDelta}ms
                    </span>
                  )}
                  {node.throughputBonus > 0 && (
                    <span className="text-cyan-300">+{node.throughputBonus} req/s</span>
                  )}
                  {node.availabilityBonus > 0 && (
                    <span className="text-violet-300">+{node.availabilityBonus}% avail</span>
                  )}
                  <span className="ml-auto text-slate-400">
                    {active ? 'Deployed ✓' : <Plus className="inline h-3.5 w-3.5" />}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Run Simulation Button + Result */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          disabled={animating || selectedNodes.length === 0}
          onClick={runSimulation}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Play className="h-4 w-4" />
          {animating ? 'Simulating Traffic...' : 'Run Traffic Simulation'}
        </button>

        {simResult && (
          <div
            className={`flex-1 rounded-xl border p-3.5 text-xs sm:text-sm ${
              simResult.passed
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-100'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-100'
            }`}
          >
            <div className="mb-1 flex items-center gap-1.5 font-bold">
              {simResult.passed ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Simulation Passed!
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-300" />
                  Simulation Failed — Adjust Your Blueprint
                </>
              )}
            </div>
            <ul className="list-disc space-y-0.5 pl-5">
              {simResult.messages.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
