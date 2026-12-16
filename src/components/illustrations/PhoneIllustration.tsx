import type { Animated } from 'react-native';
import { G, Path, Rect } from 'react-native-svg';
import { useCycle } from '../../animations/useAmbient';
import { illustrationColors as c, useTheme } from '../../theme';
import { Face, Layer, Stage } from './friends/Stage';

const box = [280, 240] as const;

/** Deux petites vibrations, puis une longue pause. */
const buzz = (cycle: Animated.Value) => ({
  transform: [
    {
      rotate: cycle.interpolate({
        inputRange: [0, 0.5, 0.53, 0.56, 0.59, 0.62, 0.65, 1],
        outputRange: ['0deg', '0deg', '-4deg', '4deg', '-3deg', '3deg', '0deg', '0deg'],
      }),
    },
  ],
});

/** Un téléphone qui vibre et attend un code, avec les ondes du logo. Décoratif. */
export function PhoneIllustration({ width = 260 }: { width?: number }) {
  const { scheme } = useTheme();
  const cycle = useCycle(4200);
  const near = scheme === 'dark' ? c.orchid : c.violet;
  return (
    <Stage width={width} box={box}>
      <Layer box={box}>
        <G fill="none" strokeLinecap="round" strokeWidth={10}>
          <Path stroke={near} d="M60 92C50 112 50 132 60 152M220 92C230 112 230 132 220 152" />
          <Path
            stroke={scheme === 'dark' ? c.lilac : c.white}
            d="M36 104C30 116 30 128 36 140M244 104C250 116 250 128 244 140"
          />
        </G>
      </Layer>
      <Layer box={box} style={buzz(cycle)}>
        <Rect x={82} y={14} width={116} height={212} rx={26} fill={c.violetDeep} />
        <Rect x={93} y={27} width={94} height={186} rx={15} fill={c.lavender} />
        <Path d="M128 38H152" stroke={c.lilac} strokeWidth={6} strokeLinecap="round" />
        <Face x={140} y={92} />
        <Rect x={104} y={138} width={72} height={58} rx={14} fill={c.violet} />
        {/* Un code à taper : rien n'est encore validé. */}
        <Path
          d="M122 167H122.1M140 167H140.1M158 167H158.1"
          stroke={c.white}
          strokeWidth={11}
          strokeLinecap="round"
        />
      </Layer>
    </Stage>
  );
}
