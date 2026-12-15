import { useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { illustrationColors, useTheme } from '../../theme';

export interface KnotIllustrationProps {
  /** Le fil est démêlé. */
  untied?: boolean;
  /** Par défaut, la largeur de l'écran. */
  width?: number;
}

const KNOT =
  'M16 120C50 120 70 60 116 60C160 60 160 150 112 150C70 150 80 84 130 84C176 84 150 168 104 124C76 98 120 40 150 70C176 98 190 120 226 120';
const UNTIED = 'M16 104C40 84 60 84 84 104S128 124 152 104S202 84 226 104';

/** Un fil emmêlé, puis dénoué : il raconte la récupération du compte. Décoratif. */
export function KnotIllustration({ untied = false, width }: KnotIllustrationProps) {
  const { colors } = useTheme();
  const window = useWindowDimensions();
  const drawn = width ?? Math.min(window.width, 412);
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{ width: drawn, height: drawn * 0.62, alignSelf: 'center' }}
    >
      <Svg width="100%" height="100%" viewBox="0 30 240 150">
        <Path
          d={untied ? UNTIED : KNOT}
          fill="none"
          stroke={untied ? colors.ink : illustrationColors.violet}
          strokeWidth={untied ? 9 : 13}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}
