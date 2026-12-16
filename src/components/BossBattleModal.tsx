'use client';

import React, { useMemo, useState } from 'react';
import {
  Swords,
  Heart,
  Crown,
  X,
  Flame,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { Level } from '@/types/curriculum';
import { useProgress } from '@/context/ProgressContext';
import { getRelicById } from '@/data/rpg';
import { playSfx } from '@/lib/sfx';
import { RichText } from '@/components/RichText';

export interface BossEncounterConfig {
  bossId: string;
  bossName: string;
  bossTitle: string;
  bossTaunt: string;
  rewardXp: number;
  relicId?: string;
  levels: Level[];
}

interface BossRound {
  id: string;
  sourceTitle: string;
  prompt: string;
  options: { id: string; label: string; why?: string }[];
  correctId: string;
  explanation: string;
}

function buildBossRounds(levels: Level[]): BossRound[] {
  const rounds: BossRound[] = [];

  for (const lvl of levels) {
    // 1. Prefer lesson quickCheck questions (rich explanations!)
    for (const slide of lvl.lesson) {
      if (slide.quickCheck && slide.quickCheck.options.length >= 2) {
        const correctOpt = slide.quickCheck.options.find(
          (o) => o.id === slide.quickCheck!.correctId
        );
        rounds.push({
          id: `${lvl.id}-qc-${rounds.length}`,
          sourceTitle: lvl.title,
          prompt: slide.quickCheck.question,
          options: slide.quickCheck.options.map((o) => ({
            id: o.id,
            label: o.label,
            why: o.why,
          })),
          correctId: slide.quickCheck.correctId,
          explanation: correctOpt?.why || lvl.ahaCard.mentalModel,
        });
        break; // 1 quickCheck per level to keep variety high
      }
    }

    // 2. Pull AlgoStepper step
    if (lvl.game.engine === 'algo-stepper' && lvl.game.steps.length > 0) {
      const s = lvl.game.steps[0];
      rounds.push({
        id: `${lvl.id}-algo`,
        sourceTitle: lvl.title,
        prompt: s.question,
        options: s.options.map((o) => ({ id: o.id, label: o.label, why: o.detail })),
        correctId: s.correctOptionId,
        explanation: s.explanation,
      });
    }

    // 3. Pull OpsSim incident action
    if (lvl.game.engine === 'ops-sim' && lvl.game.subMode === 'incident') {
      const inc = lvl.game;
      const correctAct = inc.actions.find((a) => a.id === inc.correctActionId);
      rounds.push({
        id: `${lvl.id}-ops`,
        sourceTitle: `${lvl.title} (${inc.severity})`,
        prompt: `${inc.alertTitle}: ${inc.question}`,
        options: inc.actions.map((a) => ({
          id: a.id,
          label: a.label,
          why: a.outcome,
        })),
        correctId: inc.correctActionId,
        explanation: correctAct?.outcome || lvl.ahaCard.mentalModel,
      });
    }

    // 4. Pull CodeLab debug fix
    if (lvl.game.engine === 'code-lab' && lvl.game.subMode === 'debug') {
      const dbg = lvl.game;
      const correctFix = dbg.fixes.find((f) => f.id === dbg.correctFixId);
      rounds.push({
        id: `${lvl.id}-dbg`,
        sourceTitle: lvl.title,
        prompt: dbg.prompt,
        options: dbg.fixes.map((f) => ({
          id: f.id,
          label: f.code,
          why: f.explanation,
        })),
        correctId: dbg.correctFixId,
        explanation: correctFix?.explanation || lvl.ahaCard.mentalModel,
      });
    }
  }

  // Fallback: synthesize Aha! concept identification rounds if chapter had < 3 rounds
  if (rounds.length < 3 && levels.length >= 2) {
    for (const lvl of levels) {
      if (rounds.length >= 4) break;
      const distractors = levels
        .filter((other) => other.id !== lvl.id)
        .slice(0, 2);
      const opts = [
        { id: lvl.id, label: lvl.ahaCard.headline },
        ...distractors.map((d) => ({ id: d.id, label: d.ahaCard.headline })),
      ].sort((a, b) => a.label.localeCompare(b.label));

      rounds.push({
        id: `${lvl.id}-aha`,
        sourceTitle: lvl.title,
        prompt: `When facing: "${lvl.ahaCard.whenToUse}" — which core mental model applies?`,
        options: opts,
        correctId: lvl.id,
        explanation: lvl.ahaCard.mentalModel,
      });
    }
  }

  // Cap at 4 crisp high-signal rounds
  return rounds.slice(0, Math.min(4, Math.max(1, rounds.length)));
}

const MAX_PLAYER_HEARTS = 3;

export function BossBattleModal({
  boss,
  onClose,
}: {
  boss: BossEncounterConfig;
  onClose: () => void;
}) {
  const { progress, defeatBoss } = useProgress();
  const rounds = useMemo(() => buildBossRounds(boss.levels), [boss.levels]);
  const maxBossHp = rounds.length;

  const [roundIdx, setRoundIdx] = useState(0);
  const [bossHp, setBossHp] = useState(maxBossHp);
  const [playerHearts, setPlayerHearts] = useState(MAX_PLAYER_HEARTS);
  const [combo, setCombo] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [roundState, setRoundState] = useState<'active' | 'hit' | 'miss'>('active');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [bossShake, setBossShake] = useState(0);
  const [playerShake, setPlayerShake] = useState(0);
  const [outcome, setOutcome] = useState<'fighting' | 'victory' | 'defeat'>('fighting');
  const [firstTimeWin, setFirstTimeWin] = useState(false);

  const currentRound = rounds[roundIdx];
  const relic = boss.relicId ? getRelicById(boss.relicId) : undefined;

  const handleSelectOption = (optId: string) => {
    if (roundState === 'hit' || outcome !== 'fighting' || !currentRound) return;
    setSelectedId(optId);
    const chosen = currentRound.options.find((o) => o.id === optId);

    if (optId === currentRound.correctId) {
      const nextBossHp = Math.max(0, bossHp - 1);
      setBossHp(nextBossHp);
      setCombo((c) => c + 1);
      setRoundState('hit');
      setBossShake((s) => s + 1);
      setFeedback(currentRound.explanation);

      if (nextBossHp === 0) {
        playSfx('victory', progress.sfxEnabled);
        const isFirst = defeatBoss(boss.bossId, boss.rewardXp, boss.relicId);
        setFirstTimeWin(isFirst);
        setOutcome('victory');
      } else {
        playSfx('bossHit', progress.sfxEnabled);
      }
    } else {
      const nextHearts = Math.max(0, playerHearts - 1);
      setPlayerHearts(nextHearts);
      setCombo(0);
      setRoundState('miss');
      setPlayerShake((s) => s + 1);
      setFeedback(
        chosen?.why
          ? `Boss counter-attack! ${chosen.why}`
          : 'Boss counter-attack! Re-evaluate the trade-off and strike back.'
      );
      playSfx('wrong', progress.sfxEnabled);

      if (nextHearts === 0) {
        setOutcome('defeat');
      }
    }
  };

  const handleNextRound = () => {
    playSfx('click', progress.sfxEnabled);
    setRoundIdx((i) => Math.min(rounds.length - 1, i + 1));
    setSelectedId(null);
    setRoundState('active');
    setFeedback(null);
  };

  const handleRematch = () => {
    playSfx('click', progress.sfxEnabled);
    setRoundIdx(0);
    setBossHp(maxBossHp);
    setPlayerHearts(MAX_PLAYER_HEARTS);
    setCombo(0);
    setSelectedId(null);
    setRoundState('active');
    setFeedback(null);
    setOutcome('fighting');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div
        key={`player-${playerShake}`}
        className={`glass-card relative max-h-[92vh] w-full max-w-2xl overflow-y-auto border-rose-500/40 p-5 shadow-2xl sm:p-6 ${
          playerShake > 0 && roundState === 'miss' ? 'animate-dq-shake' : ''
        }`}
      >
        {/* Top Bar */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400">
            <Swords className="h-4 w-4" />
            Chapter Boss Battle
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close Boss Battle"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Boss Arena Banner */}
        <div
          key={`boss-${bossShake}`}
          className={`mb-5 rounded-2xl border border-rose-500/30 bg-gradient-to-br from-rose-950/60 via-surface-900 to-violet-950/50 p-4 ${
            bossShake > 0 ? 'animate-dq-shake' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                {boss.bossTitle}
              </div>
              <h2 className="text-lg font-extrabold text-white sm:text-xl">{boss.bossName}</h2>
              <p className="mt-0.5 text-xs italic text-slate-300">&ldquo;{boss.bossTaunt}&rdquo;</p>
            </div>

            {/* Player Hearts + Combo */}
            <div className="flex items-center gap-2">
              {combo >= 2 && (
                <span className="animate-dq-pop inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2 py-1 text-xs font-bold text-amber-300">
                  <Flame className="h-3.5 w-3.5" /> {combo}x
                </span>
              )}
              <div className="flex items-center gap-1 rounded-lg border border-rose-500/30 bg-surface-950/70 px-2.5 py-1.5">
                {Array.from({ length: MAX_PLAYER_HEARTS }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`h-4 w-4 ${
                      idx < playerHearts
                        ? 'fill-rose-500 text-rose-400'
                        : 'text-slate-700 opacity-40'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Boss HP Bar */}
          <div className="mt-3.5">
            <div className="mb-1 flex justify-between text-[11px] font-bold">
              <span className="text-rose-300">BOSS HP</span>
              <span className="font-mono text-slate-300">
                {bossHp} / {maxBossHp}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-950">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 via-orange-500 to-amber-400 transition-all duration-300"
                style={{ width: `${Math.round((bossHp / Math.max(1, maxBossHp)) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Outcome States */}
        {outcome === 'victory' ? (
          <div className="animate-dq-pop rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/25">
              <Crown className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-extrabold text-white">Boss Defeated!</h3>
            <p className="mt-1 text-sm text-emerald-300">
              Chapter Mastery Crown unlocked · +
              {firstTimeWin ? boss.rewardXp : Math.round(boss.rewardXp * 0.25)} XP
            </p>
            {relic && (
              <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200">
                <Sparkles className="h-4 w-4 text-amber-300" />
                Relic Unlocked: {relic.name}
              </div>
            )}
            <div className="mt-6">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110"
              >
                Return to Journey Map
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : outcome === 'defeat' ? (
          <div className="animate-dq-pop rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-extrabold text-white">Defeated by {boss.bossName}</h3>
            <p className="mt-1 text-sm text-slate-300">
              You ran out of hearts, but now you know its attack pattern. Jump back in!
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRematch}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110"
              >
                <RotateCcw className="h-4 w-4" />
                Rematch Boss
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-700 bg-surface-800 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:border-slate-500"
              >
                Retreat
              </button>
            </div>
          </div>
        ) : currentRound ? (
          /* Active Combat Round */
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-cyan-300">
                Round {roundIdx + 1} / {rounds.length} · {currentRound.sourceTitle}
              </span>
              <span>Strike correctly to deal 1 HP damage</span>
            </div>

            <div className="rounded-xl border border-slate-700/80 bg-surface-950/70 p-4 text-sm font-bold text-white sm:text-base">
              <RichText text={currentRound.prompt} />
            </div>

            <div className="grid gap-2.5">
              {currentRound.options.map((opt, idx) => {
                const isSelected = selectedId === opt.id;
                const isCorrect = roundState === 'hit' && opt.id === currentRound.correctId;
                const isWrong = isSelected && roundState === 'miss';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={roundState === 'hit'}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`rounded-xl border p-3.5 text-left text-xs font-medium transition sm:text-sm ${
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : isWrong
                          ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                          : 'border-slate-700 bg-surface-900/80 text-slate-200 hover:border-cyan-400/60 hover:bg-surface-800'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                        {idx + 1}
                      </span>
                      <span className="flex-1">{opt.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs sm:text-sm ${
                  roundState === 'hit'
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-100'
                    : 'border-rose-500/40 bg-rose-500/15 text-rose-100'
                }`}
              >
                <div className="flex flex-1 items-start gap-2">
                  {roundState === 'hit' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                  )}
                  <RichText text={feedback} />
                </div>
                {roundState === 'hit' && roundIdx < rounds.length - 1 && (
                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                  >
                    Next Strike <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
