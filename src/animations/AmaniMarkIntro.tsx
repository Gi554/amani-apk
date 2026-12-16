import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { logoHeight } from '../components/brand/AmaniMark';
import { logoColors, type LogoTone } from '../components/brand/logoColors';
import {
  LogoBrush,
  LogoDetails,
  LogoWavesLeft,
  LogoWavesRight,
} from '../components/brand/LogoParts';
import { LOGO_STROKE_WIDTH, LOGO_VIEWBOX, logoStrokes } from '../components/brand/logoPaths';
import { durations, easings } from '../theme';
import { useReducedMotion } from './useReducedMotion';

const AnimatedPath = Animated.createAnimatedComponent(Path);
/** Marge qui cache l'extrémité arrondie du trait avant son départ. */
const HIDDEN_MARGIN = 100;
const soft = Easing.bezier(...easings.soft);
const spring = Easing.bezier(...easings.spring);

export interface AmaniMarkIntroProps {
  width?: number;
  tone?: LogoTone;
  /** Appelé une fois, quand le logo est complet, y compris sans animation. */
  onFinish?: () => void;
}

/** Le logo se dessine d'un trait, puis ses ondes partent (2,6 s). Immobile si les animations sont réduites. */
export function AmaniMarkIntro({ width = 280, tone = 'original', onFinish }: AmaniMarkIntroProps) {
  const reduced = useReducedMotion();
  const colors = logoColors[tone];
  const [strokes] = useState(() => logoStrokes.map(() => new Animated.Value(0)));
  const [details] = useState(() => new Animated.Value(0));
  const [waves] = useState(() => new Animated.Value(0));
  const finish = useRef(onFinish);
  useEffect(() => {
    finish.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (reduced === null) return;
    if (reduced) {
      [...strokes, details, waves].forEach((value) => value.setValue(1));
      finish.current?.();
      return;
    }
    const timings = durations.logo.strokes;
    const animation = Animated.parallel([
      ...strokes.map((value, index) =>
        Animated.timing(value, {
          toValue: 1,
          delay: timings[index]?.delay ?? 0,
          duration: timings[index]?.duration ?? 0,
          easing: soft,
          useNativeDriver: false,
        }),
      ),
      Animated.timing(details, {
        toValue: 1,
        ...durations.logo.details,
        easing: spring,
        useNativeDriver: true,
      }),
      Animated.timing(waves, {
        toValue: 1,
        ...durations.logo.waves,
        easing: soft,
        useNativeDriver: true,
      }),
    ]);
    animation.start(({ finished }) => {
      if (finished) finish.current?.();
    });
    return () => animation.stop();
  }, [details, reduced, strokes, waves]);

  const travel = width * 0.09;
  const popStyle = {
    opacity: details.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: 'clamp' }),
    transform: [{ scale: details.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }],
  };
  const waveStyle = (from: number) => ({
    opacity: waves,
    transform: [{ translateX: waves.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }],
  });

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Amani"
      style={{ width, height: logoHeight(width) }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, waveStyle(travel)]}>
        <Layer>
          <LogoWavesLeft colors={colors} />
        </Layer>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, waveStyle(-travel)]}>
        <Layer>
          <LogoWavesRight colors={colors} />
        </Layer>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, popStyle]}>
        <Layer>
          <LogoBrush colors={colors} />
        </Layer>
      </Animated.View>
      <View style={StyleSheet.absoluteFill}>
        <Layer>
          <G
            fill="none"
            stroke={colors.stroke}
            strokeWidth={LOGO_STROKE_WIDTH}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {logoStrokes.map(({ d, length }, index) => (
              <AnimatedPath
                key={d}
                d={d}
                strokeDasharray={[length, length + 2 * HIDDEN_MARGIN]}
                strokeDashoffset={strokes[index]?.interpolate({
                  inputRange: [0, 1],
                  outputRange: [length + HIDDEN_MARGIN, 0],
                })}
              />
            ))}
          </G>
        </Layer>
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, popStyle]}>
        <Layer>
          <LogoDetails colors={colors} />
        </Layer>
      </Animated.View>
    </View>
  );
}

function Layer({ children }: { children: ReactNode }) {
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`}>
      {children}
    </Svg>
  );
}
