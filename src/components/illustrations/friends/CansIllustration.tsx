import type { Animated } from 'react-native';
import { Ellipse, Path, Rect } from 'react-native-svg';
import { useCycle } from '../../../animations/useAmbient';
import { illustrationColors as c, useTheme } from '../../../theme';
import { Face, Layer, Stage } from './Stage';

const box = [320, 180] as const;

/** Les deux boîtes penchent la tête tour à tour. */
const sway = (cycle: Animated.Value, side: 1 | -1) => ({
  transformOrigin: side === 1 ? '20% 90%' : '80% 90%',
  transform: [
    {
      rotate: cycle.interpolate({
        inputRange: [0, 0.25, 0.5, 0.75, 1],
        outputRange: ['0deg', `${side * 5}deg`, '0deg', `${side * -3}deg`, '0deg'],
      }),
    },
  ],
});

/** Deux boîtes de conserve et leur fil : le téléphone de l'enfance. Le fil s'est défait. Décoratif. */
export function CansIllustration({ width = 260 }: { width?: number }) {
  const { colors } = useTheme();
  const cycle = useCycle(5200);
  return (
    <Stage width={width} box={box}>
      <Layer box={box} style={sway(cycle, 1)}>
        <Path
          d="M108 104C126 92 130 122 144 128C154 132 152 146 144 152"
          fill="none"
          stroke={colors.accent}
          strokeWidth={8}
          strokeLinecap="round"
        />
        <Rect x={18} y={40} width={92} height={122} rx={16} fill={c.violet} />
        <Ellipse cx={64} cy={44} rx={46} ry={13} fill={c.lilac} />
        <Path d="M22 74H106M22 148H106" stroke={c.lilac} strokeWidth={6} strokeLinecap="round" />
        <Face x={64} y={102} light cheeks={false} />
      </Layer>
      <Layer box={box} style={sway(cycle, -1)}>
        <Path
          d="M212 104C194 92 190 122 178 124C166 128 170 144 180 148"
          fill="none"
          stroke={colors.accent}
          strokeWidth={8}
          strokeLinecap="round"
        />
        <Rect x={210} y={40} width={92} height={122} rx={16} fill={c.mango} />
        <Ellipse cx={256} cy={44} rx={46} ry={13} fill={c.orchid} />
        <Path d="M214 74H298M214 148H298" stroke={c.white} strokeWidth={6} strokeLinecap="round" />
        <Face x={256} y={102} />
      </Layer>
    </Stage>
  );
}
