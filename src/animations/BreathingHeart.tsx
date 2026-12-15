import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { AmaniMark } from '../components/brand/AmaniMark';
import type { LogoTone } from '../components/brand/logoColors';
import { durations } from '../theme';
import { useReducedMotion } from './useReducedMotion';

export type BreathPhase = 'in' | 'out';

const CLOSED_SCALE = 0.62;
const breath = Easing.inOut(Easing.sin);

export interface BreathingHeartProps {
  /** Largeur du cœur ouvert, en dp. */
  width?: number;
  tone?: LogoTone;
  /** Mettre à `false` pour arrêter. La reprise recommence par une inspiration. */
  active?: boolean;
  /** Au début de chaque phase. L'écran affiche « Inspirez » ou « Expirez ». */
  onPhaseChange?: (phase: BreathPhase) => void;
}

/**
 * Le cœur s'ouvre 4 s et se referme 6 s. Si les animations sont réduites, il reste immobile
 * et `onPhaseChange` continue de donner le rythme. Décoratif : le texte de l'écran porte l'information.
 */
export function BreathingHeart({
  width = 250,
  tone = 'onNight',
  active = true,
  onPhaseChange,
}: BreathingHeartProps) {
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(CLOSED_SCALE));
  const notify = useRef(onPhaseChange);
  useEffect(() => {
    notify.current = onPhaseChange;
  }, [onPhaseChange]);

  useEffect(() => {
    if (reduced === null) return;
    if (reduced) scale.setValue(1);
    if (!active) return;

    let timer: ReturnType<typeof setTimeout>;
    const run = (phase: BreathPhase) => {
      const opening = phase === 'in';
      const duration = opening ? durations.breatheIn : durations.breatheOut;
      notify.current?.(phase);
      if (!reduced) {
        Animated.timing(scale, {
          toValue: opening ? 1 : CLOSED_SCALE,
          duration,
          easing: breath,
          useNativeDriver: true,
        }).start();
      }
      timer = setTimeout(() => run(opening ? 'out' : 'in'), duration);
    };
    if (!reduced) scale.setValue(CLOSED_SCALE);
    run('in');

    return () => {
      clearTimeout(timer);
      scale.stopAnimation();
    };
  }, [active, reduced, scale]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <AmaniMark width={width} tone={tone} decorative />
    </Animated.View>
  );
}
