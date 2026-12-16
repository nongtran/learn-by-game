'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Star,
  Lock,
  CheckCircle2,
  BookOpen,
  Gamepad2,
  Gift,
  Swords,
  Crown,
  Clock,
  Zap,
  Compass,
  Bug,
  Shield,
  Sparkles,
} from 'lucide-react';
import { Level, TrackMeta } from '@/types/curriculum';
import { useProgress } from '@/context/ProgressContext';
import { getHeroClass, getRelicById } from '@/data/rpg';
import { TRACK_ACCENTS } from '@/lib/theme';
import { playSfx } from '@/lib/sfx';
import { BossBattleModal, BossEncounterConfig } from '@/components/BossBattleModal';

export interface PathChapterData {
  id: string;
  title: string;
  subtitle: string;
  levels: Level[];
  chestId: string;
  chestRewardXp: number;
  chestRelicId?: string;
  bossId: string;
  bossName: string;
  bossTitle: string;
  bossTaunt: string;
  bossRewardXp: number;
  bossRelicId?: string;
}

type MapNodeItem =
  | { kind: 'level'; id: string; level: Level; globalIdx: number }
  | {
      kind: 'chest';
      id: string;
      chestId: string;
      rewardXp: number;
      relicId?: string;
      requiredLevelIdx: number;
    }
  | {
      kind: 'boss';
      id: string;
      boss: BossEncounterConfig;
      requiredLevelIdx: number;
    };

function HeroAvatarIcon({
  icon,
  className,
}: {
  icon: 'compass' | 'bug' | 'shield' | 'sparkles';
  className?: string;
}) {
  switch (icon) {
    case 'bug':
      return <Bug className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    default:
      return <Compass className={className} />;
  }
}

// Serpentine horizontal percentage pattern: center -> right -> center -> left
const X_PATTERN = [50, 74, 52, 26];
const NODE_SPACING_Y = 124;
const TOP_PAD_Y = 66;

