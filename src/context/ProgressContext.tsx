'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  ArcadeRank,
  DailyQuestProgress,
  HeroClassId,
  LevelProgress,
  UserProgress,
} from '@/types/curriculum';

const STORAGE_KEY = 'devquest_progress_v1';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function createDailyQuestState(date = todayIso()): DailyQuestProgress {
  return {
    date,
    gameClears: 0,
    flawlessClears: 0,
    bossOrReviewClears: 0,
    claimedIds: [],
  };
}

const DEFAULT_PROGRESS: UserProgress = {
  version: 2,
  xp: 0,
  streakDays: 1,
  lastActiveDate: null,
  freeExplore: false,
  lastVisitedLevelId: null,
  levels: {},
  heroClass: 'architect',
  sfxEnabled: true,
  claimedChests: [],
  defeatedBosses: [],
  unlockedRelics: [],
  dailyQuests: createDailyQuestState(),
};

const RANK_ORDER: Record<ArcadeRank, number> = {
  C: 1,
  B: 2,
  A: 3,
  S: 4,
};

function normalizeProgress(raw: Partial<UserProgress> | null | undefined): UserProgress {
  const today = todayIso();
  const existingDaily = raw?.dailyQuests;
  const dailyQuests: DailyQuestProgress =
    existingDaily && existingDaily.date === today
      ? {
          date: today,
          gameClears: existingDaily.gameClears || 0,
          flawlessClears: existingDaily.flawlessClears || 0,
          bossOrReviewClears: existingDaily.bossOrReviewClears || 0,
          claimedIds: Array.isArray(existingDaily.claimedIds) ? existingDaily.claimedIds : [],
        }
      : createDailyQuestState(today);

  return {
    ...DEFAULT_PROGRESS,
    ...raw,
    version: 2,
    levels: raw?.levels || {},
    heroClass: raw?.heroClass || 'architect',
    sfxEnabled: raw?.sfxEnabled ?? true,
    claimedChests: Array.isArray(raw?.claimedChests) ? raw.claimedChests : [],
    defeatedBosses: Array.isArray(raw?.defeatedBosses) ? raw.defeatedBosses : [],
    unlockedRelics: Array.isArray(raw?.unlockedRelics) ? raw.unlockedRelics : [],
    dailyQuests,
  };
}

function addUnique(list: string[], ...items: (string | undefined)[]): string[] {
  const set = new Set(list);
  for (const item of items) {
    if (item) set.add(item);
  }
  return Array.from(set);
}

function ensureDailyForToday(prev: UserProgress): DailyQuestProgress {
  const today = todayIso();
  if (prev.dailyQuests && prev.dailyQuests.date === today) {
    return prev.dailyQuests;
  }
  return createDailyQuestState(today);
}

export interface CompleteGameMeta {
  timeSec?: number;
  rank?: ArcadeRank;
  bonusXp?: number;
}

