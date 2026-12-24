import { Path } from 'react-native-svg';
import { festiveColors, illustrationColors } from '../../theme';

const paints = { ...illustrationColors, ...festiveColors } as const;

/** Un tracé d'un dessin de saison : un aplat, ou un trait si `stroke` donne son épaisseur. */
export interface Mark {
  paint: keyof typeof paints;
  d: string;
  stroke?: number;
  opacity?: number;
}

export function Marks({ marks }: { marks: readonly Mark[] }) {
  return marks.map(({ paint, d, stroke, opacity }, index) => (
    <Path
      key={index}
      d={d}
      fill={stroke ? 'none' : paints[paint]}
      stroke={stroke ? paints[paint] : 'none'}
      strokeWidth={stroke ?? 0}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
    />
  ));
}
