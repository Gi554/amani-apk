import { View } from 'react-native';
import Svg from 'react-native-svg';
import { brandColors, useTheme } from '../../theme';
import { useBandColor } from '../layout/bandContext';
import { logoColors, monochrome, type LogoTone } from './logoColors';
import { LogoBrush, LogoDetails, LogoStrokes, LogoWavesLeft, LogoWavesRight } from './LogoParts';
import { LOGO_VIEWBOX } from './logoPaths';

export interface AmaniMarkProps {
  /** Largeur en dp. La hauteur suit les proportions du logo. */
  width?: number;
  tone?: LogoTone;
  /** Version une couleur. Prioritaire sur `tone`. */
  color?: string;
  /** Retire le logo du lecteur d'écran quand un texte voisin dit déjà « Amani ». */
  decorative?: boolean;
}

export const logoHeight = (width: number): number =>
  (width * LOGO_VIEWBOX.height) / LOGO_VIEWBOX.width;

/** Symbole Amani, immobile. Blanc sur la nuit pendant une saison, où ses teintes se perdraient. */
export function AmaniMark({
  width = 62,
  tone = 'original',
  color,
  decorative = false,
}: AmaniMarkProps) {
  const { scheme, season } = useTheme();
  const band = useBandColor();
  const onNight = scheme === 'dark' || band === 'night';
  const single = color ?? (season && onNight ? brandColors.white : undefined);
  const colors = single ? monochrome(single) : logoColors[tone];
  return (
    <View
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : 'image'}
      accessibilityLabel={decorative ? undefined : 'Amani'}
      importantForAccessibility={decorative ? 'no-hide-descendants' : 'yes'}
      style={{ width, height: logoHeight(width) }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`}
      >
        <LogoWavesLeft colors={colors} />
        <LogoWavesRight colors={colors} />
        <LogoBrush colors={colors} />
        <LogoStrokes colors={colors} />
        <LogoDetails colors={colors} />
      </Svg>
    </View>
  );
}
