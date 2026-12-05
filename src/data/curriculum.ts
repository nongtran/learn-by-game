import { Level, Tier, TrackId } from '@/types/curriculum';
import { JAVA_LEVELS } from './levels/java';
import { ALGORITHMS_LEVELS } from './levels/algorithms';
import { SYSTEM_DESIGN_LEVELS } from './levels/systemDesign';
import { DEV_CRAFT_LEVELS } from './levels/devCraft';
import { AWS_CLOUD_LEVELS } from './levels/awsCloud';
import { DEVOPS_LEVELS } from './levels/devops';
import { DATABASE_LEVELS } from './levels/database';
import { ENGLISH_LEVELS } from './levels/english';
import { BUSINESS_ENGLISH_LEVELS } from './levels/businessEnglish';
import { IT_ENGLISH_LEVELS } from './levels/itEnglish';
import { AI_ENGINEERING_LEVELS } from './levels/aiEngineering';
import { FRONTEND_LEVELS } from './levels/frontend';
import { DESIGN_PATTERNS_LEVELS } from './levels/designPatterns';

const TIER_RANK: Record<Tier, number> = {
  basic: 0,
  intermediate: 1,
  advanced: 2,
};

const COMBINED_ENGLISH_LEVELS: Level[] = [
  ...ENGLISH_LEVELS,
  ...BUSINESS_ENGLISH_LEVELS,
  ...IT_ENGLISH_LEVELS,
]
  .sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier] || a.order - b.order)
  .map((level, idx) => ({
    ...level,
    trackId: 'english' as TrackId,
    order: idx + 1,
  }));

export const ALL_LEVELS: Level[] = [
  ...JAVA_LEVELS,
  ...ALGORITHMS_LEVELS,
  ...SYSTEM_DESIGN_LEVELS,
  ...DEV_CRAFT_LEVELS,
  ...AWS_CLOUD_LEVELS,
  ...DEVOPS_LEVELS,
  ...DATABASE_LEVELS,
  ...COMBINED_ENGLISH_LEVELS,
  ...AI_ENGINEERING_LEVELS,
  ...FRONTEND_LEVELS,
  ...DESIGN_PATTERNS_LEVELS,
];

export function getLevelsByTrack(trackId: TrackId): Level[] {
  return ALL_LEVELS.filter((l) => l.trackId === trackId).sort((a, b) => a.order - b.order);
}

export function getLevelsByTrackAndTier(trackId: TrackId, tier: Tier): Level[] {
  return getLevelsByTrack(trackId).filter((l) => l.tier === tier);
}

export function getLevelById(levelId: string): Level | undefined {
  return ALL_LEVELS.find((l) => l.id === levelId);
}

export function getNextLevel(level: Level): Level | undefined {
  const trackLevels = getLevelsByTrack(level.trackId);
  const idx = trackLevels.findIndex((l) => l.id === level.id);
  if (idx === -1 || idx + 1 >= trackLevels.length) return undefined;
  return trackLevels[idx + 1];
}
