import type { Animated } from 'react-native';
import { Circle, Path } from 'react-native-svg';
import { useCycle } from '../../../animations/useAmbient';
import { illustrationColors } from '../../../theme';
import { Coin } from './CoinIllustration';
import { Face, Layer, Stage } from './Stage';

const box = [260, 240] as const;

/** La pièce retombe dans le porte-monnaie, puis ressort. */
const hop = (cycle: Animated.Value, from: number) => ({
  transform: [
    {
      translateY: cycle.interpolate({
        inputRange: [0, from, from + 0.12, from + 0.26, from + 0.34, 1],
        outputRange: [0, 0, 22, -8, 0, 0],
      }),
    },
  ],
});

/** Un porte-monnaie content et ses deux pièces. Décoratif. */
export function PurseIllustration({ width = 200 }: { width?: number }) {
  const cycle = useCycle(6400);
  return (
    <Stage width={width} box={box}>
      <Layer box={box} style={hop(cycle, 0.1)}>
        <Coin x={92} y={62} r={44} />
      </Layer>
      <Layer box={box} style={hop(cycle, 0.5)}>
        <Coin x={172} y={54} r={38} />
      </Layer>
      <Layer box={box}>
        <Path
          d="M48 92H212Q246 92 246 138V184Q246 228 202 228H58Q14 228 14 184V138Q14 92 48 92Z"
          fill={illustrationColors.violet}
        />
        <Path
          d="M34 92H226"
          stroke={illustrationColors.lilac}
          strokeWidth={18}
          strokeLinecap="round"
        />
        <Circle cx={130} cy={92} r={15} fill={illustrationColors.orchid} />
        <Face x={130} y={152} light />
      </Layer>
    </Stage>
  );
}
