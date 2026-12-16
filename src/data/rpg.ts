import { HeroClassId, Tier } from '@/types/curriculum';

export interface HeroClassMeta {
  id: HeroClassId;
  name: string;
  title: string;
  motto: string;
  perk: string;
  icon: 'compass' | 'bug' | 'shield' | 'sparkles';
  gradient: string;
  ring: string;
  badge: string;
}

export const HERO_CLASSES: HeroClassMeta[] = [
  {
    id: 'architect',
    name: 'System Architect',
    title: 'Blueprint Weaver',
    motto: 'Scale cleanly, fail gracefully, design for 10x.',
    perk: 'Master of distributed systems & clean boundaries',
    icon: 'compass',
    gradient: 'from-cyan-500 to-violet-500',
    ring: 'ring-cyan-400/60',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  },
  {
    id: 'debugger',
    name: 'Bug Hunter',
    title: 'Root-Cause Tracker',
    motto: 'Every race condition leaves a trace.',
    perk: 'Precision code tracing & algorithmic mastery',
    icon: 'bug',
    gradient: 'from-emerald-500 to-teal-500',
    ring: 'ring-emerald-400/60',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  {
    id: 'sre',
    name: 'SRE Guardian',
    title: 'Uptime Sentinel',
    motto: 'Five nines is earned in the war room.',
    perk: 'Resilient infra, SLO budgets & incident triage',
    icon: 'shield',
    gradient: 'from-amber-500 to-rose-500',
    ring: 'ring-amber-400/60',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  {
    id: 'ai-mage',
    name: 'AI Alchemist',
    title: 'Agent Orchestrator',
    motto: 'Eval first, route smart, save every token.',
    perk: 'Agentic workflows, eval harnesses & tool mastery',
    icon: 'sparkles',
    gradient: 'from-fuchsia-500 to-violet-500',
    ring: 'ring-fuchsia-400/60',
    badge: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
  },
];

export function getHeroClass(id?: HeroClassId): HeroClassMeta {
  return HERO_CLASSES.find((c) => c.id === id) ?? HERO_CLASSES[0];
}

export interface RelicMeta {
  id: string;
  name: string;
  description: string;
  hint: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: 'flame' | 'zap' | 'crown' | 'shield' | 'gem' | 'trophy' | 'swords' | 'compass' | 'cpu' | 'cloud' | 'bot' | 'layers';
}

export const RELICS: RelicMeta[] = [
  {
    id: 'relic-first-spark',
    name: 'First Spark',
    description: 'Cleared your very first Game Mode mission.',
    hint: 'Complete any level in Game Mode',
    rarity: 'common',
    icon: 'zap',
  },
  {
    id: 'relic-s-rank',
    name: 'Chrono Blade',
    description: 'Achieved an S-Rank (3★ flawless under Par Time).',
    hint: 'Beat any Game Mode level with 0 mistakes under Par Time',
    rarity: 'epic',
    icon: 'flame',
  },
  {
    id: 'relic-chest-raider',
    name: 'Cache Vault Key',
    description: 'Opened a Milestone Treasure Chest along a Journey Path.',
    hint: 'Claim any Treasure Chest on a Track or Career Path',
    rarity: 'common',
    icon: 'gem',
  },
  {
    id: 'relic-boss-slayer',
    name: 'Hydra Fang',
    description: 'Defeated your first Chapter Boss in combat.',
    hint: 'Win any Chapter Boss Battle',
    rarity: 'rare',
    icon: 'swords',
  },
  {
    id: 'relic-crown-collector',
    name: 'Triple Crown',
    description: 'Claimed 3 or more Chapter Mastery Crowns.',
    hint: 'Defeat 3 distinct Chapter Bosses',
    rarity: 'epic',
    icon: 'crown',
  },
  {
    id: 'relic-streak-keeper',
    name: 'Eternal Flame',
    description: 'Maintained a 3-day learning streak.',
    hint: 'Keep a 3+ day streak active',
    rarity: 'rare',
    icon: 'flame',
  },
  {
    id: 'relic-quest-hunter',
    name: 'Guild Medallion',
    description: 'Completed and claimed a Daily Quest.',
    hint: 'Claim any Daily Quest reward',
    rarity: 'common',
    icon: 'trophy',
  },
  {
    id: 'relic-backend-architect',
    name: 'Shard Compass',
    description: 'Conquered the Backend & Distributed Systems Journey.',
    hint: 'Defeat the final boss of Backend Architect Journey',
    rarity: 'legendary',
    icon: 'compass',
  },
  {
    id: 'relic-ai-builder',
    name: 'Token Prism',
    description: 'Conquered the AI & Agentic Systems Journey.',
    hint: 'Defeat the final boss of AI Systems Builder Journey',
    rarity: 'legendary',
    icon: 'bot',
  },
  {
    id: 'relic-fullstack-fe',
    name: 'Fiber Crystal',
    description: 'Conquered the Full-Stack TypeScript & React Journey.',
    hint: 'Defeat the final boss of Full-Stack TypeScript Journey',
    rarity: 'legendary',
    icon: 'layers',
  },
  {
    id: 'relic-cloud-sre',
    name: 'Five-Nines Aegis',
    description: 'Conquered the Cloud & SRE Production Guardian Journey.',
    hint: 'Defeat the final boss of Cloud & SRE Journey',
    rarity: 'legendary',
    icon: 'cloud',
  },
  {
    id: 'relic-interview-sprint',
    name: 'Offer Scroll',
    description: 'Conquered the Senior Tech Interview Sprint.',
    hint: 'Defeat the final boss of Tech Interview Sprint',
    rarity: 'legendary',
    icon: 'cpu',
  },
];

export function getRelicById(id: string): RelicMeta | undefined {
  return RELICS.find((r) => r.id === id);
}

export interface DailyQuestDef {
  id: 'daily-games' | 'daily-flawless' | 'daily-boss';
  title: string;
  description: string;
  target: number;
  rewardXp: number;
  metricKey: 'gameClears' | 'flawlessClears' | 'bossOrReviewClears';
}

export const DAILY_QUESTS: DailyQuestDef[] = [
  {
    id: 'daily-games',
    title: 'Field Operations',
    description: 'Clear 2 Game Mode challenges today',
    target: 2,
    rewardXp: 80,
    metricKey: 'gameClears',
  },
  {
    id: 'daily-flawless',
    title: 'Zero-Defect Deploy',
    description: 'Earn 1 flawless 3★ (or S-Rank) clear',
    target: 1,
    rewardXp: 100,
    metricKey: 'flawlessClears',
  },
  {
    id: 'daily-boss',
    title: 'Boss & Recall Drill',
    description: 'Defeat a Chapter Boss or complete 1 Daily Review card',
    target: 1,
    rewardXp: 120,
    metricKey: 'bossOrReviewClears',
  },
];

export const TIER_BOSS_PROFILES: Record<
  Tier,
  { name: string; title: string; taunt: string; rewardXp: number }
> = {
  basic: {
    name: 'The Monolith Hydra',
    title: 'Tier 1 Foundations Guardian',
    taunt: 'Think you know the fundamentals? Let us stress-test your mental models!',
    rewardXp: 140,
  },
  intermediate: {
    name: 'Latency Leviathan',
    title: 'Tier 2 Bottleneck Warden',
    taunt: 'Your p99 is spiking! Prove you can master real-world trade-offs.',
    rewardXp: 180,
  },
  advanced: {
    name: 'Split-Brain Overlord',
    title: 'Tier 3 Production Final Boss',
    taunt: 'Packets are dropping across regions. Only Staff-level instincts survive here.',
    rewardXp: 240,
  },
};
