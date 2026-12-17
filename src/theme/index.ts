import { createContext, useContext } from 'react';
import { dark, light, shadows, type ColorTokens } from './tokens';

export * from './tokens';

export type ThemePref = 'light' | 'dark';

export type Theme = {
  scheme: 'light' | 'dark';
  c: ColorTokens;
  shadow: { card: string; float: string; orb: string };
};

/** The person's choice from Settings. Provided at the root from the saved prefs. */
export const ThemePrefContext = createContext<ThemePref>('light');

export function useTheme(): Theme {
  const pref = useContext(ThemePrefContext);
  // Older saves may still say 'system': anything but dark shows light.
  const scheme = pref === 'dark' ? 'dark' : 'light';
  return {
    scheme,
    c: scheme === 'dark' ? dark : light,
    shadow: shadows[scheme],
  };
}
