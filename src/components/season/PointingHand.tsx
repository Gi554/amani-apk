import Svg, { G } from 'react-native-svg';
import { Marks, type Mark } from './Marks';

const BOX = { left: -30, top: -20, width: 240, height: 270 } as const;
const TILT = 'rotate(-32) scale(0.78)';

const hand: readonly Mark[] = [
  { paint: 'skinWarm', d: 'M-12 128H40L46 250H-18Z' },
  { paint: 'orchid', d: 'M-24 176H52L62 330H-34Z' },
  { paint: 'gold', d: 'M-24 180H52', stroke: 9 },
  { paint: 'skinWarm', d: 'M-13 60C-14 50 54 44 58 66C62 92 60 120 46 136C34 148 -2 148 -14 134C-24 120 -22 92 -13 60Z' },
  { paint: 'skinWarm', d: 'M0 10V74', stroke: 23 },
  { paint: 'skinCopper', d: 'M-5 5Q0 -3 5 5V13Q0 17 -5 13Z' },
  { paint: 'skinWarm', d: 'M20 65V87M36 70V90M51 75V93', stroke: 17 },
  { paint: 'skinWarmShade', d: 'M12 58V90M28 58V94M44 64V96', stroke: 3 },
  { paint: 'skinWarmShade', d: 'M-10 122C-4 106 10 100 26 100', stroke: 23 },
  { paint: 'skinWarm', d: 'M-10 120C-4 104 10 98 26 98', stroke: 19 },
];

/** Une main qui montre un geste. Le bout de l'index est posé sur l'origine du parent. */
export function PointingHand({ width }: { width: number }) {
  const scale = width / BOX.width;
  return (
    <Svg
      width={width}
      height={BOX.height * scale}
      viewBox={`${BOX.left} ${BOX.top} ${BOX.width} ${BOX.height}`}
      style={{ marginLeft: BOX.left * scale, marginTop: BOX.top * scale }}
    >
      <G transform={TILT}>
        <Marks marks={hand} />
      </G>
    </Svg>
  );
}
