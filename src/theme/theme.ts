import {
  callSurfaceColors,
  darkColors,
  lightColors,
  nightSurfaceColors,
  type ThemeColors,
} from './colors';
import { borders, radii, sizes, spacing } from './layout';
import { durations, easings, enterOffset } from './motion';
import { typography } from './typography';

export type ColorScheme = 'light' | 'dark';
/** Choix de l'utilisateur. `system` suit le réglage du téléphone. */
export type ThemePreference = ColorScheme | 'system';

const shared = {
  typography,
  spacing,
  radii,
  borders,
  sizes,
  motion: { durations, easings, enterOffset },
} as const;

export type Theme = typeof shared & { scheme: ColorScheme; colors: ThemeColors };

export const lightTheme: Theme = { ...shared, scheme: 'light', colors: lightColors };
export const darkTheme: Theme = { ...shared, scheme: 'dark', colors: darkColors };

/** `games` : action mangue. `call` : action blanche, pour les appels. */
export type NightTone = 'games' | 'call';

const withColors = (theme: Theme, colors: Partial<ThemeColors>): Theme => ({
  ...theme,
  colors: { ...theme.colors, ...colors },
});

/** La nuit, les filets d'une bande sombre restent ceux du mode sombre, plus visibles. */
const nightThemes: Record<NightTone, Record<ColorScheme, Theme>> = {
  games: {
    light: withColors(lightTheme, nightSurfaceColors),
    dark: withColors(darkTheme, { ...nightSurfaceColors, line: darkColors.line }),
  },
  call: {
    light: withColors(lightTheme, callSurfaceColors),
    dark: withColors(darkTheme, { ...callSurfaceColors, line: darkColors.line }),
  },
};

/** Sur un fond `action`, le texte prend `onAction` et les boutons s'inversent. */
const onActionOf = (theme: Theme): Theme => {
  const { action, onAction } = theme.colors;
  return withColors(theme, {
    ink: onAction,
    inkMuted: onAction,
    accent: onAction,
    onAccent: action,
    action: onAction,
    onAction: action,
    paper: action,
  });
};

const actionThemes: Record<ColorScheme, Theme> = {
  light: onActionOf(lightTheme),
  dark: onActionOf(darkTheme),
};

export function resolveScheme(
  preference: ThemePreference,
  system: string | null | undefined,
): ColorScheme {
  if (preference !== 'system') return preference;
  return system === 'dark' ? 'dark' : 'light';
}

export const getTheme = (scheme: ColorScheme): Theme =>
  scheme === 'dark' ? darkTheme : lightTheme;

export const getNightSurfaceTheme = (scheme: ColorScheme, tone: NightTone = 'games'): Theme =>
  nightThemes[tone][scheme];

export const getActionSurfaceTheme = (scheme: ColorScheme): Theme => actionThemes[scheme];
