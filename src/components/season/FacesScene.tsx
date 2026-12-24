import { memo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { useCycle } from '../../animations/useAmbient';
import { festiveColors, illustrationColors } from '../../theme';
import { leftFace, rightFace } from './facesPaths';
import { Marks } from './Marks';

const WIDTH = 412;
const HEIGHT = 270;
const BETWEEN = 150;
const WAVE_CYCLE = 5200;
const waves = [
  { color: illustrationColors.violet, width: 9, turns: 1.5, amplitude: 24 },
  { color: festiveColors.cream, width: 6, turns: 2, amplitude: 15 },
  { color: festiveColors.night, width: 7, turns: 2.5, amplitude: 20 },
] as const;

const wave = (turns: number, amplitude: number): string => {
  let d = '';
  for (let x = 0; x <= BETWEEN; x += 5) {
    const envelope = 0.25 + 0.75 * Math.sin((Math.PI * x) / BETWEEN);
    const y = Math.sin((x / BETWEEN) * Math.PI * 2 * turns) * amplitude * envelope;
    d += `${d ? 'L' : 'M'}${x} ${Math.round(y * 10) / 10}`;
  }
  return d;
};
const paths = waves.map(({ turns, amplitude }) => wave(turns, amplitude));

/** Deux personnes se sourient, la voix passe de l'une à l'autre. Décoratif. */
export const FacesScene = memo(function FacesScene({ width }: { width: number }) {
  const cycle = useCycle(WAVE_CYCLE);
  const scale = width / WIDTH;
  const height = HEIGHT * scale;
  const breathe = cycle.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.55, 1] });
  return (
    <View importantForAccessibility="no-hide-descendants" style={{ width, height }}>
      <Animated.View
        style={{
          position: 'absolute',
          left: 131 * scale,
          top: 153 * scale,
          transform: [{ scaleY: breathe }],
        }}
      >
        <Svg width={BETWEEN * scale} height={70 * scale} viewBox={`0 -35 ${BETWEEN} 70`}>
          {waves.map(({ color, width: thickness }, index) => (
            <Path
              key={color}
              d={paths[index]}
              fill="none"
              stroke={color}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </Svg>
      </Animated.View>
      <Svg
        style={StyleSheet.absoluteFill}
        width={width}
        height={height}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      >
        <G transform="translate(-28 -34) scale(0.86)">
          <Marks marks={leftFace} />
        </G>
        <G transform="translate(440 -34) scale(-0.86 0.86)">
          <Marks marks={rightFace} />
        </G>
      </Svg>
    </View>
  );
});
