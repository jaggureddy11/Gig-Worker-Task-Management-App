import { create } from 'zustand';

export interface LogoTargetRect {
  x: number;
  y: number;
  width: number;
  height: number;
  targetScale: number;
}

export type SplashPhase = 'intro' | 'morphing' | 'done';

interface SplashState {
  phase: SplashPhase;
  measureTarget: (() => Promise<LogoTargetRect | null>) | null;
  setPhase: (phase: SplashPhase) => void;
  registerMeasureTarget: (fn: (() => Promise<LogoTargetRect | null>) | null) => void;
}

export const useSplashStore = create<SplashState>((set) => ({
  phase: 'intro',
  measureTarget: null,
  setPhase: (phase) => set({ phase }),
  registerMeasureTarget: (measureTarget) => set({ measureTarget }),
}));
