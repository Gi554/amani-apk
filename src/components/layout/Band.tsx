import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NightSurface, spacing, useTheme, type BandColor } from '../../theme';
import { BandColorProvider } from './bandContext';

export interface BandProps {
  color?: BandColor;
  /** Première bande de l'écran : ajoute la place de la barre d'état. */
  top?: boolean;
  /** Dernière bande d'un écran sans barre d'onglets : ajoute la place de la barre système. */
  bottom?: boolean;
  /** Occupe la hauteur restante. À mettre sur la bande colorée des écrans courts. */
  grow?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** Bande pleine largeur, sans arrondi. Les écrans sont des bandes empilées. */
export function Band({ color = 'paper', top, bottom, grow, style, children }: BandProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const band = (
    <BandColorProvider value={color}>
      <View
        style={[
          {
            backgroundColor: colors[color],
            paddingHorizontal: spacing.gutter,
            paddingTop: top ? insets.top + spacing.xs : spacing.lg,
            paddingBottom: spacing.lg + (bottom ? insets.bottom : 0),
          },
          grow && { flexGrow: 1 },
          style,
        ]}
      >
        {children}
      </View>
    </BandColorProvider>
  );
  return color === 'night' ? <NightSurface>{band}</NightSurface> : band;
}