interface ProgressContextValue {
  progress: UserProgress;
  hydrated: boolean;
  completeLesson: (levelId: string) => void;
  completeGame: (
    levelId: string,
    stars: 1 | 2 | 3,
    xpReward: number,
    meta?: CompleteGameMeta
  ) => void;
  setLastVisitedLevel: (levelId: string) => void;
  toggleFreeExplore: () => void;
  setHeroClass: (heroClass: HeroClassId) => void;
  toggleSfx: () => void;
  claimChest: (chestId: string, bonusXp: number, relicId?: string) => boolean;
  defeatBoss: (bossId: string, bonusXp: number, relicId?: string) => boolean;
  claimDailyQuest: (questId: string, bonusXp: number) => boolean;
  recordReviewClear: () => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => { ok: boolean; error?: string };
  resetProgress: () => void;
  getLevelProgress: (levelId: string) => LevelProgress;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function updateStreak(prev: UserProgress): Pick<UserProgress, 'streakDays' | 'lastActiveDate'> {
  const today = todayIso();
  if (!prev.lastActiveDate) {
    return { streakDays: 1, lastActiveDate: today };
  }
  if (prev.lastActiveDate === today) {
    return { streakDays: prev.streakDays, lastActiveDate: today };
  }
  const prevDate = new Date(prev.lastActiveDate);
  const currDate = new Date(today);
  const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return { streakDays: prev.streakDays + 1, lastActiveDate: today };
  }
  return { streakDays: 1, lastActiveDate: today };
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<UserProgress>;
        setProgress(normalizeProgress(parsed));
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, []);

  const completeLesson = useCallback(
    (levelId: string) => {
      persist((prev) => {
        const existing = prev.levels[levelId] || {
          lessonCompleted: false,
          gameStars: 0,
          bestXp: 0,
          attempts: 0,
          lastPlayedAt: new Date().toISOString(),
        };
        const bonusXp = existing.lessonCompleted ? 0 : 25;
        const streak = updateStreak(prev);
        const unlockedRelics =
          streak.streakDays >= 3
            ? addUnique(prev.unlockedRelics, 'relic-streak-keeper')
            : prev.unlockedRelics;

        return {
          ...prev,
          ...streak,
          xp: prev.xp + bonusXp,
          lastVisitedLevelId: levelId,
          unlockedRelics,
          levels: {
            ...prev.levels,
            [levelId]: {
              ...existing,
              lessonCompleted: true,
              lastPlayedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [persist]
  );

  const completeGame = useCallback(
    (levelId: string, stars: 1 | 2 | 3, xpReward: number, meta?: CompleteGameMeta) => {
      persist((prev) => {
        const existing = prev.levels[levelId] || {
          lessonCompleted: false,
          gameStars: 0,
          bestXp: 0,
          attempts: 0,
          lastPlayedAt: new Date().toISOString(),
        };
        const earnedXp = Math.round((xpReward * stars) / 3) + (meta?.bonusXp || 0);
        const xpDelta = Math.max(0, earnedXp - existing.bestXp);
        const streak = updateStreak(prev);
        const daily = ensureDailyForToday(prev);

        const nextRank =
          meta?.rank &&
          (!existing.bestRank || RANK_ORDER[meta.rank] > RANK_ORDER[existing.bestRank])
            ? meta.rank
            : existing.bestRank;

        const nextBestTime =
          typeof meta?.timeSec === 'number' && meta.timeSec > 0
            ? existing.bestTimeSec
              ? Math.min(existing.bestTimeSec, meta.timeSec)
              : meta.timeSec
            : existing.bestTimeSec;

        const unlockedRelics = addUnique(
          prev.unlockedRelics,
          'relic-first-spark',
          meta?.rank === 'S' ? 'relic-s-rank' : undefined,
          streak.streakDays >= 3 ? 'relic-streak-keeper' : undefined
        );

        return {
          ...prev,
          ...streak,
          xp: prev.xp + xpDelta,
          lastVisitedLevelId: levelId,
          unlockedRelics,
          dailyQuests: {
            ...daily,
            gameClears: daily.gameClears + 1,
            flawlessClears: daily.flawlessClears + (stars === 3 ? 1 : 0),
          },
          levels: {
            ...prev.levels,
            [levelId]: {
              ...existing,
              gameStars: Math.max(existing.gameStars, stars) as 0 | 1 | 2 | 3,
              bestXp: Math.max(existing.bestXp, earnedXp),
              bestTimeSec: nextBestTime,
              bestRank: nextRank,
              attempts: existing.attempts + 1,
              lastPlayedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [persist]
  );

  const setLastVisitedLevel = useCallback(
    (levelId: string) => {
      persist((prev) => ({
        ...prev,
        lastVisitedLevelId: levelId,
      }));
    },
    [persist]
  );

  const toggleFreeExplore = useCallback(() => {
    persist((prev) => ({
      ...prev,
      freeExplore: !prev.freeExplore,
    }));
  }, [persist]);

  const setHeroClass = useCallback(
    (heroClass: HeroClassId) => {
      persist((prev) => ({
        ...prev,
        heroClass,
      }));
    },
    [persist]
  );

  const toggleSfx = useCallback(() => {
    persist((prev) => ({
      ...prev,
      sfxEnabled: !prev.sfxEnabled,
    }));
  }, [persist]);

  const claimChest = useCallback(
    (chestId: string, bonusXp: number, relicId?: string): boolean => {
      let claimedNow = false;
      persist((prev) => {
        if (prev.claimedChests.includes(chestId)) return prev;
        claimedNow = true;
        const streak = updateStreak(prev);
        return {
          ...prev,
          ...streak,
          xp: prev.xp + bonusXp,
          claimedChests: addUnique(prev.claimedChests, chestId),
          unlockedRelics: addUnique(prev.unlockedRelics, 'relic-chest-raider', relicId),
        };
      });
      return claimedNow;
    },
    [persist]
  );

  const defeatBoss = useCallback(
    (bossId: string, bonusXp: number, relicId?: string): boolean => {
      let firstDefeat = false;
      persist((prev) => {
        const alreadyDefeated = prev.defeatedBosses.includes(bossId);
        firstDefeat = !alreadyDefeated;
        const nextBosses = addUnique(prev.defeatedBosses, bossId);
        const daily = ensureDailyForToday(prev);
        const streak = updateStreak(prev);
        return {
          ...prev,
          ...streak,
          xp: prev.xp + (alreadyDefeated ? Math.round(bonusXp * 0.25) : bonusXp),
          defeatedBosses: nextBosses,
          unlockedRelics: addUnique(
            prev.unlockedRelics,
            'relic-boss-slayer',
            relicId,
            nextBosses.length >= 3 ? 'relic-crown-collector' : undefined
          ),
          dailyQuests: {
            ...daily,
            bossOrReviewClears: daily.bossOrReviewClears + 1,
          },
        };
      });
      return firstDefeat;
    },
    [persist]
  );

  const claimDailyQuest = useCallback(
    (questId: string, bonusXp: number): boolean => {
      let claimed = false;
      persist((prev) => {
        const daily = ensureDailyForToday(prev);
        if (daily.claimedIds.includes(questId)) return prev;
        claimed = true;
        return {
          ...prev,
          xp: prev.xp + bonusXp,
          unlockedRelics: addUnique(prev.unlockedRelics, 'relic-quest-hunter'),
          dailyQuests: {
            ...daily,
            claimedIds: addUnique(daily.claimedIds, questId),
          },
        };
      });
      return claimed;
    },
    [persist]
  );

  const recordReviewClear = useCallback(() => {
    persist((prev) => {
      const daily = ensureDailyForToday(prev);
      const streak = updateStreak(prev);
      return {
        ...prev,
        ...streak,
        dailyQuests: {
          ...daily,
          bossOrReviewClears: daily.bossOrReviewClears + 1,
        },
      };
    });
  }, [persist]);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(progress, null, 2);
  }, [progress]);

  const importProgressJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(raw) as Partial<UserProgress>;
        if (!parsed || typeof parsed !== 'object' || typeof parsed.levels !== 'object') {
          return { ok: false, error: 'Invalid progress file format.' };
        }
        const merged = normalizeProgress(parsed);
        setProgress(merged);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON.' };
      }
    },
    []
  );

  const resetProgress = useCallback(() => {
    const fresh = normalizeProgress(null);
    setProgress(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const getLevelProgress = useCallback(
    (levelId: string): LevelProgress => {
      return (
        progress.levels[levelId] || {
          lessonCompleted: false,
          gameStars: 0,
          bestXp: 0,
          attempts: 0,
          lastPlayedAt: '',
        }
      );
    },
    [progress.levels]
  );

  return (
    <ProgressContext.Provider
      value={{
        progress,
        hydrated,
        completeLesson,
        completeGame,
        setLastVisitedLevel,
        toggleFreeExplore,
        setHeroClass,
        toggleSfx,
        claimChest,
        defeatBoss,
        claimDailyQuest,
        recordReviewClear,
        exportProgressJson,
        importProgressJson,
        resetProgress,
        getLevelProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return ctx;
}
