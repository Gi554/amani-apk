import Svg, { G, Path } from 'react-native-svg';
import { illustrationColors as c } from '../../theme';

/** Une main en tient une autre. Décoratif, à poser au bas d'une bande. */
export function HandsIllustration() {
  return (
    <Svg width="100%" height={190} viewBox="0 46 400 190" preserveAspectRatio="xMidYMax slice" accessible={false}>
      <Path fill={c.white} d="M-10 150L84 108L112 190L-10 262Z" />
      <Path fill={c.skinDeep} d="M84 112C120 96 150 84 182 84C206 84 226 92 244 104C256 112 250 130 236 128C222 126 208 120 196 122C214 136 232 148 244 160C254 170 244 184 230 178C236 190 222 200 210 192C212 204 196 210 186 200C164 204 138 200 112 190Z" />
      <Path fill={c.mango} d="M410 92L318 72L296 158L410 206Z" />
      <Path fill={c.skinCopper} d="M318 76C286 62 252 60 226 72C206 80 190 92 178 106C168 120 182 132 196 124C208 117 220 110 234 112C246 126 262 142 270 152C280 160 290 160 298 156Z" />
      <G fill="none" stroke={c.skinDeepShade} strokeWidth={5} strokeLinecap="round">
        <Path d="M230 178C220 170 210 164 200 160M210 192C202 184 194 178 186 174" />
      </G>
      <Path fill="none" stroke={c.skinCopperShade} strokeWidth={5} strokeLinecap="round" d="M234 112C242 110 250 112 256 116" />
    </Svg>
  );
}
