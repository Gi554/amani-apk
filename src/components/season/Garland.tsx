import { memo, useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { festiveColors } from '../../theme';
import { Bulbs } from './Bulbs';
import { DRAPE_COUNT, garland, GARLAND_VIEWBOX } from './lights';

const RADIUS = 5.4;
/** Au-delà, sur une tablette, la guirlande s'étire en largeur sans descendre davantage. */
const MAX_WIDTH = 520;

/** Place à laisser au-dessus du contenu de la bande. */
export const garlandHeight = (width: number): number =>
  Math.round((Math.min(width, MAX_WIDTH) * 58) / GARLAND_VIEWBOX.width) + 6;

let opened = 0;

export interface GarlandProps {
  width: number;
  top: number;
}

/** Guirlande accrochée en haut d'un écran. Son tombé change d'un écran au suivant. */
export const Garland = memo(function Garland({ width, top }: GarlandProps) {
  const [drape] = useState(() => {
    opened = (opened + 1) % DRAPE_COUNT;
    return opened;
  });
  const { wire, bulbs } = useMemo(() => garland(drape), [drape]);
  const sockets = bulbs.map(([x, y]) => `M${x} ${y - RADIUS * 1.65}v${RADIUS}`).join('');
  const height = (Math.min(width, MAX_WIDTH) * GARLAND_VIEWBOX.height) / GARLAND_VIEWBOX.width;
  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', top, left: 0 }}
    >
      <Svg
        width={width}
        height={height}
        viewBox={`0 0 ${GARLAND_VIEWBOX.width} ${GARLAND_VIEWBOX.height}`}
        preserveAspectRatio="xMidYMin slice"
      >
        <Path d={wire} fill="none" stroke={festiveColors.shadow} strokeWidth={2.5} />
        <Path d={sockets} fill="none" stroke={festiveColors.shadow} strokeWidth={RADIUS * 0.84} />
        <Bulbs points={bulbs} radius={RADIUS} />
      </Svg>
    </View>
  );
});
