import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { festiveColors } from '../../theme';
import { Bulbs } from './Bulbs';
import { discs, type Point } from './lights';

const ROW = { width: 412, height: 100 } as const;
const row: readonly Point[] = [[96, 50], [206, 60], [316, 50]];
const socket = ([x, y]: Point, radius: number) => `M${x} ${y - radius * 1.7}v${radius}`;

/** Trois lampes sur un fil. Les `lit` premières sont allumées. Décoratif. */
export function LampRow({ width, lit }: { width: number; lit: number }) {
  const on = row.slice(0, lit);
  const off = row.slice(lit);
  return (
    <View importantForAccessibility="no-hide-descendants">
      <Svg
        width={width}
        height={(Math.min(width, 520) * ROW.height) / ROW.width}
        viewBox={`0 0 ${ROW.width} ${ROW.height}`}
      >
        <Path d="M-60 -4Q206 62 472 -4" fill="none" stroke={festiveColors.shadow} strokeWidth={3} />
        <Path
          d={row.map((point) => socket(point, 15)).join('')}
          stroke={festiveColors.shadow}
          strokeWidth={13}
        />
        {off.length > 0 ? (
          <Path
            d={discs(off, 15)}
            fill={festiveColors.tube}
            stroke={festiveColors.fold}
            strokeWidth={2}
          />
        ) : null}
        {on.length > 0 ? <Bulbs points={on} radius={15} /> : null}
      </Svg>
    </View>
  );
}

const lamp: readonly Point[] = [[36, 44]];

/** Une lampe allumée au bout de son fil. Décoratif. */
export function HangingLamp() {
  return (
    <View importantForAccessibility="no-hide-descendants">
      <Svg width={72} height={78} viewBox="0 0 72 78">
        <Path d="M36 0V22" stroke={festiveColors.shadow} strokeWidth={3} />
        <Path d="M36 20V34" stroke={festiveColors.shadow} strokeWidth={13} />
        <Bulbs points={lamp} radius={13} />
      </Svg>
    </View>
  );
}
