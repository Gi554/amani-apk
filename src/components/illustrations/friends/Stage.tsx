import type { ReactNode } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { illustrationColors } from '../../../theme';

export interface StageProps {
  width: number;
  /** Largeur et hauteur du dessin, dans ses propres unités. */
  box: readonly [number, number];
  children: ReactNode;
}

/** Cadre d'un personnage, fait de calques superposés. Décoratif : le texte porte l'information. */
export function Stage({ width, box: [boxWidth, boxHeight], children }: StageProps) {
  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={{ width, height: (width * boxHeight) / boxWidth, alignSelf: 'center' }}
    >
      {children}
    </View>
  );
}

export interface LayerProps {
  box: readonly [number, number];
  /** `transform`, `transformOrigin` et `opacity`, animés ou non. */
  style?: Animated.WithAnimatedValue<StyleProp<ViewStyle>>;
  children: ReactNode;
}

/** Calque animé. Seul le calque bouge : son dessin n'est jamais recalculé. */
export function Layer({ box: [width, height], style, children }: LayerProps) {
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
        {children}
      </Svg>
    </Animated.View>
  );
}

export interface FaceProps {
  x: number;
  y: number;
  /** Sur un corps foncé, les traits sont blancs. */
  light?: boolean;
  cheeks?: boolean;
  /** `false` quand les yeux sont dessinés dans un autre calque. */
  eyes?: boolean;
}

export const closedEyes = (x: number, y: number) =>
  `M${x - 22} ${y}q7 8 14 0M${x + 8} ${y}q7 8 14 0`;

/** Yeux fermés, petit sourire : le visage commun à tous les personnages. */
export function Face({ x, y, light = false, cheeks = true, eyes = true }: FaceProps) {
  return (
    <>
      {cheeks ? (
        <>
          <Circle cx={x - 34} cy={y + 12} r={7} fill={illustrationColors.cheek} opacity={0.55} />
          <Circle cx={x + 34} cy={y + 12} r={7} fill={illustrationColors.cheek} opacity={0.55} />
        </>
      ) : null}
      <Path
        d={`${eyes ? closedEyes(x, y) : ''}M${x - 10} ${y + 15}q10 11 20 0`}
        fill="none"
        stroke={light ? illustrationColors.white : illustrationColors.ink}
        strokeWidth={5.5}
        strokeLinecap="round"
      />
    </>
  );
}
