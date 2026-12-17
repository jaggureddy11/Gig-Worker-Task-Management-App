import { Platform, TextStyle, ViewStyle } from 'react-native';
import { TaskPriority } from '../../domain/entities/Task';

/**
 * High-contrast warm editorial palette (Obsidian + Warm Alabaster + Signal Tangerine)
 * designed for outdoor sunlight readability and native iOS/Android parity.
 */
export const colors = {
  background: '#F7F6F3',
  surface: '#FFFFFF',
  surfaceSubtle: '#EFECE6',
  primary: '#18181B',
  primaryDark: '#111113',
  primaryContainer: '#FFF1E6',
  onPrimary: '#FFFFFF',
  accent: '#EA580C',
  accentSoft: '#FFF1E6',
  secondary: '#0F766E',
  secondaryContainer: '#CCFBF1',
  textPrimary: '#18181B',
  textSecondary: '#52525B',
  textMuted: '#71717A',
  outline: '#E4E4E7',
  outlineStrong: '#D4D4D8',
  danger: '#BE123C',
  dangerContainer: '#FFE4E6',
  success: '#047857',
  successContainer: '#D1FAE5',
  warning: '#B45309',
  warningContainer: '#FEF3C7',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const priorityTheme: Record<
  TaskPriority,
  {
    label: string;
    color: string;
    background: string;
    border: string;
    icon: 'alert-circle-outline' | 'remove-outline' | 'chevron-down-outline';
  }
> = {
  high: {
    label: 'High',
    color: '#BE123C',
    background: '#FEF2F2',
    border: '#FECACA',
    icon: 'alert-circle-outline',
  },
  medium: {
    label: 'Medium',
    color: '#B45309',
    background: '#FFFBEB',
    border: '#FDE68A',
    icon: 'remove-outline',
  },
  low: {
    label: 'Low',
    color: '#71717A',
    background: '#F4F4F5',
    border: '#E4E4E7',
    icon: 'chevron-down-outline',
  },
};

export function cardElevation(level: 1 | 2 = 1): ViewStyle {
  if (Platform.OS === 'android') {
    return {
      elevation: level === 1 ? 2 : 5,
      shadowColor: '#18181B',
    };
  }
  return {
    shadowColor: '#18181B',
    shadowOffset: { width: 0, height: level === 1 ? 2 : 6 },
    shadowOpacity: level === 1 ? 0.05 : 0.1,
    shadowRadius: level === 1 ? 8 : 16,
  };
}

/**
 * Suppresses the browser's default focus ring around native <input> elements
 * inside styled TextInput wrappers on Web.
 */
export const webInputReset: TextStyle =
  Platform.OS === 'web'
    ? ({ outlineStyle: 'none', outlineWidth: 0 } as unknown as TextStyle)
    : {};
