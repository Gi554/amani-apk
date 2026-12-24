import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, View, type AccessibilityActionEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useReducedMotion } from '../../animations';
import { AmaniText, Band, Screen, TextLink, TopBar } from '../../components';
import { brandColors, spacing, useTopTheme } from '../../theme';

const STRINGS = 7;
const indexes = Array.from({ length: STRINGS }, (_, index) => index);
const REACH = 24;
const actions = [
  { name: 'increment' },
  { name: 'decrement' },
  { name: 'activate', label: 'Rejouer la corde' },
];

export interface StringsScreenProps {
  onDone: () => void;
  /** Corde pincée, de 0 (grave) à 6 (aiguë). Pour un son ou une vibration. */
  onPluck?: (string: number) => void;
  /** Le réglage du son n'apparaît que si un son est branché. Coupé au départ. */
  sound?: { on: boolean; onToggle: () => void };
}

/** Sept cordes qui vibrent sous le doigt. */
export function StringsScreen({ onDone, onPluck, sound }: StringsScreenProps) {
  const { colors, scheme } = useTopTheme();
  const reduced = useReducedMotion();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const [offsets, setOffsets] = useState<number[]>(() => indexes.map(() => 0));
  const amplitudes = useRef(indexes.map(() => 0));
  const frame = useRef(0);
  const xOf = (index: number, total = width) => (total * (index + 0.5)) / STRINGS;

  const vibrate = () => {
    cancelAnimationFrame(frame.current);
    const tick = () => {
      const now = Date.now() / 1000;
      let moving = false;
      amplitudes.current = amplitudes.current.map((value) => {
        const next = value * 0.965;
        if (next < 0.4) return 0;
        moving = true;
        return next;
      });
      setOffsets(amplitudes.current.map((value, index) => value * Math.sin(now * (26 + index * 5))));
      if (moving) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const pluck = (index: number) => {
    amplitudes.current[index] = reduced === false ? 24 : 0;
    if (reduced === false) vibrate();
    onPluck?.(index);
  };
  // Au lecteur d'écran : une corde plus aiguë, plus grave, ou la même. 0 : rien n'est encore joué.
  const [current, setCurrent] = useState(0);
  const onAction = ({ nativeEvent: { actionName } }: AccessibilityActionEvent) => {
    const step = actionName === 'increment' ? 1 : actionName === 'decrement' ? -1 : 0;
    const next = Math.min(STRINGS, Math.max(1, current + step));
    setCurrent(next);
    pluck(next - 1);
  };

  const live = useRef({ width, pluck, xOf });
  live.current = { width, pluck, xOf };
  const last = useRef({ start: 0, x: 0 });

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: ({ nativeEvent: { locationX } }) => {
          last.current = { start: locationX, x: locationX };
          const { xOf: position, width: total, pluck: play } = live.current;
          const touched = indexes.find((i) => Math.abs(position(i, total) - locationX) < REACH);
          if (touched !== undefined) play(touched);
        },
        onPanResponderMove: (_, { dx }) => {
          const x = last.current.start + dx;
          const previous = last.current.x;
          const { xOf: position, width: total, pluck: play } = live.current;
          for (const index of indexes) {
            const string = position(index, total);
            if (previous < string !== x < string) play(index);
          }
          last.current.x = x;
        },
      }),
    [],
  );

  const tints = [
    scheme === 'dark' ? brandColors.mango : colors.ink,
    brandColors.white,
    colors.accent,
  ];
  return (
    <Screen scroll={false} backdrop="copains" backdropColor="mango">
      <Band color="mango" top bottom style={{ flex: 1 }}>
        <TopBar
          onBack={onDone}
          right={
            sound ? (
              <TextLink
                label={sound.on ? 'Couper le son' : 'Mettre le son'}
                onPress={sound.onToggle}
              />
            ) : undefined
          }
        />
        <AmaniText variant="heading">Glissez le doigt sur les cordes.</AmaniText>
        <View
          {...responder.panHandlers}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Sept cordes, de la plus grave à la plus aiguë"
          accessibilityHint="Augmentez ou diminuez pour jouer la corde voisine"
          accessibilityValue={{
            min: 0,
            max: STRINGS,
            now: current,
            text: current ? `Corde ${current} sur ${STRINGS}` : 'Aucune corde jouée',
          }}
          accessibilityActions={actions}
          onAccessibilityAction={onAction}
          onLayout={({ nativeEvent: { layout } }) =>
            setSize({ width: layout.width, height: layout.height })
          }
          style={{ flex: 1, marginVertical: spacing.md, marginHorizontal: -spacing.gutter }}
        >
          <View pointerEvents="none" style={{ flex: 1 }}>
            {width > 0 ? (
              <Svg width={width} height={height}>
                {indexes.map((index) => {
                  const x = xOf(index);
                  const bend = x + (offsets[index] ?? 0) * 1.3;
                  return (
                    <Path
                      key={index}
                      d={`M${x} 10C${bend} ${height / 3} ${bend} ${(height * 2) / 3} ${x} ${height - 10}`}
                      fill="none"
                      stroke={tints[index % tints.length]}
                      strokeWidth={13 - index * 1.4}
                      strokeLinecap="round"
                    />
                  );
                })}
              </Svg>
            ) : null}
          </View>
        </View>
        <TextLink align="center" label="J’ai fini" onPress={onDone} />
      </Band>
    </Screen>
  );
}
