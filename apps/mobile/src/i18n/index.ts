import { en, type Messages } from './en';
import { ur } from './ur';

const catalogs = { en, ur } as const;

export function t(locale: keyof typeof catalogs = 'en'): Messages {
  return catalogs[locale] ?? en;
}

export type { Messages };
