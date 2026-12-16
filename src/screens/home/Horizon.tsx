import { View } from 'react-native';
import { MoonIllustration, SunIllustration } from '../../components';

/** Part du dessin visible : le visage reste entier au-dessus du trait, même agité. */
const VISIBLE = { sun: 0.73, moon: 0.79 };

/** Le soleil se lève, ou la lune, derrière le trait de la voix posé juste en dessous. Décoratif. */
export function Horizon({ evening, size }: { evening: boolean; size: number }) {
  return (
    <View style={{ height: size * (evening ? VISIBLE.moon : VISIBLE.sun), overflow: 'hidden' }}>
      {evening ? <MoonIllustration width={size} /> : <SunIllustration width={size} rising />}
    </View>
  );
}
