import type { ReactNode } from 'react';
import { View } from 'react-native';
import { NightSurface, radii, sizes, surfaceOf, useTheme, type BandColor } from '../../theme';

export interface ThumbProps {
  size?: number;
  color?: BandColor;
  /** Icône, illustration ou photo. */
  children: ReactNode;
}

/** Vignette ronde, décorative. */
export function Thumb({ size = sizes.avatar, color = 'lavender', children }: ThumbProps) {
  const { colors } = useTheme();
  const surface = surfaceOf(color, 'lavender');
  const thumb = (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: radii.round,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors[surface],
      }}
    >
      {children}
    </View>
  );
  return surface === 'night' ? <NightSurface>{thumb}</NightSurface> : thumb;
}
