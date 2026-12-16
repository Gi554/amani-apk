import { Circle, Path } from 'react-native-svg';
import { useArrival, useCycle } from '../../../animations/useAmbient';
import { illustrationColors } from '../../../theme';
import { closedEyes, Face, Layer, Stage } from './Stage';

const box = [220, 220] as const;
const EYES = { x: 80, y: 122 };

/** Une lune qui ferme doucement les yeux : la journée peut se reposer. Décoratif. */
export function MoonIllustration({ width = 200 }: { width?: number }) {
  // Les paupières descendent, se rouvrent à moitié, puis se ferment.
  const sleep = useArrival(3600, 500);
  const twinkle = useCycle(5600);
  return (
    <Stage width={width} box={box}>
      <Layer box={box}>
        <Path
          d="M132 26A86 86 0 1 0 194 144A70 70 0 0 1 132 26Z"
          fill={illustrationColors.lilac}
        />
        <Face x={EYES.x} y={EYES.y} eyes={false} cheeks={false} />
      </Layer>
      <Layer
        box={box}
        style={{
          opacity: sleep.interpolate({ inputRange: [0, 0.9, 0.94, 1], outputRange: [1, 1, 0, 0] }),
          transformOrigin: '36.4% 55.5%',
          transform: [
            {
              scaleY: sleep.interpolate({
                inputRange: [0, 0.3, 0.5, 0.92, 1],
                outputRange: [1, 0.3, 0.65, 0.12, 0.12],
              }),
            },
          ],
        }}
      >
        <Circle cx={EYES.x - 15} cy={EYES.y} r={6.5} fill={illustrationColors.ink} />
        <Circle cx={EYES.x + 15} cy={EYES.y} r={6.5} fill={illustrationColors.ink} />
      </Layer>
      <Layer
        box={box}
        style={{
          opacity: sleep.interpolate({ inputRange: [0, 0.9, 0.96, 1], outputRange: [0, 0, 1, 1] }),
        }}
      >
        <Path
          d={closedEyes(EYES.x, EYES.y)}
          fill="none"
          stroke={illustrationColors.ink}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      </Layer>
      <Layer
        box={box}
        style={{
          opacity: twinkle.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.5, 1] }),
        }}
      >
        <Path
          d="M168 48l6 14 14 6-14 6-6 14-6-14-14-6 14-6ZM196 96l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z"
          fill={illustrationColors.mango}
        />
      </Layer>
    </Stage>
  );
}
