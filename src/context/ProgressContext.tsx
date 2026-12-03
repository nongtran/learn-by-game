'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { LevelProgress, UserProgress } from '@/types/curriculum';

const STORAGE_KEY = 'devquest_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  version: 1,
  xp: 0,
  streakDays: 1,
  lastActiveDate: null,
  freeExplore: false,
  lastVisitedLevelId: null,
  levels: {},
};

interface ProgressContextValue {
  progress: UserProgress;
  hydrated: boolean;
  completeLesson: (levelId: string) => void;
  completeGame: (levelId: string, stars: 1 | 2 | 3, xpReward: number) => void;
  setLastVisitedLevel: (levelId: string) => void;
  toggleFreeExplore: () => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => { ok: boolean; error?: string };
  resetProgress: () => void;
  getLevelProgress: (levelId: string) => LevelProgress;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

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
        setProgress({
          ...DEFAULT_PROGRESS,
          ...parsed,
          levels: parsed.levels || {},
        });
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
        return {
          ...prev,
          ...streak,
          xp: prev.xp + bonusXp,
          lastVisitedLevelId: levelId,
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
    (levelId: string, stars: 1 | 2 | 3, xpReward: number) => {
      persist((prev) => {
        const existing = prev.levels[levelId] || {
          lessonCompleted: false,
          gameStars: 0,
          bestXp: 0,
          attempts: 0,
          lastPlayedAt: new Date().toISOString(),
        };
        const earnedXp = Math.round((xpReward * stars) / 3);
        const xpDelta = Math.max(0, earnedXp - existing.bestXp);
        const streak = updateStreak(prev);
        return {
          ...prev,
          ...streak,
          xp: prev.xp + xpDelta,
          lastVisitedLevelId: levelId,
          levels: {
            ...prev.levels,
            [levelId]: {
              ...existing,
              gameStars: Math.max(existing.gameStars, stars) as 0 | 1 | 2 | 3,
              bestXp: Math.max(existing.bestXp, earnedXp),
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
        const merged: UserProgress = {
          ...DEFAULT_PROGRESS,
          ...parsed,
          levels: parsed.levels || {},
        };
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
    setProgress(DEFAULT_PROGRESS);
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
