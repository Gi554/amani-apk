import type { ReactNode } from 'react';
import { View } from 'react-native';
import { NightSurface, radii, sizes, useTheme, type BandColor } from '../../theme';

export interface ThumbProps {
  size?: number;
  color?: BandColor;
  /** Icône, illustration ou photo. */
  children: ReactNode;
}

/** Vignette ronde, décorative. */
export function Thumb({ size = sizes.avatar, color = 'linen', children }: ThumbProps) {
  const { colors } = useTheme();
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
        backgroundColor: colors[color],
      }}
    >
      {children}
    </View>
  );
  return color === 'night' ? <NightSurface>{thumb}</NightSurface> : thumb;
}
