import type { Animated } from 'react-native';
import { Path } from 'react-native-svg';
import { useCycle } from '../../../animations/useAmbient';
import { illustrationColors } from '../../../theme';
import { Face, Layer, Stage } from './Stage';

const box = [340, 210] as const;

/** Chacune son tour : deux petits élans, puis elle écoute l'autre. */
const speak = (cycle: Animated.Value, from: number) => {
  const inputRange = [0, ...[0, 0.06, 0.12, 0.18, 0.26].map((beat) => from + beat), 1];
  return [
    { translateY: cycle.interpolate({ inputRange, outputRange: [0, 0, -6, -1, -5, 0, 0] }) },
    { scale: cycle.interpolate({ inputRange, outputRange: [1, 1, 1.05, 1.01, 1.04, 1, 1] }) },
  ];
};

/** Deux bulles qui se répondent. Décoratif. */
export function BubblesIllustration({ width = 280 }: { width?: number }) {
  const cycle = useCycle(5600);
  return (
    <Stage width={width} box={box}>
      <Layer box={box} style={{ transformOrigin: '18% 75%', transform: speak(cycle, 0.08) }}>
        <Path
          d="M34 24H172Q196 24 196 48V104Q196 128 172 128H92L60 158V128H34Q10 128 10 104V48Q10 24 34 24Z"
          fill={illustrationColors.violet}
        />
        <Face x={92} y={70} light cheeks={false} />
      </Layer>
      <Layer box={box} style={{ transformOrigin: '84% 94%', transform: speak(cycle, 0.55) }}>
        <Path
          d="M190 74H304Q328 74 328 98V146Q328 170 304 170H286V198L256 170H190Q166 170 166 146V98Q166 74 190 74Z"
          fill={illustrationColors.mango}
        />
        <Face x={247} y={112} />
      </Layer>
      <Layer
        box={box}
        style={{
          opacity: cycle.interpolate({
            inputRange: [0, 0.4, 0.52, 0.6, 1],
            outputRange: [1, 1, 0.2, 1, 1],
          }),
        }}
      >
        <Path
          d="M226 50L232 30M256 46L268 28M282 56L300 46"
          fill="none"
          stroke={illustrationColors.lilac}
          strokeWidth={8}
          strokeLinecap="round"
        />
      </Layer>
    </Stage>
  );
}
