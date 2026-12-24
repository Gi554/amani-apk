import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useReducedMotion } from '../../animations';
import { PointingHand } from '../../components';
import { festiveColors, radii } from '../../theme';
import { addPoint, readyStrokes, strokePath, type Stroke } from './stroke';

const LINE = 11;
const HALO = 30;
const DEMO = { delay: 500, duration: 2300, times: 2 } as const;
const HAND = 120;

const actions = [
  { name: 'calm', label: 'Choisir un trait calme' },
  { name: 'lively', label: 'Choisir un trait agité' },
];

export interface StrokePadProps {
  stroke: Stroke;
  onChange: (stroke: Stroke) => void;
  width: number;
  height: number;
}

/** On dessine d'un trait, au doigt. Reposer le doigt recommence. Une main montre le geste. */
export function StrokePad({ stroke, onChange, width, height }: StrokePadProps) {
  const [drawing, setDrawing] = useState(false);
  const live = useRef({ stroke, onChange, width, height });
  live.current = { stroke, onChange, width, height };

  const responder = useMemo(() => {
    const origin = { x: 0, y: 0 };
    const add = (from: Stroke, x: number, y: number) => {
      const { width: w, height: h, onChange: notify } = live.current;
      const next = addPoint(from, x / w, y / h);
      // Deux mouvements peuvent arriver avant le prochain affichage.
      live.current.stroke = next;
      notify(next);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // Le geste reste au trait : l'écran ne défile pas pendant le dessin.
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: ({ nativeEvent }) => {
        origin.x = nativeEvent.locationX;
        origin.y = nativeEvent.locationY;
        setDrawing(true);
        add([], origin.x, origin.y);
      },
      onPanResponderMove: (_, { dx, dy }) =>
        add(live.current.stroke, origin.x + dx, origin.y + dy),
      onPanResponderRelease: () => setDrawing(false),
      onPanResponderTerminate: () => setDrawing(false),
    });
  }, []);

  const onAction = ({ nativeEvent: { actionName } }: AccessibilityActionEvent) => {
    if (actionName === 'calm' || actionName === 'lively') onChange(readyStrokes[actionName]);
  };

  const d = strokePath(stroke, width, height);
  return (
    <View
      {...responder.panHandlers}
      accessible
      accessibilityLabel={stroke.length > 1 ? 'Votre trait est dessiné' : 'Surface à dessiner'}
      accessibilityHint="Dessinez au doigt, ou utilisez les actions pour choisir un trait"
      accessibilityActions={actions}
      onAccessibilityAction={onAction}
      style={{
        width,
        height,
        borderRadius: radii.sheet,
        backgroundColor: festiveColors.lagoon,
        overflow: 'hidden',
      }}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {d ? (
          <Svg width={width} height={height}>
            <Path
              d={d}
              fill="none"
              stroke={festiveColors.gold}
              strokeWidth={HALO}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.16}
            />
            <Path
              d={d}
              fill="none"
              stroke={festiveColors.gold}
              strokeWidth={LINE}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        ) : drawing ? null : (
          <Demo width={width} height={height} />
        )}
      </View>
    </View>
  );
}

/** Le pointillé et la main, deux fois, puis la main attend au bout. */
function Demo({ width, height }: { width: number; height: number }) {
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduced !== false) return;
    progress.setValue(0);
    const pass = () =>
      Animated.timing(progress, {
        toValue: 1,
        delay: DEMO.delay,
        duration: DEMO.duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
        isInteraction: false,
      });
    const animation = Animated.loop(pass(), { iterations: DEMO.times });
    animation.start();
    return () => {
      animation.stop();
      progress.setValue(1);
    };
  }, [progress, reduced]);
  const example = readyStrokes.calm;
  const inputRange = example.map((_, index) => index / (example.length - 1));
  const follow = (size: number, axis: 'x' | 'y') =>
    progress.interpolate({ inputRange, outputRange: example.map((point) => point[axis] * size) });
  return (
    <>
      <Svg width={width} height={height}>
        <Path
          d={strokePath(example, width, height)}
          fill="none"
          stroke={festiveColors.fold}
          strokeWidth={5}
          strokeDasharray="2 14"
          strokeLinecap="round"
        />
      </Svg>
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transform: [{ translateX: follow(width, 'x') }, { translateY: follow(height, 'y') }],
        }}
      >
        <PointingHand width={HAND} />
      </Animated.View>
    </>
  );
}
