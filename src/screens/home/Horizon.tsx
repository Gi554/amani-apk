import { useWindowDimensions, View } from 'react-native';
import { LagoonScene, MoonIllustration, SunIllustration } from '../../components';
import { spacing, useTheme } from '../../theme';

/** Part du dessin visible : le visage reste entier au-dessus du trait, même agité. */
const VISIBLE = { sun: 0.73, moon: 0.79 };

export interface HorizonProps {
  evening: boolean;
  size: number;
  /** Petit écran ou texte agrandi : la scène de saison se réduit aussi. */
  compact?: boolean;
}

/**
 * Le soleil se lève, ou la lune, derrière le trait de la voix posé juste en dessous.
 * Pendant l'édition 2027, l'enseigne au bord de l'eau prend leur place. Décoratif.
 */
export function Horizon({ evening, size, compact }: HorizonProps) {
  const { width } = useWindowDimensions();
  const { festive } = useTheme();
  if (festive) {
    return (
      <View style={{ marginHorizontal: -spacing.gutter }}>
        <LagoonScene width={width} compact={compact} />
      </View>
    );
  }
  return (
    <View style={{ height: size * (evening ? VISIBLE.moon : VISIBLE.sun), overflow: 'hidden' }}>
      {evening ? <MoonIllustration width={size} /> : <SunIllustration width={size} rising />}
    </View>
  );
}
