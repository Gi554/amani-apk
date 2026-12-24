import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from '../../animations';
import {
  AmaniMark,
  AmaniText,
  City,
  DigitLights,
  friends,
  FRIENDS_VIEWBOX,
  Garland,
  Marks,
  Reflections,
  sign,
  SIGN_WIDTH,
  SignFrame,
  Water,
} from '../../components';
import { brandColors, durations, easings, isNewYear, NightSurface, spacing, useTheme } from '../../theme';

const WIDTH = 412;
const SIGN_SCALE = 0.788;
const SIGN_LEFT = 20;
const SIGN_HEIGHT = 226;
/** Les halos dépassent un peu des chiffres. */
const HALO = 14;
const soft = Easing.bezier(...easings.soft);
const { friends: arrivals, digits, title: titleTiming } = durations.edition;

export interface Opening2027Props {
  onFinish: () => void;
  /** À ne fournir que dans un aperçu. */
  now?: Date;
}

/**
 * Ouverture de l'édition 2027 : quatre proches arrivent, puis l'enseigne s'allume devant eux.
 * Une seule fois, sans boucle. Tout est déjà allumé si les animations sont réduites.
 */
export function Opening2027({ onFinish, now = new Date() }: Opening2027Props) {
  return (
    <NightSurface>
      <Scene onFinish={onFinish} title={isNewYear(now) ? 'Bonne année' : 'Amani'} />
    </NightSurface>
  );
}

function Scene({ onFinish, title }: { onFinish: () => void; title: string }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [people] = useState(() => friends.map(() => new Animated.Value(0)));
  const [lights] = useState(() => sign.map(() => new Animated.Value(0)));
  const [words] = useState(() => new Animated.Value(0));
  const finish = useRef(onFinish);
  useEffect(() => {
    finish.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (reduced === null) return;
    if (reduced) {
      [...people, ...lights, words].forEach((value) => value.setValue(1));
      finish.current();
      return;
    }
    const to = (value: Animated.Value, delay: number, duration: number) =>
      Animated.timing(value, { toValue: 1, delay, duration, easing: soft, useNativeDriver: true });
    const animation = Animated.sequence([
      Animated.parallel([
        ...people.map((value, i) => to(value, arrivals.delay + i * arrivals.stagger, arrivals.duration)),
        ...lights.map((value, i) => to(value, digits.delay + i * digits.stagger, digits.duration)),
        to(words, titleTiming.delay, titleTiming.duration),
      ]),
      Animated.delay(durations.edition.hold),
    ]);
    animation.start(({ finished }) => {
      if (finished) finish.current();
    });
    return () => animation.stop();
  }, [lights, people, reduced, words]);

  // Tout est placé dans un cadre de 412 de large, à l'échelle de l'écran.
  const scale = window.width / WIDTH;
  const height = window.height / scale;
  const shore = height * 0.6;
  const water = height - shore;
  const signTop = shore - 170;
  const peopleHeight = (WIDTH * FRIENDS_VIEWBOX.height) / FRIENDS_VIEWBOX.width;
  const digitWidth = (SIGN_WIDTH * SIGN_SCALE) / sign.length;
  const lit = lights[lights.length - 1];

  return (
    <View style={{ flex: 1, overflow: 'hidden', backgroundColor: colors.night }}>
      <View
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        style={StyleSheet.absoluteFill}
      >
        <Svg width={window.width} height={window.height} viewBox={`0 0 ${WIDTH} ${height}`}>
          <City width={WIDTH} y={shore} />
          <Water width={WIDTH} height={water} y={shore} />
          <G transform={`translate(${SIGN_LEFT} ${signTop}) scale(${SIGN_SCALE})`}>
            <SignFrame />
          </G>
        </Svg>
        <Animated.View style={{ position: 'absolute', top: shore * scale, left: 0, opacity: lit }}>
          <Svg width={window.width} height={water * scale} viewBox={`0 0 ${WIDTH} ${water}`}>
            <Reflections width={WIDTH} height={water} y={0} />
          </Svg>
        </Animated.View>
        {sign.map((digit, index) => {
          const left = SIGN_LEFT + (index * 124 - HALO) * SIGN_SCALE;
          const box = digitWidth + 2 * HALO * SIGN_SCALE;
          return (
            <Animated.View
              key={index}
              style={{
                position: 'absolute',
                left: left * scale,
                top: (signTop - HALO * SIGN_SCALE) * scale,
                opacity: lights[index],
              }}
            >
              <Svg
                width={box * scale}
                height={SIGN_HEIGHT * SIGN_SCALE * scale}
                viewBox={`${index * 124 - HALO} ${-HALO} ${box / SIGN_SCALE} ${SIGN_HEIGHT}`}
              >
                <DigitLights digit={digit} />
              </Svg>
            </Animated.View>
          );
        })}
        {friends.map((marks, index) => {
          const progress = people[index];
          if (!progress) return null;
          return (
            <Animated.View
              key={index}
              style={{
                position: 'absolute',
                left: 0,
                bottom: 0,
                opacity: progress.interpolate({
                  inputRange: [0, 0.35],
                  outputRange: [0, 1],
                  extrapolate: 'clamp',
                }),
                transform: [
                  {
                    translateY: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [56 * scale, 0],
                    }),
                  },
                ],
              }}
            >
              <Svg
                width={window.width}
                height={peopleHeight * scale}
                viewBox={`0 0 ${FRIENDS_VIEWBOX.width} ${FRIENDS_VIEWBOX.height}`}
              >
                <Marks marks={marks} />
              </Svg>
            </Animated.View>
          );
        })}
      </View>
      <Garland width={window.width} top={insets.top} />
      <View style={{ alignItems: 'center', gap: spacing.md, paddingTop: window.height * 0.125 }}>
        <AmaniMark width={Math.min(150, window.height * 0.17)} color={brandColors.white} />
        <Animated.View style={{ opacity: words }}>
          <AmaniText
            variant="title"
            align="center"
            maxFontSizeMultiplier={1.2}
            importantForAccessibility={title === 'Amani' ? 'no' : 'auto'}
          >
            {title}
          </AmaniText>
        </Animated.View>
      </View>
    </View>
  );
}
