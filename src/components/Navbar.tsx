'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Gamepad2,
  Flame,
  Zap,
  Unlock,
  Lock,
  Download,
  Upload,
  RotateCcw,
  Swords,
  X,
  Check,
  Sun,
  Moon,
  Compass,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useProgress } from '@/context/ProgressContext';
import { useTheme } from '@/context/ThemeContext';
import { getPlayerRank } from '@/lib/theme';
import { getHeroClass } from '@/data/rpg';
import { playSfx } from '@/lib/sfx';
import { HeroProfileDrawer } from '@/components/HeroProfileDrawer';

export function Navbar() {
  const {
    progress,
    toggleFreeExplore,
    toggleSfx,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  } = useProgress();
  const { theme, toggleTheme } = useTheme();
  const [showDataModal, setShowDataModal] = useState(false);
  const [showHeroDrawer, setShowHeroDrawer] = useState(false);
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const rank = getPlayerRank(progress.xp);
  const hero = getHeroClass(progress.heroClass);

  const handleCopyExport = async () => {
    const json = exportProgressJson();
    try {
      await navigator.clipboard.writeText(json);
      setStatusMsg('Progress JSON copied to clipboard!');
    } catch {
      setImportText(json);
      setStatusMsg('Exported JSON loaded into box below — copy it manually.');
    }
  };

  const handleDownloadExport = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devquest-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Downloaded backup JSON file.');
  };

  const handleImport = () => {
    if (!importText.trim()) {
      setStatusMsg('Paste your exported JSON first.');
      return;
    }
    const res = importProgressJson(importText);
    if (res.ok) {
      setStatusMsg('Progress restored successfully!');
      setImportText('');
    } else {
      setStatusMsg(res.error || 'Import failed.');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-surface-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          {/* Brand */}
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 shadow-lg shadow-cyan-500/20 transition-transform group-hover:scale-105">
              <Gamepad2 className="h-5 w-5 text-white" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5 font-bold tracking-tight text-white">
                <span>DevQuest</span>
                <span className="hidden rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 sm:inline">
                  Learn by Game
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-400 md:block">
                Learning Journeys · Boss Battles · Lesson + Game Mode
              </p>
            </div>
          </Link>

          {/* HUD Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Career Journeys */}
            <Link
              href="/journeys/"
              className="flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400/60 hover:bg-cyan-500/20"
              title="Curated Cross-Track Career Learning Journeys"
            >
              <Compass className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Journeys</span>
            </Link>

            {/* Quick Review */}
            <Link
              href="/review/"
              className="flex items-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1.5 text-xs font-medium text-violet-300 transition hover:border-violet-400/60 hover:bg-violet-500/20"
              title="Spaced-Repetition Quick Review"
            >
              <Swords className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Daily Boss</span>
            </Link>

            {/* Free Explore Toggle */}
            <button
              type="button"
              onClick={toggleFreeExplore}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                progress.freeExplore
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-700 bg-surface-800/80 text-slate-300 hover:border-slate-600'
              }`}
              title="Unlock all levels immediately without sequential gating"
            >
              {progress.freeExplore ? (
                <Unlock className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span className="hidden lg:inline">
                {progress.freeExplore ? 'Free Explore: ON' : 'Guided Path'}
              </span>
            </button>

            {/* Streak */}
            <div
              className="hidden items-center gap-1 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-300 sm:flex"
              title="Daily learning streak"
            >
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <span>{progress.streakDays}d</span>
            </div>

            {/* Hero Profile / XP & Level Pill */}
            <button
              type="button"
              onClick={() => {
                playSfx('click', progress.sfxEnabled);
                setShowHeroDrawer(true);
              }}
              className="flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1.5 text-xs transition hover:border-cyan-400/60 hover:bg-cyan-500/20"
              title={`${hero.name} (${rank.title}) — Click to open Hero Profile & Relics`}
            >
              <Zap className="h-3.5 w-3.5 text-cyan-400" />
              <span className="font-bold text-cyan-200">{progress.xp} XP</span>
              <span className="hidden text-slate-400 md:inline">· Lv.{rank.level}</span>
            </button>

            {/* SFX Toggle */}
            <button
              type="button"
              onClick={() => {
                toggleSfx();
                if (!progress.sfxEnabled) playSfx('click', true);
              }}
              className="rounded-lg border border-slate-700 bg-surface-800/80 p-1.5 text-slate-300 transition hover:border-cyan-500/60 hover:text-cyan-300"
              title={progress.sfxEnabled ? 'Mute Game SFX' : 'Enable Game SFX'}
              aria-label={progress.sfxEnabled ? 'Mute Game SFX' : 'Enable Game SFX'}
            >
              {progress.sfxEnabled ? (
                <Volume2 className="h-4 w-4 text-cyan-400" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-500" />
              )}
            </button>

            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border border-slate-700 bg-surface-800/80 p-1.5 text-slate-300 transition hover:border-cyan-500/60 hover:text-cyan-300"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-violet-600" />
              )}
            </button>

            {/* Backup/Restore */}
            <button
              type="button"
              onClick={() => {
                setStatusMsg(null);
                setShowDataModal(true);
              }}
              className="rounded-lg border border-slate-700 bg-surface-800/80 p-1.5 text-slate-300 transition hover:border-slate-500 hover:text-slate-900 dark:hover:text-white"
              title="Backup or Restore Progress (Local JSON)"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Profile & Relics Drawer */}
      {showHeroDrawer && <HeroProfileDrawer onClose={() => setShowHeroDrawer(false)} />}

      {/* Progress Backup/Import Modal */}
      {showDataModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Progress Backup & Restore</h2>
                <p className="text-xs text-slate-400">
                  100% static app — your progress lives in this browser&apos;s localStorage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDataModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadExport}
                className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                <Download className="h-3.5 w-3.5" />
                Download JSON Backup
              </button>
              <button
                type="button"
                onClick={handleCopyExport}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surface-800 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-500"
              >
                <Check className="h-3.5 w-3.5" />
                Copy JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Reset all local XP, stars, and completed lessons?')) {
                    resetProgress();
                    setStatusMsg('Progress reset.');
                  }
                }}
                className="ml-auto flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Restore from JSON
            </label>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={5}
              placeholder="Paste exported JSON here..."
              className="w-full rounded-xl border border-slate-700 bg-surface-950 p-3 font-mono text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-cyan-300">{statusMsg}</span>
              <button
                type="button"
                onClick={handleImport}
                className="flex items-center gap-1.5 rounded-lg bg-violet-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-400"
              >
                <Upload className="h-3.5 w-3.5" />
                Import Progress
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
