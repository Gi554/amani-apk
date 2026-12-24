import {
  callSurfaceColors,
  darkColors,
  lightColors,
  nightSurfaceColors,
  patternColors,
  type PatternColors,
  type ThemeColors,
} from './colors';
import { dark2027, light2027, nightSurface2027, pattern2027 } from './edition2027';
import { borders, radii, sizes, spacing } from './layout';
import { durations, easings, enterOffset } from './motion';
import type { Season } from './season';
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

export type Theme = typeof shared & {
  scheme: ColorScheme;
  colors: ThemeColors;
  /** Tenue en cours, ou `null` le reste de l'année. */
  season: Season | null;
  /** Lumières et dessins de saison. Faux sur les écrans d'aide, même pendant la saison. */
  festive: boolean;
};

/** `games` : action mangue. `call` : action blanche, pour les appels. */
export type NightTone = 'games' | 'call';

const withColors = (theme: Theme, colors: Partial<ThemeColors>): Theme => ({
  ...theme,
  colors: { ...theme.colors, ...colors },
});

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

interface ThemeSet {
  base: Theme;
  night: Record<NightTone, Theme>;
  action: Theme;
}

const themeSet = (
  scheme: ColorScheme,
  season: Season | null,
  colors: ThemeColors,
  night: Partial<ThemeColors> = {},
): ThemeSet => {
  const base: Theme = { ...shared, scheme, colors, season, festive: season !== null };
  // La nuit, les filets d'une bande sombre restent ceux du mode sombre, plus visibles.
  const line = scheme === 'dark' ? { line: colors.line } : {};
  const surface = { ...nightSurfaceColors, ...night, ...line };
  return {
    base,
    night: {
      games: withColors(base, surface),
      call: withColors(base, { ...surface, action: callSurfaceColors.action }),
    },
    action: onActionOf(base),
  };
};

const everyday: Record<ColorScheme, ThemeSet> = {
  light: themeSet('light', null, lightColors),
  dark: themeSet('dark', null, darkColors),
};

const seasonal: Record<Season, Record<ColorScheme, ThemeSet>> = {
  '2027': {
    light: themeSet('light', '2027', { ...lightColors, ...light2027 }, nightSurface2027),
    dark: themeSet('dark', '2027', { ...darkColors, ...dark2027 }, nightSurface2027),
  },
};

const setOf = (scheme: ColorScheme, season: Season | null): ThemeSet =>
  (season ? seasonal[season] : everyday)[scheme];

export const lightTheme: Theme = everyday.light.base;
export const darkTheme: Theme = everyday.dark.base;

export function resolveScheme(
  preference: ThemePreference,
  system: string | null | undefined,
): ColorScheme {
  if (preference !== 'system') return preference;
  return system === 'dark' ? 'dark' : 'light';
}

export const getTheme = (scheme: ColorScheme, season: Season | null = null): Theme =>
  setOf(scheme, season).base;

export const getNightSurfaceTheme = (
  scheme: ColorScheme,
  tone: NightTone = 'games',
  season: Season | null = null,
): Theme => setOf(scheme, season).night[tone];

export const getActionSurfaceTheme = (scheme: ColorScheme, season: Season | null = null): Theme =>
  setOf(scheme, season).action;

/** Motifs de fond. Pendant une saison, ils suivent sa palette. */
export const getPatterns = (
  scheme: ColorScheme,
  surface: 'paper' | 'mango',
  season: Season | null,
): PatternColors => (season ? pattern2027[scheme] : patternColors[scheme][surface]);
