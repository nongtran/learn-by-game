'use client';

import React from 'react';
import {
  X,
  Compass,
  Bug,
  Shield,
  Sparkles,
  Crown,
  Gift,
  Trophy,
  Flame,
  Zap,
  Swords,
  Gem,
  Cpu,
  Cloud,
  Bot,
  Layers,
  Lock,
  Check,
} from 'lucide-react';
import { useProgress } from '@/context/ProgressContext';
import { HERO_CLASSES, RELICS, getHeroClass, RelicMeta } from '@/data/rpg';
import { getPlayerRank } from '@/lib/theme';
import { playSfx } from '@/lib/sfx';

function ClassIcon({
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

function RelicIcon({ icon, className }: { icon: RelicMeta['icon']; className?: string }) {
  switch (icon) {
    case 'flame':
      return <Flame className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'gem':
      return <Gem className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'swords':
      return <Swords className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
    case 'bot':
      return <Bot className={className} />;
    case 'layers':
      return <Layers className={className} />;
    default:
      return <Compass className={className} />;
  }
}

const RARITY_STYLES: Record<RelicMeta['rarity'], string> = {
  common: 'border-slate-600/70 bg-slate-800/60 text-slate-200',
  rare: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200',
  epic: 'border-violet-500/40 bg-violet-500/15 text-violet-200',
  legendary: 'border-amber-400/60 bg-amber-500/15 text-amber-200',
};

export function HeroProfileDrawer({ onClose }: { onClose: () => void }) {
  const { progress, setHeroClass } = useProgress();
  const activeClass = getHeroClass(progress.heroClass);
  const rank = getPlayerRank(progress.xp);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-sm">
      <div className="glass-card flex h-full w-full max-w-md flex-col overflow-y-auto rounded-none border-l border-slate-700/80 p-6 shadow-2xl sm:rounded-l-2xl">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${activeClass.gradient}`}
            >
              <ClassIcon icon={activeClass.icon} className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">{activeClass.name}</h2>
              <p className="text-xs text-cyan-300">
                Lv.{rank.level} · {rank.title} ({progress.xp} XP)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close Hero Profile"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* RPG Stats Strip */}
        <div className="mb-6 grid grid-cols-3 gap-2.5 text-center text-xs">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
            <Crown className="mx-auto mb-1 h-4 w-4 text-amber-400" />
            <div className="text-base font-extrabold text-white">
              {progress.defeatedBosses.length}
            </div>
            <div className="text-[10px] text-amber-300">Boss Crowns</div>
          </div>
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3">
            <Gift className="mx-auto mb-1 h-4 w-4 text-cyan-400" />
            <div className="text-base font-extrabold text-white">
              {progress.claimedChests.length}
            </div>
            <div className="text-[10px] text-cyan-300">Chests Opened</div>
          </div>
          <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3">
            <Sparkles className="mx-auto mb-1 h-4 w-4 text-violet-400" />
            <div className="text-base font-extrabold text-white">
              {progress.unlockedRelics.length}/{RELICS.length}
            </div>
            <div className="text-[10px] text-violet-300">Relics</div>
          </div>
        </div>

        {/* Hero Class Selector */}
        <div className="mb-6">
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
            Choose Your Hero Class (Map Avatar)
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {HERO_CLASSES.map((cls) => {
              const selected = cls.id === progress.heroClass;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => {
                    playSfx('click', progress.sfxEnabled);
                    setHeroClass(cls.id);
                  }}
                  className={`relative rounded-xl border p-3 text-left transition ${
                    selected
                      ? 'border-cyan-400 bg-cyan-500/15 shadow-md'
                      : 'border-slate-700/80 bg-surface-950/60 hover:border-slate-500'
                  }`}
                >
                  {selected && (
                    <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                  <div
                    className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br text-white ${cls.gradient}`}
                  >
                    <ClassIcon icon={cls.icon} className="h-4 w-4" />
                  </div>
                  <div className="text-xs font-bold text-white">{cls.name}</div>
                  <div className="mt-0.5 text-[10px] text-slate-400">{cls.title}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Relic Vault */}
        <div className="flex-1">
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
            Relic &amp; Badge Vault
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {RELICS.map((relic) => {
              const unlocked = progress.unlockedRelics.includes(relic.id);
              return (
                <div
                  key={relic.id}
                  className={`rounded-xl border p-3 transition ${
                    unlocked
                      ? RARITY_STYLES[relic.rarity]
                      : 'border-slate-800 bg-surface-950/50 opacity-55'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    {unlocked ? (
                      <RelicIcon icon={relic.icon} className="h-4 w-4" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-slate-500" />
                    )}
                    <span className="text-[9px] font-bold uppercase tracking-wider opacity-75">
                      {relic.rarity}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white">
                    {unlocked ? relic.name : 'Locked Relic'}
                  </div>
                  <div className="mt-0.5 text-[10px] leading-snug text-slate-400">
                    {unlocked ? relic.description : relic.hint}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
