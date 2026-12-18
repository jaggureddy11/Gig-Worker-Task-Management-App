import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const ONBOARDING_KEY = '@gigpulse/onboarding_complete';
const addTourKey = (userId: string) => `@gigpulse/add_tour_seen:${userId}`;

interface OnboardingState {
  hasCompletedOnboarding: boolean | null;
  isLoaded: boolean;
  addTourUserId: string | null;
  hasSeenAddTour: boolean;
  addTourLoaded: boolean;
  loadOnboardingStatus: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  loadAddTourStatus: (userId: string) => Promise<void>;
  dismissAddTour: (userId: string) => Promise<void>;
  resetAddTourForUser: (userId: string) => Promise<void>;
  resetAddTourSession: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  hasCompletedOnboarding: null,
  isLoaded: false,
  addTourUserId: null,
  hasSeenAddTour: true,
  addTourLoaded: false,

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

  loadAddTourStatus: async (userId) => {
    set({ addTourUserId: userId, addTourLoaded: false });
    try {
      const value = await AsyncStorage.getItem(addTourKey(userId));
      set({
        addTourUserId: userId,
        hasSeenAddTour: value === 'true',
        addTourLoaded: true,
      });
    } catch {
      set({
        addTourUserId: userId,
        hasSeenAddTour: false,
        addTourLoaded: true,
      });
    }
  },

  dismissAddTour: async (userId) => {
    set({ hasSeenAddTour: true, addTourLoaded: true });
    try {
      await AsyncStorage.setItem(addTourKey(userId), 'true');
    } catch {
      // Non-fatal.
    }
  },

  resetAddTourForUser: async (userId) => {
    set({
      addTourUserId: userId,
      hasSeenAddTour: false,
      addTourLoaded: true,
    });
    try {
      await AsyncStorage.removeItem(addTourKey(userId));
    } catch {
      // Non-fatal.
    }
  },

  resetAddTourSession: () => {
    set({
      addTourUserId: null,
      hasSeenAddTour: true,
      addTourLoaded: false,
    });
  },
}));
