import '@/global.css';

import { Platform } from 'react-native';

export const Palette = {
  primary: '#C81E1E',
  primaryBright: '#DC2626',
  primaryLight: '#FEE2E2',
  charcoal: '#1C1917',
  charcoalLight: '#F3EDE4',
  emerald: '#15803D',
  emeraldLight: '#DCFCE7',
  amber: '#D97706',
  amberLight: '#FEF3C7',
  coral: '#DC2626',
  coralLight: '#FEE2E2',
  ocean: '#0369A1',
  oceanLight: '#E0F2FE',
} as const;

export const Gradients = {
  hero: ['#991B1B', '#C81E1E', '#DC2626'] as const,
  emerald: ['#15803D', '#16A34A'] as const,
  sunset: ['#D97706', '#DC2626'] as const,
  cta: ['#C81E1E', '#B91C1C'] as const,
};

export const AVATAR_COLORS = [
  '#B91C1C',
  '#1C1917',
  '#D97706',
  '#15803D',
  '#0369A1',
  '#9A3412',
] as const;

const LIGHT_THEME = {
  text: '#1C1917',
  background: '#FAF7F2',
  backgroundElement: '#FFFFFF',
  backgroundSelected: '#F3EDE4',
  textSecondary: '#57534E',
  border: '#E8E2D9',
} as const;

export const Colors = {
  light: LIGHT_THEME,
  dark: LIGHT_THEME,
} as const;

export type ThemeColor = keyof typeof Colors.light;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
