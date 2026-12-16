import { Path } from 'react-native-svg';
import { useCycle } from '../../../animations/useAmbient';
import { illustrationColors, useTheme } from '../../../theme';
import { Face, Layer, Stage } from './Stage';

const box = [240, 210] as const;

/** Une cloche endormie : rien ne réclame d'attention. Elle respire en dormant. Décoratif. */
export function BellIllustration({ width = 220 }: { width?: number }) {
  const { scheme } = useTheme();
  const breath = useCycle(5000);
  const snore = useCycle(6200);
  const metal = scheme === 'dark' ? illustrationColors.lilac : illustrationColors.violetDeep;
  return (
    <Stage width={width} box={box}>
      <Layer
        box={box}
        style={{
          transformOrigin: '47% 88%',
          transform: [
            { scaleX: breath.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.025, 1] }) },
            { scaleY: breath.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.06, 1] }) },
          ],
        }}
      >
        <Path d="M112 36V22" stroke={metal} strokeWidth={12} strokeLinecap="round" />
        <Path d="M90 160H134Q130 182 112 182Q94 182 90 160Z" fill={metal} />
        <Path
          d="M112 34C158 34 168 70 170 104C171 126 178 138 190 150H34C46 138 53 126 54 104C56 70 66 34 112 34Z"
          fill={illustrationColors.mango}
        />
        <Face x={112} y={98} />
      </Layer>
      <Layer
        box={box}
        style={{
          opacity: snore.interpolate({ inputRange: [0, 0.45, 0.5, 1], outputRange: [1, 0, 0, 1] }),
          transform: [
            {
              translateY: snore.interpolate({
                inputRange: [0, 0.45, 0.5, 1],
                outputRange: [0, -10, 10, 0],
              }),
            },
          ],
        }}
      >
        <Path
          d="M176 48h22l-22 24h22M208 14h16l-16 18h16"
          fill="none"
          stroke={illustrationColors.lilac}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Layer>
    </Stage>
  );
}
