import { useEffect, useState } from 'react';
import { AppState, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useReducedMotion } from '../../animations/useReducedMotion';
import { festiveColors, useTheme } from '../../theme';
import { strokeWidthFor, voicePath, type Voice } from './voicePath';

export interface VoiceLineProps {
  voice: Voice;
  /** Par défaut, la largeur de l'écran. */
  width?: number;
  height?: number;
  color?: string;
  /** Ondulation lente. Coupée en arrière-plan et si les animations sont réduites. */
  animated?: boolean;
}

/** Une vingtaine d'images par seconde suffisent à ce mouvement lent et ménagent la batterie. */
const FRAME_INTERVAL = 50;

/** Le trait d'une journée. Décoratif : toujours l'accompagner de mots. */
export function VoiceLine({ voice, width, height = 120, color, animated = false }: VoiceLineProps) {
  const { colors, season } = useTheme();
  const window = useWindowDimensions();
  const reduced = useReducedMotion();
  const drawnWidth = width ?? window.width;
  const [phase, setPhase] = useState(0);
  const speed = 0.35 + 0.3 * voice.energy + 0.12 * voice.anxiety;
  const moving = animated && reduced === false;

  useEffect(() => {
    if (!moving) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      if (last === 0) last = now;
      const elapsed = now - last;
      if (elapsed >= FRAME_INTERVAL) {
        last = now;
        setPhase((current) => current + (elapsed / 1000) * speed);
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') start();
      else cancelAnimationFrame(frame);
    });
    start();
    return () => {
      cancelAnimationFrame(frame);
      subscription.remove();
    };
  }, [moving, speed]);

  return (
    <View
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={{ width: drawnWidth, height }}
    >
      <Svg width={drawnWidth} height={height}>
        <Path
          d={voicePath(voice, drawnWidth, height, phase)}
          fill="none"
          stroke={color ?? (season ? festiveColors.voice : colors.accent)}
          strokeWidth={strokeWidthFor(voice.sleep)}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}
