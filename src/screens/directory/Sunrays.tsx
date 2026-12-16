import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { illustrationColors, useTheme } from '../../theme';

const CENTER = { x: 206, y: 144 };

/** Demi-cercle de rayons, longs et courts, autour du portrait. */
const rays = Array.from({ length: 13 }, (_, index) => {
  const angle = Math.PI * (1.08 - (index * 1.16) / 12);
  const end = index % 2 ? 196 : 176;
  const at = (radius: number) =>
    `${(CENTER.x + radius * Math.cos(angle)).toFixed(1)} ${(CENTER.y - radius * Math.sin(angle)).toFixed(1)}`;
  return `M${at(154)}L${at(end)}`;
}).join('');

/** Rayons immobiles derrière le portrait d'un professionnel. Décoratif. */
export function Sunrays() {
  const { scheme } = useTheme();
  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { top: undefined, height: 290, overflow: 'visible' }]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 412 290"
        preserveAspectRatio="xMidYMax meet"
        style={{ overflow: 'visible' }}
      >
        <Path
          d={rays}
          fill="none"
          stroke={scheme === 'dark' ? illustrationColors.lilac : illustrationColors.violet}
          strokeWidth={10}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}
