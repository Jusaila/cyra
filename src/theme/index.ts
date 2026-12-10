import { useColorScheme } from 'react-native';
import { dark, light, shadows, type ColorTokens } from './tokens';

export * from './tokens';

export type Theme = {
  scheme: 'light' | 'dark';
  c: ColorTokens;
  shadow: { card: string; float: string; orb: string };
};

export function useTheme(): Theme {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return {
    scheme,
    c: scheme === 'dark' ? dark : light,
    shadow: shadows[scheme],
  };
}
