import { Tier, TrackMeta } from '@/types/curriculum';

export const TRACK_ACCENTS: Record<
  TrackMeta['accent'],
  {
    bg: string;
    border: string;
    text: string;
    badge: string;
    glow: string;
    bar: string;
  }
> = {
  orange: {
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30 hover:border-orange-400/60',
    text: 'text-orange-400',
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    glow: 'shadow-orange-500/10',
    bar: 'bg-gradient-to-r from-orange-500 to-amber-400',
  },
  cyan: {
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/30 hover:border-cyan-400/60',
    text: 'text-cyan-400',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    glow: 'shadow-cyan-500/10',
    bar: 'bg-gradient-to-r from-cyan-500 to-sky-400',
  },
  violet: {
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/30 hover:border-violet-400/60',
    text: 'text-violet-400',
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    glow: 'shadow-violet-500/10',
    bar: 'bg-gradient-to-r from-violet-500 to-fuchsia-400',
  },
  emerald: {
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30 hover:border-emerald-400/60',
    text: 'text-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    glow: 'shadow-emerald-500/10',
    bar: 'bg-gradient-to-r from-emerald-500 to-teal-400',
  },
  amber: {
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30 hover:border-amber-400/60',
    text: 'text-amber-400',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    glow: 'shadow-amber-500/10',
    bar: 'bg-gradient-to-r from-amber-500 to-yellow-400',
  },
  sky: {
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/30 hover:border-sky-400/60',
    text: 'text-sky-400',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    glow: 'shadow-sky-500/10',
    bar: 'bg-gradient-to-r from-sky-500 to-blue-400',
  },
  rose: {
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/30 hover:border-rose-400/60',
    text: 'text-rose-400',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    glow: 'shadow-rose-500/10',
    bar: 'bg-gradient-to-r from-rose-500 to-pink-400',
  },
  indigo: {
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/30 hover:border-indigo-400/60',
    text: 'text-indigo-400',
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    glow: 'shadow-indigo-500/10',
    bar: 'bg-gradient-to-r from-indigo-500 to-blue-400',
  },
  teal: {
    bg: 'bg-teal-500/10',
    border: 'border-teal-500/30 hover:border-teal-400/60',
    text: 'text-teal-400',
    badge: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
    glow: 'shadow-teal-500/10',
    bar: 'bg-gradient-to-r from-teal-500 to-emerald-400',
  },
  fuchsia: {
    bg: 'bg-fuchsia-500/10',
    border: 'border-fuchsia-500/30 hover:border-fuchsia-400/60',
    text: 'text-fuchsia-400',
    badge: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
    glow: 'shadow-fuchsia-500/10',
    bar: 'bg-gradient-to-r from-fuchsia-500 to-purple-400',
  },
};

export const TIER_STYLES: Record<Tier, { label: string; badge: string; dot: string }> = {
  basic: {
    label: 'Basic',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  intermediate: {
    label: 'Intermediate',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
  },
  advanced: {
    label: 'Advanced',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    dot: 'bg-rose-400',
  },
};

export function getPlayerRank(xp: number): { title: string; level: number; nextXp: number; pct: number } {
  const level = Math.floor(xp / 250) + 1;
  const currentLevelXp = (level - 1) * 250;
  const nextXp = level * 250;
  const pct = Math.min(100, Math.round(((xp - currentLevelXp) / 250) * 100));

  const titles = [
    'Apprentice Dev',
    'Code Explorer',
    'Systems Builder',
    'Cloud Crafter',
    'Distributed Engineer',
    'Staff Architect',
    'Principal Legend',
  ];
  const title = titles[Math.min(titles.length - 1, Math.floor((level - 1) / 2))];
  return { title, level, nextXp, pct };
}
