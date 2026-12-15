import { useFonts } from 'expo-font';
import { fontAssets } from './typography';

/** Charge les quatre polices. Garder l'écran de démarrage tant que `loaded` et `error` sont vides. */
export function useAmaniFonts(): { loaded: boolean; error: Error | null } {
  const [loaded, error] = useFonts(fontAssets);
  return { loaded, error };
}
