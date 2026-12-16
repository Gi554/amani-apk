import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { useReducedMotion } from './useReducedMotion';

/**
 * Valeur qui va de 0 à 1 en boucle, à vitesse constante. Le dessin doit être complet à 0 et
 * identique à 1 : c'est sa pose de repos, gardée si les animations sont réduites.
 */
export function useCycle(duration: number, active = true): Animated.Value {
  const reduced = useReducedMotion();
  const [cycle] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!active || reduced !== false) return;
    const animation = Animated.loop(
      Animated.timing(cycle, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      }),
    );
    animation.start();
    return () => {
      animation.stop();
      cycle.setValue(0);
    };
  }, [active, cycle, duration, reduced]);
  return cycle;
}

/**
 * Valeur qui va une seule fois de 0 à 1 à l'arrivée du dessin. La pose finale est à 1.
 * Dans le doute sur le réglage du téléphone, le dessin s'affiche directement terminé.
 */
export function useArrival(duration: number, delay = 0): Animated.Value {
  const reduced = useReducedMotion();
  const [moves] = useState(() => reduced === false);
  const [progress] = useState(() => new Animated.Value(moves ? 0 : 1));
  useEffect(() => {
    if (!moves) return;
    const animation = Animated.timing(progress, {
      toValue: 1,
      delay,
      duration,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.start();
    return () => {
      animation.stop();
      progress.setValue(1);
    };
  }, [delay, duration, moves, progress]);
  return progress;
}
