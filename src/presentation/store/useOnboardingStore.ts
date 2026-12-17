import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const ONBOARDING_KEY = '@gigpulse/onboarding_complete';

interface OnboardingState {
  hasCompletedOnboarding: boolean | null;
  isLoaded: boolean;
  loadOnboardingStatus: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  hasCompletedOnboarding: null,
  isLoaded: false,

  loadOnboardingStatus: async () => {
    try {
      const value = await AsyncStorage.getItem(ONBOARDING_KEY);
      set({
        hasCompletedOnboarding: value === 'true',
        isLoaded: true,
      });
    } catch {
      set({
        hasCompletedOnboarding: false,
        isLoaded: true,
      });
    }
  },

  completeOnboarding: async () => {
    set({ hasCompletedOnboarding: true, isLoaded: true });
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } catch {
      // Non-fatal if storage write fails.
    }
  },

  resetOnboarding: async () => {
    set({ hasCompletedOnboarding: false, isLoaded: true });
    try {
      await AsyncStorage.removeItem(ONBOARDING_KEY);
    } catch {
      // Non-fatal.
    }
  },
}));
