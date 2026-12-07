import { colors, space, radius, typography } from '@namora/config/tokens';

export const theme = {
  colors,
  space,
  radius,
  typography,
} as const;

export function palette(scheme: 'light' | 'dark' = 'light') {
  return colors[scheme];
}
