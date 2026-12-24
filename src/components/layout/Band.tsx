import { useContext, type ReactNode } from 'react';
import {
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EnterView } from '../../animations/EnterView';
import {
  borders,
  NightSurface,
  spacing,
  surfaceOf,
  useTheme,
  type BandColor,
  type NightTone,
} from '../../theme';
import { BackdropContext, OnBackdropProvider } from '../backdrop/backdropContext';
import { Garland, garlandHeight } from '../season/Garland';
import { BandColorProvider } from './bandContext';

export interface BandProps {
  color?: BandColor;
  /** Pour une bande `night` : `call` donne un bouton blanc, pendant un appel. */
  tone?: NightTone;
  /** Première bande de l'écran : ajoute la place de la barre d'état. */
  top?: boolean;
  /** Dernière bande d'un écran sans barre d'onglets : ajoute la place de la barre système. */
  bottom?: boolean;
  /**
   * Occupe la hauteur restante. À mettre sur une bande de chaque écran à motifs : sinon un reste
   * de motif dépasse sous la dernière bande.
   */
  grow?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * Bande pleine largeur, sans arrondi. Les écrans sont des bandes empilées.
 * Un filet sépare deux bandes claires qui se suivent.
 * La première bande laisse voir les motifs de l'écran ; les suivantes restent unies, pour lire.
 * L'aplat est posé tout de suite ; seul le contenu glisse à l'ouverture de l'écran.
 * Pendant une saison, la première bande devient sombre et porte la guirlande.
 */
export function Band({ color = 'paper', tone, top, bottom, grow, style, children }: BandProps) {
  const { colors, festive } = useTheme();
  const { width } = useWindowDimensions();
  const dressed = festive && top === true;
  const surface = dressed ? 'night' : surfaceOf(color);
  const onBackdrop = useContext(BackdropContext) === surface && top === true;
  const insets = useSafeAreaInsets();
  // Ce qui place la bande dans l'écran reste sur l'aplat, le reste met en page le contenu.
  const { flex, flexGrow, flexShrink, flexBasis, minHeight, opacity, margin, ...inner } =
    StyleSheet.flatten(style) ?? {};
  const { marginTop, marginBottom, ...content } = inner;
  const band = (
    <BandColorProvider value={surface}>
      <View
        style={[
          { backgroundColor: onBackdrop ? 'transparent' : colors[surface] },
          surface === 'paper' &&
            !top && { borderTopWidth: borders.line, borderTopColor: colors.line },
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
              paddingTop: top
                ? insets.top + (dressed ? garlandHeight(width) : spacing.xs)
                : spacing.lg,
              paddingBottom: spacing.lg + (bottom ? insets.bottom : 0),
            },
            flex ? { flex: 1 } : { flexGrow: 1 },
            content,
          ]}
        >
          <OnBackdropProvider value={onBackdrop}>{children}</OnBackdropProvider>
        </EnterView>
        {dressed ? (
          <>
            <StatusBar barStyle="light-content" />
            <Garland width={width} top={insets.top} />
          </>
        ) : null}
      </View>
    </BandColorProvider>
  );
  return surface === 'night' ? <NightSurface tone={tone}>{band}</NightSurface> : band;
}

/** Une valeur `undefined` effacerait un style posé avant elle. */
const definedOnly = (style: ViewStyle): ViewStyle =>
  Object.fromEntries(Object.entries(style).filter(([, value]) => value !== undefined));
