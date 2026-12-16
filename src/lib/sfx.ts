'use client';

export type SfxName =
  | 'click'
  | 'correct'
  | 'wrong'
  | 'combo'
  | 'bossHit'
  | 'chest'
  | 'victory';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType,
  gainVal: number,
  delay = 0
) {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSfx(name: SfxName, enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (name) {
    case 'click':
      playTone(ctx, 560, 0.05, 'triangle', 0.06);
      break;
    case 'correct':
      playTone(ctx, 523.25, 0.12, 'triangle', 0.09, 0);
      playTone(ctx, 783.99, 0.18, 'triangle', 0.1, 0.08);
      break;
    case 'wrong':
      playTone(ctx, 210, 0.14, 'sawtooth', 0.07, 0);
      playTone(ctx, 165, 0.18, 'sawtooth', 0.07, 0.1);
      break;
    case 'combo':
      playTone(ctx, 587.33, 0.1, 'sine', 0.09, 0);
      playTone(ctx, 783.99, 0.1, 'sine', 0.09, 0.07);
      playTone(ctx, 1046.5, 0.18, 'triangle', 0.1, 0.14);
      break;
    case 'bossHit':
      playTone(ctx, 180, 0.09, 'square', 0.09, 0);
      playTone(ctx, 440, 0.12, 'triangle', 0.08, 0.05);
      playTone(ctx, 660, 0.15, 'triangle', 0.09, 0.11);
      break;
    case 'chest':
      playTone(ctx, 523.25, 0.11, 'triangle', 0.09, 0);
      playTone(ctx, 659.25, 0.11, 'triangle', 0.09, 0.08);
      playTone(ctx, 783.99, 0.13, 'triangle', 0.1, 0.16);
      playTone(ctx, 1046.5, 0.25, 'sine', 0.11, 0.24);
      break;
    case 'victory':
      playTone(ctx, 523.25, 0.13, 'triangle', 0.1, 0);
      playTone(ctx, 659.25, 0.13, 'triangle', 0.1, 0.1);
      playTone(ctx, 783.99, 0.15, 'triangle', 0.1, 0.2);
      playTone(ctx, 1046.5, 0.32, 'triangle', 0.12, 0.3);
      break;
  }
}
