import { memo } from 'react';
import { View } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { duo } from './friendsPaths';
import { sign } from './lights';
import { Marks } from './Marks';
import { City, Reflections, Water } from './Shore';
import { DigitLights, SignFrame } from './Sign';

const SHORE = 196;
const WATER = 112;
const HEIGHT = SHORE + WATER;
const BASE_WIDTH = 412;
/** Sur un petit écran, on recule : la scène garde sa largeur mais perd un tiers de sa hauteur. */
const COMPACT_WIDTH = 600;

export interface LagoonSceneProps {
  width: number;
  compact?: boolean;
}

/** L'enseigne 2027 au bord de l'eau et deux amis qui la regardent. Décoratif. */
export const LagoonScene = memo(function LagoonScene({ width, compact }: LagoonSceneProps) {
  const span = compact ? COMPACT_WIDTH : BASE_WIDTH;
  const shift = (span - BASE_WIDTH) / 2;
  return (
    <View importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={(width * HEIGHT) / span} viewBox={`0 0 ${span} ${HEIGHT}`}>
        <City width={span} y={SHORE} />
        <Water width={span} height={WATER + 4} y={SHORE} />
        <Reflections width={span} height={WATER} y={SHORE} />
        <G transform={`translate(${shift + 32} 28) scale(0.74)`}>
          <SignFrame />
          {sign.map((digit, index) => (
            <DigitLights key={index} digit={digit} />
          ))}
        </G>
        <G transform={`translate(${shift + 102} 170) scale(0.138)`}>
          <Marks marks={duo} />
        </G>
      </Svg>
    </View>
  );
});
