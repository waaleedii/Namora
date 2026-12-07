/**
 * Design tokens — aligned with root design.md / apps/web tokens.css.
 * Warm stone + eucalyptus; light + dark; large tap targets.
 */
export const colors = {
  light: {
    bg: '#F3F1EC',
    bgElevated: '#FBFAF7',
    ink: '#1C1915',
    inkMuted: '#6B6358',
    accent: '#0F6B5C',
    accentInk: '#F7FAF9',
    danger: '#B42318',
    warning: '#9A6700',
    border: '#D4CEC3',
    focus: '#0F6B5C',
  },
  dark: {
    bg: '#12110F',
    bgElevated: '#1C1A17',
    ink: '#F1EBE1',
    inkMuted: '#9A9184',
    accent: '#3DBA9E',
    accentInk: '#062820',
    danger: '#F97066',
    warning: '#FDB022',
    border: '#2E2B26',
    focus: '#3DBA9E',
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
  md: 8,
  lg: 12,
} as const;

export const typography = {
  fontSans: '"Instrument Sans", "Segoe UI", sans-serif',
  fontDisplay: '"Newsreader", "Georgia", serif',
  fontMono: '"JetBrains Mono", ui-monospace, monospace',
  sizeBody: 16,
  sizeSmall: 14,
  sizeLarge: 20,
  sizeHero: 48,
  lineBody: 1.5,
  tapMin: 48,
} as const;
