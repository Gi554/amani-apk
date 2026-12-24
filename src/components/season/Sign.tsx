import { G, Path } from 'react-native-svg';
import { festiveColors } from '../../theme';
import { Bulbs } from './Bulbs';
import { sign, type Digit } from './lights';

const BULB_RADIUS = 4.9;
export const SIGN_WIDTH = 472;

/** Pontons et chiffres éteints. */
export function SignFrame() {
  return (
    <G strokeLinecap="round" strokeLinejoin="round" fill="none">
      <Path
        d="M40 168V214M186 168V214M310 168V214M436 168V214"
        stroke={festiveColors.shadow}
        strokeWidth={5}
      />
      <Path d="M-14 214H486" stroke={festiveColors.shadow} strokeWidth={8} />
      {sign.map(({ d }, index) => (
        <G key={index}>
          <Path d={d} stroke={festiveColors.shadow} strokeWidth={31} />
          <Path d={d} stroke={festiveColors.amber} strokeWidth={26} />
          <Path d={d} stroke={festiveColors.tube} strokeWidth={21} />
        </G>
      ))}
    </G>
  );
}

export function DigitLights({ digit }: { digit: Digit }) {
  return <Bulbs points={digit.bulbs} radius={BULB_RADIUS} />;
}
