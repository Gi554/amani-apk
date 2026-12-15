import { Ellipse, G, Path } from 'react-native-svg';
import type { LogoColors } from './logoColors';
import { LOGO_STROKE_WIDTH, logoBrush, logoDot, logoDrop, logoStrokes, logoWaves } from './logoPaths';

interface PartProps {
  colors: LogoColors;
}

export function LogoWavesLeft({ colors }: PartProps) {
  const { leftInner, leftOuter } = logoWaves;
  return (
    <G fill="none" strokeLinecap="round">
      <Path d={leftInner.d} stroke={colors.waves.leftInner} strokeWidth={leftInner.width} />
      <Path d={leftOuter.d} stroke={colors.waves.leftOuter} strokeWidth={leftOuter.width} />
    </G>
  );
}

export function LogoWavesRight({ colors }: PartProps) {
  const { rightInner, rightOuter } = logoWaves;
  return (
    <G fill="none" strokeLinecap="round">
      <Path d={rightInner.d} stroke={colors.waves.right} strokeWidth={rightInner.width} />
      <Path d={rightOuter.d} stroke={colors.waves.right} strokeWidth={rightOuter.width} />
    </G>
  );
}

/** Touche rose, glissée sous le trait principal. */
export function LogoBrush({ colors }: PartProps) {
  return <Path d={logoBrush} fill={colors.brush} />;
}

export function LogoStrokes({ colors }: PartProps) {
  return (
    <G
      fill="none"
      stroke={colors.stroke}
      strokeWidth={LOGO_STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {logoStrokes.map(({ d }) => (
        <Path key={d} d={d} />
      ))}
    </G>
  );
}

export function LogoDetails({ colors }: PartProps) {
  return (
    <>
      <Path d={logoDrop} fill={colors.drop} />
      <Ellipse {...logoDot} fill={colors.dot} />
    </>
  );
}
