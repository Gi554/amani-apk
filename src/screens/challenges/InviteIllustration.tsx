import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { festiveColors, illustrationColors } from '../../theme';
import { SmilingShell } from './Cowrie';

/** Deux cauris se penchent l'un vers l'autre, une voix passe entre eux. Décoratif. */
export function InviteIllustration({ width }: { width: number }) {
  return (
    <View importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={width * 0.5} viewBox="0 0 320 160">
        <Path
          d="M104 92C120 92 122 66 136 66S150 116 162 116S174 60 188 60S202 92 216 92"
          fill="none"
          stroke={festiveColors.voice}
          strokeWidth={9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <G transform="translate(8 30) rotate(-9 50 58)">
          <SmilingShell />
        </G>
        <G transform="translate(212 30) rotate(9 50 58)">
          <SmilingShell />
        </G>
        <Path
          d="M160 34C152 24 140 34 160 52C180 34 168 24 160 34Z"
          fill={illustrationColors.cheek}
        />
      </Svg>
    </View>
  );
}