export function WindingPathMap({
  chapters,
  accentKey,
  journeyId,
}: {
  chapters: PathChapterData[];
  accentKey: TrackMeta['accent'];
  journeyId?: string;
}) {
  const { progress, getLevelProgress, claimChest } = useProgress();
  const hero = getHeroClass(progress.heroClass);
  const accent = TRACK_ACCENTS[accentKey];

  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(null);
  const [activeBoss, setActiveBoss] = useState<BossEncounterConfig | null>(null);
  const [chestToast, setChestToast] = useState<string | null>(null);

  const allLevels = useMemo(() => chapters.flatMap((c) => c.levels), [chapters]);

  const isLevelCompleted = (levelId: string) => {
    const lp = getLevelProgress(levelId);
    return lp.gameStars > 0 || lp.lessonCompleted;
  };

  const isLevelUnlocked = (globalIdx: number): boolean => {
    if (progress.freeExplore || globalIdx === 0) return true;
    const prev = allLevels[globalIdx - 1];
    return prev ? isLevelCompleted(prev.id) : true;
  };

  // Current frontier level (first unlocked but not yet game-cleared level)
  const activeFrontierLevelId = useMemo(() => {
    for (let i = 0; i < allLevels.length; i++) {
      const lvl = allLevels[i];
      const lp = getLevelProgress(lvl.id);
      if (lp.gameStars === 0) {
        return lvl.id;
      }
    }
    return allLevels[allLevels.length - 1]?.id ?? null;
  }, [allLevels, getLevelProgress]);

  const handleOpenChest = (chestId: string, rewardXp: number, relicId?: string) => {
    const claimed = claimChest(chestId, rewardXp, relicId);
    if (claimed) {
      playSfx('chest', progress.sfxEnabled);
      const relic = relicId ? getRelicById(relicId) : undefined;
      setChestToast(
        `Milestone Chest Opened! +${rewardXp} XP${relic ? ` · Relic: ${relic.name}` : ''}`
      );
      window.setTimeout(() => setChestToast(null), 4000);
    }
  };

  let runningLevelIdx = 0;

  return (
    <div className="space-y-8">
      {/* Chest Loot Toast */}
      {chestToast && (
        <div className="animate-dq-pop sticky top-20 z-30 mx-auto flex max-w-lg items-center justify-center gap-2 rounded-2xl border border-amber-400/60 bg-amber-500/20 px-4 py-3 text-center text-xs font-bold text-amber-200 shadow-xl backdrop-blur-md sm:text-sm">
          <Gift className="h-4 w-4 text-amber-300" />
          <span>{chestToast}</span>
        </div>
      )}

      {chapters.map((chapter, chIdx) => {
        const startIdx = runningLevelIdx;
        const nodes: MapNodeItem[] = [];
        const chestInsertAfter = Math.max(0, Math.floor(chapter.levels.length / 2) - 1);

        chapter.levels.forEach((lvl, i) => {
          const gIdx = startIdx + i;
          nodes.push({ kind: 'level', id: lvl.id, level: lvl, globalIdx: gIdx });
          if (i === chestInsertAfter && chapter.levels.length >= 2) {
            nodes.push({
              kind: 'chest',
              id: chapter.chestId,
              chestId: chapter.chestId,
              rewardXp: chapter.chestRewardXp,
              relicId: chapter.chestRelicId,
              requiredLevelIdx: gIdx,
            });
          }
        });

        runningLevelIdx += chapter.levels.length;
        const lastChapterLevelIdx = runningLevelIdx - 1;

        nodes.push({
          kind: 'boss',
          id: chapter.bossId,
          boss: {
            bossId: chapter.bossId,
            bossName: chapter.bossName,
            bossTitle: chapter.bossTitle,
            bossTaunt: chapter.bossTaunt,
            rewardXp: chapter.bossRewardXp,
            relicId: chapter.bossRelicId,
            levels: chapter.levels,
          },
          requiredLevelIdx: lastChapterLevelIdx,
        });

        const bossDefeated = progress.defeatedBosses.includes(chapter.bossId);
        const chapterStars = chapter.levels.reduce(
          (sum, l) => sum + getLevelProgress(l.id).gameStars,
          0
        );
        const chapterMaxStars = chapter.levels.length * 3;
        const containerHeight = TOP_PAD_Y * 2 + Math.max(0, nodes.length - 1) * NODE_SPACING_Y;

        // Compute SVG coordinate points in viewBox 0..100 x 0..containerHeight
        const coords = nodes.map((_, idx) => ({
          x: X_PATTERN[(idx + chIdx * 2) % X_PATTERN.length],
          y: TOP_PAD_Y + idx * NODE_SPACING_Y,
        }));

        const selectedLevelInChapter = chapter.levels.find((l) => l.id === selectedLevelId);

        return (
          <section key={chapter.id} className="glass-card overflow-hidden p-5 sm:p-6">
            {/* Chapter Banner */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${accent.badge}`}>
                    {chapter.title}
                  </span>
                  {bossDefeated && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                      <Crown className="h-3 w-3" /> Mastery Crown
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-slate-400 sm:text-sm">{chapter.subtitle}</p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>
                  {chapterStars} / {chapterMaxStars}
                </span>
              </div>
            </div>

            {/* Winding SVG Path Canvas */}
            <div className="grid-bg relative mx-auto max-w-2xl rounded-2xl border border-slate-800/70 bg-surface-950/60 px-4">
              <div className="relative w-full" style={{ height: `${containerHeight}px` }}>
                {/* Connecting Cubic Bezier SVG Path */}
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox={`0 0 100 ${containerHeight}`}
                  preserveAspectRatio="none"
                >
                  {coords.map((pt, idx) => {
                    if (idx === coords.length - 1) return null;
                    const next = coords[idx + 1];
                    const midY = (pt.y + next.y) / 2;
                    const d = `M ${pt.x} ${pt.y} C ${pt.x} ${midY}, ${next.x} ${midY}, ${next.x} ${next.y}`;
                    const node = nodes[idx];
                    const isLit =
                      node.kind === 'level'
                        ? isLevelCompleted(node.level.id)
                        : node.kind === 'chest'
                          ? progress.claimedChests.includes(node.chestId)
                          : bossDefeated;

                    return (
                      <path
                        key={`seg-${idx}`}
                        d={d}
                        fill="none"
                        stroke={isLit ? '#22d3ee' : '#334155'}
                        strokeWidth={isLit ? 1.5 : 1.1}
                        strokeDasharray={isLit ? undefined : '2.5 2.5'}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        style={{
                          strokeWidth: isLit ? '4px' : '3px',
                          opacity: isLit ? 0.85 : 0.6,
                        }}
                      />
                    );
                  })}
                </svg>

                {/* Interactive Path Nodes */}
                {nodes.map((node, idx) => {
                  const pt = coords[idx];
                  const posStyle: React.CSSProperties = {
                    left: `${pt.x}%`,
                    top: `${pt.y}px`,
                    transform: 'translate(-50%, -50%)',
                  };

                  if (node.kind === 'level') {
                    const unlocked = isLevelUnlocked(node.globalIdx);
                    const lp = getLevelProgress(node.level.id);
                    const isFrontier = node.level.id === activeFrontierLevelId;
                    const isSelected = node.level.id === selectedLevelId;
                    const cleared = lp.gameStars > 0;

                    return (
                      <div key={node.id} style={posStyle} className="absolute z-10 flex flex-col items-center">
                        {/* Floating Hero Avatar perched above active frontier node */}
                        {isFrontier && (
                          <div
                            className={`animate-dq-float mb-1.5 flex items-center gap-1.5 rounded-full border border-white/20 bg-gradient-to-r px-2.5 py-1 text-[10px] font-bold text-white shadow-lg ${hero.gradient}`}
                          >
                            <HeroAvatarIcon icon={hero.icon} className="h-3 w-3" />
                            <span>You</span>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            if (!unlocked) return;
                            playSfx('click', progress.sfxEnabled);
                            setSelectedLevelId(isSelected ? null : node.level.id);
                          }}
                          disabled={!unlocked}
                          className={`group relative flex h-16 w-16 items-center justify-center rounded-full border-2 transition-all sm:h-[68px] sm:w-[68px] ${
                            !unlocked
                              ? 'cursor-not-allowed border-slate-700 bg-surface-900/90 text-slate-600'
                              : isSelected
                                ? 'scale-110 border-cyan-300 bg-gradient-to-br from-cyan-500 to-emerald-500 text-slate-950 shadow-xl shadow-cyan-500/35'
                                : cleared
                                  ? 'border-emerald-400 bg-gradient-to-br from-emerald-500/25 to-cyan-500/20 text-white shadow-lg shadow-emerald-500/20 hover:scale-105'
                                  : isFrontier
                                    ? 'border-cyan-400 bg-gradient-to-br from-cyan-500/30 to-violet-500/30 text-white shadow-lg shadow-cyan-500/30 hover:scale-105'
                                    : 'border-slate-600 bg-surface-800 text-slate-200 hover:scale-105 hover:border-cyan-400/70'
                          }`}
                        >
                          {isFrontier && !cleared && (
                            <span className="animate-dq-pulse-ring pointer-events-none absolute inset-0 rounded-full border-2 border-cyan-400" />
                          )}

                          {!unlocked ? (
                            <Lock className="h-5 w-5" />
                          ) : (
                            <div className="flex flex-col items-center leading-none">
                              <span className="font-mono text-xs font-extrabold">
                                {node.globalIdx + 1}
                              </span>
                              {lp.bestRank ? (
                                <span className="mt-0.5 rounded bg-amber-400 px-1 text-[9px] font-black text-slate-950">
                                  {lp.bestRank}
                                </span>
                              ) : cleared ? (
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 text-emerald-300" />
                              ) : (
                                <Gamepad2 className="mt-0.5 h-3.5 w-3.5 opacity-80" />
                              )}
                            </div>
                          )}
                        </button>

                        {/* Node Label + Stars */}
                        <div className="mt-1.5 flex w-36 flex-col items-center text-center sm:w-44">
                          <span
                            className={`line-clamp-1 rounded-md bg-surface-950/85 px-2 py-0.5 text-[11px] font-bold ${
                              unlocked ? 'text-white' : 'text-slate-500'
                            }`}
                          >
                            {node.level.title}
                          </span>
                          {unlocked && (
                            <div className="mt-0.5 flex items-center gap-0.5">
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`h-3 w-3 ${
                                    s <= lp.gameStars
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-700'
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  if (node.kind === 'chest') {
                    const claimed = progress.claimedChests.includes(node.chestId);
                    const chestUnlocked =
                      progress.freeExplore ||
                      isLevelCompleted(allLevels[node.requiredLevelIdx]?.id || '');

                    return (
                      <div key={node.id} style={posStyle} className="absolute z-10 flex flex-col items-center">
                        <button
                          type="button"
                          disabled={!chestUnlocked || claimed}
                          onClick={() =>
                            handleOpenChest(node.chestId, node.rewardXp, node.relicId)
                          }
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 transition-all ${
                            claimed
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                              : chestUnlocked
                                ? 'animate-bounce border-amber-400 bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/35 hover:scale-110'
                                : 'cursor-not-allowed border-slate-700 bg-surface-900 text-slate-600'
                          }`}
                          title={
                            claimed
                              ? 'Milestone Chest Claimed'
                              : chestUnlocked
                                ? `Open Chest (+${node.rewardXp} XP)`
                                : 'Clear the previous quest to unlock this chest'
                          }
                        >
                          <Gift className="h-5 w-5" />
                        </button>
                        <span className="mt-1 rounded bg-surface-950/85 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          {claimed ? 'Claimed ✓' : chestUnlocked ? `Open +${node.rewardXp} XP` : 'Chest'}
                        </span>
                      </div>
                    );
                  }

                  // Boss Node
                  const bossUnlocked =
                    progress.freeExplore ||
                    isLevelCompleted(allLevels[node.requiredLevelIdx]?.id || '');

                  return (
                    <div key={node.id} style={posStyle} className="absolute z-10 flex flex-col items-center">
                      <button
                        type="button"
                        disabled={!bossUnlocked}
                        onClick={() => {
                          playSfx('click', progress.sfxEnabled);
                          setActiveBoss(node.boss);
                        }}
                        className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 transition-all ${
                          bossDefeated
                            ? 'border-amber-400 bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-xl shadow-amber-500/30 hover:scale-105'
                            : bossUnlocked
                              ? 'border-rose-400 bg-gradient-to-br from-rose-500 to-violet-600 text-white shadow-xl shadow-rose-500/30 hover:scale-105'
                              : 'cursor-not-allowed border-slate-700 bg-surface-900 text-slate-600'
                        }`}
                        title={
                          bossUnlocked
                            ? `Challenge ${node.boss.bossName}`
                            : 'Complete the chapter quests to unlock the Boss Gate'
                        }
                      >
                        {bossDefeated ? (
                          <Crown className="h-7 w-7" />
                        ) : (
                          <Swords className="h-7 w-7" />
                        )}
                      </button>
                      <span
                        className={`mt-1 rounded bg-surface-950/90 px-2 py-0.5 text-[11px] font-extrabold ${
                          bossDefeated
                            ? 'text-amber-300'
                            : bossUnlocked
                              ? 'text-rose-300'
                              : 'text-slate-500'
                        }`}
                      >
                        {bossDefeated ? `${node.boss.bossName} ✓` : `BOSS: ${node.boss.bossName}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Quest Action Drawer */}
            {selectedLevelInChapter && (
              <div className="animate-dq-pop mt-5 rounded-2xl border border-cyan-500/40 bg-gradient-to-r from-surface-900 via-surface-800/90 to-surface-900 p-4 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono font-bold text-cyan-300">
                        Engine: {selectedLevelInChapter.game.engine}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Clock className="h-3 w-3" /> {selectedLevelInChapter.estimatedMinutes}m
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">
                        <Zap className="h-3 w-3" /> +{selectedLevelInChapter.xpReward} XP
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-extrabold text-white">
                      {selectedLevelInChapter.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {selectedLevelInChapter.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/play/${selectedLevelInChapter.id}/?mode=lesson${
                        journeyId ? `&journey=${journeyId}` : ''
                      }`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                    >
                      <BookOpen className="h-4 w-4" />
                      Study Lesson
                    </Link>
                    <Link
                      href={`/play/${selectedLevelInChapter.id}/?mode=game${
                        journeyId ? `&journey=${journeyId}` : ''
                      }`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
                    >
                      <Gamepad2 className="h-4 w-4" />
                      Play Game Mode
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </section>
        );
      })}

      {/* Boss Battle Modal */}
      {activeBoss && (
        <BossBattleModal boss={activeBoss} onClose={() => setActiveBoss(null)} />
      )}
    </div>
  );
}
