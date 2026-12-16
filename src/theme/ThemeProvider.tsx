import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import {
  getActionSurfaceTheme,
  getNightSurfaceTheme,
  getTheme,
  resolveScheme,
  type NightTone,
  type Theme,
  type ThemePreference,
} from './theme';

const ThemeContext = createContext<Theme | null>(null);

export interface ThemeProviderProps {
  /** Préférence enregistrée par l'app. Par défaut, suit le téléphone. */
  preference?: ThemePreference;
  children: ReactNode;
}

/** À placer une fois, à la racine de l'app. La préférence est conservée par l'appelant. */
export function ThemeProvider({ preference = 'system', children }: ThemeProviderProps) {
  const scheme = resolveScheme(preference, useColorScheme());
  return <ThemeContext.Provider value={getTheme(scheme)}>{children}</ThemeContext.Provider>;
}

/** Adapte les couleurs de tout ce qui est posé sur une bande `night`. */
export function NightSurface({ tone, children }: { tone?: NightTone; children: ReactNode }) {
  const { scheme } = useTheme();
  return (
    <ThemeContext.Provider value={getNightSurfaceTheme(scheme, tone)}>
      {children}
    </ThemeContext.Provider>
  );
}

/** Adapte les couleurs de ce qui est posé sur un fond `action`, comme un message envoyé. */
export function ActionSurface({ children }: { children: ReactNode }) {
  const { scheme } = useTheme();
  return (
    <ThemeContext.Provider value={getActionSurfaceTheme(scheme)}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme doit être appelé sous <ThemeProvider>.');
  return theme;
}

/**
 * Styles dépendants du thème. Déclarer `factory` hors du composant :
 *
 * const createStyles = (theme: Theme) =>
 *   StyleSheet.create({ page: { backgroundColor: theme.colors.paper } });
 * const styles = useThemedStyles(createStyles);
 */
export function useThemedStyles<T>(factory: (theme: Theme) => T): T {
  const theme = useTheme();
  return useMemo(() => factory(theme), [factory, theme]);
}
