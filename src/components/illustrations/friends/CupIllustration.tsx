import type { Animated } from 'react-native';
import { Path } from 'react-native-svg';
import { useCycle } from '../../../animations/useAmbient';
import { illustrationColors, useTheme } from '../../../theme';
import { Face, Layer, Stage } from './Stage';

const box = [240, 226] as const;

/** Le filet monte et s'efface, puis revient par le bas. */
const rise = (cycle: Animated.Value) => ({
  opacity: cycle.interpolate({ inputRange: [0, 0.45, 0.5, 1], outputRange: [1, 0, 0, 1] }),
  transform: [
    {
      translateY: cycle.interpolate({
        inputRange: [0, 0.45, 0.5, 1],
        outputRange: [0, -14, 12, 0],
      }),
    },
  ],
});

/** Une tasse chaude : une pause, un moment pour soi. La vapeur monte doucement. Décoratif. */
export function CupIllustration({ width = 220 }: { width?: number }) {
  const { scheme } = useTheme();
  const left = useCycle(5200);
  const right = useCycle(6400);
  const steam = (d: string) => (
    <Path
      d={d}
      fill="none"
      stroke={illustrationColors.orchid}
      strokeWidth={11}
      strokeLinecap="round"
    />
  );
  return (
    <Stage width={width} box={box}>
      <Layer box={box} style={rise(left)}>
        {steam('M84 68Q70 54 84 40T84 12')}
      </Layer>
      <Layer box={box} style={rise(right)}>
        {steam('M122 68Q108 54 122 40T122 12')}
      </Layer>
      <Layer box={box}>
        <Path
          d="M172 112Q214 108 210 140Q206 168 164 164"
          fill="none"
          stroke={scheme === 'dark' ? illustrationColors.lilac : illustrationColors.violetDeep}
          strokeWidth={15}
          strokeLinecap="round"
        />
        <Path d="M34 88H176V148Q176 196 128 196H82Q34 196 34 148Z" fill={illustrationColors.violet} />
        <Path
          d="M36 104q12 12 23 0t23 0t23 0t23 0t23 0t23 0"
          fill="none"
          stroke={illustrationColors.mango}
          strokeWidth={9}
          strokeLinecap="round"
        />
        <Face x={105} y={142} light cheeks={false} />
        <Path
          d="M20 212H196"
          stroke={illustrationColors.orchid}
          strokeWidth={12}
          strokeLinecap="round"
        />
      </Layer>
    </Stage>
  );
}
