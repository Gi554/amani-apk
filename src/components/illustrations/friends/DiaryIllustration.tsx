import { Path, Rect } from 'react-native-svg';
import { useCycle } from '../../../animations/useAmbient';
import { illustrationColors } from '../../../theme';
import { Face, Layer, Stage } from './Stage';

const box = [240, 200] as const;

/** Un carnet fermé qui garde ses pages pour vous. Son marque-page se balance. Décoratif. */
export function DiaryIllustration({ width = 220 }: { width?: number }) {
  const sway = useCycle(5600);
  return (
    <Stage width={width} box={box}>
      <Layer
        box={box}
        style={{
          transformOrigin: '63% 78%',
          transform: [
            {
              rotate: sway.interpolate({
                inputRange: [0, 0.25, 0.5, 0.75, 1],
                outputRange: ['0deg', '6deg', '0deg', '-6deg', '0deg'],
              }),
            },
          ],
        }}
      >
        <Path d="M142 148H162V192L152 182L142 192Z" fill={illustrationColors.mango} />
      </Layer>
      <Layer box={box}>
        <Rect x={50} y={22} width={142} height={142} rx={16} fill={illustrationColors.white} />
        <Path
          d="M188 40V150M182 40V150"
          stroke={illustrationColors.lilac}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <Rect x={42} y={14} width={136} height={146} rx={18} fill={illustrationColors.lilac} />
        <Path
          d="M42 32Q42 14 60 14H66V160H60Q42 160 42 142Z"
          fill={illustrationColors.violetDeep}
        />
        <Path d="M164 14V160" stroke={illustrationColors.mango} strokeWidth={9} />
        <Face x={114} y={84} />
      </Layer>
    </Stage>
  );
}
