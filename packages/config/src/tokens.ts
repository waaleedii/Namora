/**
 * Design tokens — high contrast, large tap targets, light + dark.
 * No third-party brand colours.
 */
export const colors = {
  light: {
    bg: '#F7F4EF',
    bgElevated: '#FFFFFF',
    ink: '#1A1A1A',
    inkMuted: '#5C5C5C',
    accent: '#0B6E4F',
    accentInk: '#FFFFFF',
    danger: '#B42318',
    warning: '#B54708',
    border: '#D9D2C5',
    focus: '#0B6E4F',
  },
  dark: {
    bg: '#121412',
    bgElevated: '#1C1F1C',
    ink: '#F3F0EA',
    inkMuted: '#A8A29A',
    accent: '#3DDC97',
    accentInk: '#0A1F16',
    danger: '#F97066',
    warning: '#FDB022',
    border: '#2E332E',
    focus: '#3DDC97',
  },
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
} as const;

export const typography = {
  fontSans: '"Source Sans 3", "Segoe UI", sans-serif',
  fontDisplay: '"Fraunces", "Georgia", serif',
  sizeBody: 16,
  sizeSmall: 14,
  sizeLarge: 20,
  sizeHero: 36,
  lineBody: 1.45,
  tapMin: 48,
} as const;
