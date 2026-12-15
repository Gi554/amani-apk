import { darkColors, lightColors, nightSurfaceColors, type ThemeColors } from './colors';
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

const onNight = (theme: Theme): Theme => ({
  ...theme,
  colors: { ...theme.colors, ...nightSurfaceColors },
});

const nightThemes: Record<ColorScheme, Theme> = {
  light: onNight(lightTheme),
  dark: onNight(darkTheme),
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

export const getNightSurfaceTheme = (scheme: ColorScheme): Theme => nightThemes[scheme];
