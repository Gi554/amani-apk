import { Path } from 'react-native-svg';
import { festiveColors } from '../../theme';
import { discs, type Point } from './lights';

/** Ampoules allumées : deux halos, le verre et le filament. Elles ne clignotent jamais. */
export function Bulbs({ points, radius }: { points: readonly Point[]; radius: number }) {
  return (
    <>
      <Path d={discs(points, radius * 2.5)} fill={festiveColors.gold} opacity={0.12} />
      <Path d={discs(points, radius * 1.65)} fill={festiveColors.gold} opacity={0.22} />
      <Path d={discs(points, radius)} fill={festiveColors.gold} />
      <Path d={discs(points, radius / 2)} fill={festiveColors.glow} />
    </>
  );
}
