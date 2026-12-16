import { Circle, Path } from 'react-native-svg';
import { useArrival, useCycle } from '../../../animations/useAmbient';
import { illustrationColors } from '../../../theme';
import { Face, Layer, Stage } from './Stage';

const box = [220, 220] as const;
const RAYS = 14;

const rays = Array.from({ length: RAYS }, (_, index) => {
  const angle = (index * 2 * Math.PI) / RAYS;
  const end = index % 2 ? 92 : 100;
  const point = (radius: number) =>
    `${(110 + Math.cos(angle) * radius).toFixed(1)} ${(110 + Math.sin(angle) * radius).toFixed(1)}`;
  return `M${point(76)}L${point(end)}`;
}).join('');

/** Un soleil qui s'étire au réveil, puis rayonne calmement. Décoratif. */
export function SunIllustration({ width = 200 }: { width?: number }) {
  const waking = useArrival(1800, 250);
  const glow = useCycle(6000);
  return (
    <Stage width={width} box={box}>
      <Layer
        box={box}
        style={{
          opacity: waking.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }),
          transform: [
            {
              scale: waking.interpolate({
                inputRange: [0, 0.35, 0.7, 1],
                outputRange: [0.7, 0.8, 1.08, 1],
              }),
            },
            { scale: glow.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.04, 1] }) },
          ],
        }}
      >
        <Path d={rays} stroke={illustrationColors.mango} strokeWidth={10} strokeLinecap="round" />
      </Layer>
      <Layer
        box={box}
        style={{
          transformOrigin: '50% 78%',
          transform: [
            {
              scaleX: waking.interpolate({
                inputRange: [0, 0.3, 0.7, 1],
                outputRange: [1.04, 1.06, 0.95, 1],
              }),
            },
            {
              scaleY: waking.interpolate({
                inputRange: [0, 0.3, 0.7, 1],
                outputRange: [0.92, 0.88, 1.1, 1],
              }),
            },
          ],
        }}
      >
        <Circle cx={110} cy={110} r={62} fill={illustrationColors.mango} />
        <Face x={110} y={108} />
      </Layer>
    </Stage>
  );
}
