import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EnterView } from '../../animations/EnterView';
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

/**
 * Bande pleine largeur, sans arrondi. Les écrans sont des bandes empilées.
 * L'aplat est posé tout de suite ; seul le contenu glisse à l'ouverture de l'écran.
 */
export function Band({ color = 'paper', top, bottom, grow, style, children }: BandProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // Ce qui place la bande dans l'écran reste sur l'aplat, le reste met en page le contenu.
  const { flex, flexGrow, flexShrink, flexBasis, minHeight, opacity, margin, ...inner } =
    StyleSheet.flatten(style) ?? {};
  const { marginTop, marginBottom, ...content } = inner;
  const band = (
    <BandColorProvider value={color}>
      <View
        style={[
          { backgroundColor: colors[color] },
          grow && { flexGrow: 1 },
          definedOnly({
            flex,
            flexGrow,
            flexShrink,
            flexBasis,
            minHeight,
            opacity,
            margin,
            marginTop,
            marginBottom,
          }),
        ]}
      >
        <EnterView
          style={[
            {
              paddingHorizontal: spacing.gutter,
              paddingTop: top ? insets.top + spacing.xs : spacing.lg,
              paddingBottom: spacing.lg + (bottom ? insets.bottom : 0),
            },
            flex ? { flex: 1 } : { flexGrow: 1 },
            content,
          ]}
        >
          {children}
        </EnterView>
      </View>
    </BandColorProvider>
  );
  return color === 'night' ? <NightSurface>{band}</NightSurface> : band;
}

/** Une valeur `undefined` effacerait un style posé avant elle. */
const definedOnly = (style: ViewStyle): ViewStyle =>
  Object.fromEntries(Object.entries(style).filter(([, value]) => value !== undefined));
