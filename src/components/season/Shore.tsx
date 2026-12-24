import { useMemo } from 'react';
import { G, Path, Rect } from 'react-native-svg';
import { festiveColors } from '../../theme';
import { ripples } from './lights';

/** Toits de la ville et fenêtres allumées, de part et d'autre de l'eau. */
export function City({ width, y }: { width: number; y: number }) {
  return (
    <>
      <G transform={`translate(0 ${y})`}>
        <Path d="M-4 0V-20H20V-34H46V-16H70V-26H84V-10H110V0Z" fill={festiveColors.shadow} />
        <Path d="M10 -12h4v5h-4ZM30 -24h4v5h-4ZM38 -12h4v5h-4ZM76 -16h4v5h-4Z" fill={festiveColors.gold} opacity={0.85} />
      </G>
      <G transform={`translate(${width} ${y})`}>
        <Path d="M4 0V-28H-16V-16H-40V-38H-62V-14H-86V-8H-106V0Z" fill={festiveColors.shadow} />
        <Path d="M-52 -28h4v5h-4ZM-52 -16h4v5h-4ZM-28 -9h4v5h-4ZM-8 -18h4v5h-4Z" fill={festiveColors.gold} opacity={0.85} />
      </G>
    </>
  );
}

export function Water({ width, height, y }: { width: number; height: number; y: number }) {
  return <Rect x={-4} y={y} width={width + 8} height={height} fill={festiveColors.lagoon} />;
}

export function Reflections({ width, height, y }: { width: number; height: number; y: number }) {
  const rows = useMemo(() => ripples(width, height), [height, width]);
  return (
    <G transform={`translate(0 ${y})`}>
      {rows.map(({ d, opacity, bright }, index) => (
        <Path
          key={index}
          d={d}
          fill="none"
          stroke={bright ? festiveColors.gold : festiveColors.amber}
          strokeWidth={2.6}
          strokeLinecap="round"
          opacity={opacity}
        />
      ))}
    </G>
  );
}
