import { memo, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { getPatterns, patternStrength, useTheme } from '../../theme';
import { cover, tiles, type BackdropName } from './shapes';

export interface BackdropProps {
  name: BackdropName;
  /** Couleur du fond sur lequel les motifs sont posés. */
  surface?: 'paper' | 'mango';
}

/** Motifs derrière un écran. Toujours immobiles : le mouvement est réservé aux illustrations. */
export const Backdrop = memo(function Backdrop({ name, surface = 'paper' }: BackdropProps) {
  const { scheme, season } = useTheme();
  const { width, height } = useWindowDimensions();
  const motifs = useMemo(() => cover(tiles[name], width, height), [name, width, height]);
  const palette = getPatterns(scheme, surface, season);
  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { opacity: patternStrength[name] }]}
    >
      <Svg width={width} height={height}>
        {motifs.map(({ x, y, rotate, marks }, index) => (
          <G key={index} transform={`translate(${x} ${y}) rotate(${rotate})`}>
            {marks.map(({ d, paint, stroke }, mark) => (
              <Path
                key={mark}
                d={d}
                fill={stroke ? 'none' : palette[paint]}
                stroke={stroke ? palette[paint] : 'none'}
                strokeWidth={stroke ?? 0}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </G>
        ))}
      </Svg>
    </View>
  );
});
