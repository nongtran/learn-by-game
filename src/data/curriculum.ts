import { Level, Tier, TrackId } from '@/types/curriculum';
import { JAVA_LEVELS } from './levels/java';
import { ALGORITHMS_LEVELS } from './levels/algorithms';
import { SYSTEM_DESIGN_LEVELS } from './levels/systemDesign';
import { DEV_CRAFT_LEVELS } from './levels/devCraft';
import { AWS_CLOUD_LEVELS } from './levels/awsCloud';
import { DEVOPS_LEVELS } from './levels/devops';
import { DATABASE_LEVELS } from './levels/database';

export const ALL_LEVELS: Level[] = [
  ...JAVA_LEVELS,
  ...ALGORITHMS_LEVELS,
  ...SYSTEM_DESIGN_LEVELS,
  ...DEV_CRAFT_LEVELS,
  ...AWS_CLOUD_LEVELS,
  ...DEVOPS_LEVELS,
  ...DATABASE_LEVELS,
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
