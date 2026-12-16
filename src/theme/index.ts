import { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';
import { dark, light, shadows, type ColorTokens } from './tokens';

export * from './tokens';

export type ThemePref = 'system' | 'light' | 'dark';

export type Theme = {
  scheme: 'light' | 'dark';
  c: ColorTokens;
  shadow: { card: string; float: string; orb: string };
};

/** The person's choice from Settings. Provided at the root from the saved prefs. */
export const ThemePrefContext = createContext<ThemePref>('system');

export function useTheme(): Theme {
  const pref = useContext(ThemePrefContext);
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  const scheme = pref === 'system' ? system : pref;
  return {
    scheme,
    c: scheme === 'dark' ? dark : light,
    shadow: shadows[scheme],
  };
}
