import { Circle } from 'react-native-svg';
import { illustrationColors, useTheme } from '../../../theme';
import { Face, Layer, Stage } from './Stage';

const box = [140, 140] as const;

/** Une pièce contente. Blanche le jour, pour se voir aussi sur une bande mangue. */
export function Coin({ x, y, r = 60 }: { x: number; y: number; r?: number }) {
  const { scheme } = useTheme();
  const dark = scheme === 'dark';
  return (
    <>
      <Circle cx={x} cy={y} r={r} fill={illustrationColors.violet} />
      <Circle
        cx={x}
        cy={y}
        r={r * 0.84}
        fill={dark ? illustrationColors.mango : illustrationColors.white}
      />
      <Face x={x} y={y - 4} cheeks={r > 50} />
    </>
  );
}

/** Décoratif. */
export function CoinIllustration({ width = 96 }: { width?: number }) {
  return (
    <Stage width={width} box={box}>
      <Layer box={box}>
        <Coin x={70} y={70} />
      </Layer>
    </Stage>
  );
}
