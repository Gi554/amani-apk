import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState, useColorScheme } from 'react-native';
import { seasonAt, type Season } from './season';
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
  /**
   * Tenue de saison. Par défaut, suit la date du téléphone. `null` la retire, une valeur la force :
   * utile pour un aperçu, ou si le serveur doit un jour décider des dates.
   */
  season?: Season | null;
  children: ReactNode;
}

/** La date est relue au retour dans l'app : la tenue part même si l'app est restée ouverte. */
function useCurrentSeason(): Season | null {
  const [season, setSeason] = useState(() => seasonAt(new Date()));
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setSeason(seasonAt(new Date()));
    });
    return () => subscription.remove();
  }, []);
  return season;
}

/** À placer une fois, à la racine de l'app. La préférence est conservée par l'appelant. */
export function ThemeProvider({ preference = 'system', season, children }: ThemeProviderProps) {
  const scheme = resolveScheme(preference, useColorScheme());
  const current = useCurrentSeason();
  const theme = getTheme(scheme, season === undefined ? current : season);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

/** Garde les couleurs mais retire lumières et dessins de saison. Pour les écrans d'aide. */
export function PlainSurface({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const plain = useMemo(() => ({ ...theme, festive: false }), [theme]);
  return <ThemeContext.Provider value={plain}>{children}</ThemeContext.Provider>;
}

/** Rend les couleurs de l'écran à une carte claire posée sur une bande sombre. */
export function PaperSurface({ children }: { children: ReactNode }) {
  const { scheme, season } = useTheme();
  return <ThemeContext.Provider value={getTheme(scheme, season)}>{children}</ThemeContext.Provider>;
}

/** Adapte les couleurs de tout ce qui est posé sur une bande `night`. */
export function NightSurface({ tone, children }: { tone?: NightTone; children: ReactNode }) {
  const { scheme, season, festive } = useTheme();
  const theme = getNightSurfaceTheme(scheme, tone, season);
  const value = useMemo(
    () => (theme.festive === festive ? theme : { ...theme, festive }),
    [festive, theme],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Adapte les couleurs de ce qui est posé sur un fond `action`, comme un message envoyé. */
export function ActionSurface({ children }: { children: ReactNode }) {
  const { scheme, season } = useTheme();
  return (
    <ThemeContext.Provider value={getActionSurfaceTheme(scheme, season)}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme doit être appelé sous <ThemeProvider>.');
  return theme;
}

/**
 * Thème de la première bande d'un écran, sombre pendant la tenue de saison. À utiliser quand
 * l'écran y dessine lui-même, sans passer par un composant.
 */
export function useTopTheme(): Theme {
  const theme = useTheme();
  return theme.festive ? getNightSurfaceTheme(theme.scheme, 'games', theme.season) : theme;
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
