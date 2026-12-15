import Svg, { Ellipse, Path } from 'react-native-svg';
import { illustrationColors, useTheme } from '../../theme';

/** Un siège libre : un moment réservé, ou une place à prendre. Décoratif. */
export function StoolIllustration({ width = 150 }: { width?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={width} height={(width * 130) / 150} viewBox="45 55 150 130" accessible={false}>
      <Path
        d="M78 92C84 124 80 144 66 172M162 92C156 124 160 144 174 172M120 92V164M76 134H164"
        fill="none"
        stroke={colors.ink}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <Ellipse cx={120} cy={78} rx={60} ry={12} fill={illustrationColors.mango} />
    </Svg>
  );
}
