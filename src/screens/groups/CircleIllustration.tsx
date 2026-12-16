import Svg, { Circle, G, Path } from 'react-native-svg';
import { logoColors } from '../../components/brand/logoColors';
import { LogoBrush, LogoDetails, LogoStrokes } from '../../components/brand/LogoParts';
import { illustrationColors as c, useTheme } from '../../theme';

/** Six personnes assises en cercle, vues du ciel, et une place libre. Aucun visage. Décoratif. */
export function CircleIllustration({ width = 290 }: { width?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={width} height={width} viewBox="8 8 384 384" accessible={false}>
      {/* La natte : une frange mangue, un fond calme où les personnes ressortent. */}
      <Circle cx={200} cy={200} r={190} fill={c.mango} />
      <Circle cx={200} cy={200} r={176} fill="none" stroke={c.violet} strokeWidth={12} strokeDasharray="14 13.65" />
      <Circle cx={200} cy={200} r={164} fill={colors.paper} />
      <Circle cx={200} cy={200} r={92} fill="none" stroke={colors.accent} strokeWidth={9} strokeLinecap="round" strokeDasharray="46 22" />
      <G transform="translate(200.0 72.0) rotate(0.0)">
        <G>
          <Path d="M-42 10C-42 -22 42 -22 42 10C42 24 26 30 20 26C10 34 -10 34 -20 26C-26 30 -42 24 -42 10Z" fill={c.violet} />
          <Path d="M-30 20C-28 40 -12 46 0 44M30 20C28 40 12 46 0 44" stroke={c.skinWarm} strokeWidth={11} fill="none" strokeLinecap="round" />
          <Circle r={22} cy={2} fill={c.hair} />
          <Circle r={13} cy={0} fill={c.hairLight} />
        </G>
      </G>
      <G transform="translate(300.1 120.2) rotate(51.4)">
        <G>
          <Path d="M-42 10C-42 -22 42 -22 42 10C42 24 26 30 20 26C10 34 -10 34 -20 26C-26 30 -42 24 -42 10Z" fill={c.mango} />
          <Path d="M-30 20C-28 40 -12 46 0 44M30 20C28 40 12 46 0 44" stroke={c.skinDeep} strokeWidth={11} fill="none" strokeLinecap="round" />
          <Circle r={22} cy={2} fill={c.hair} />
          <Path d="M-14 -8V12M0 -14V18M14 -8V12" stroke={c.braid} strokeWidth={3} strokeLinecap="round" />
        </G>
      </G>
      <G transform="translate(324.8 228.5) rotate(102.9)">
        <G>
          <Path d="M-42 10C-42 -22 42 -22 42 10C42 24 26 30 20 26C10 34 -10 34 -20 26C-26 30 -42 24 -42 10Z" fill={c.violetDeep} />
          <Path d="M-30 20C-28 40 -12 46 0 44M30 20C28 40 12 46 0 44" stroke={c.skinCopper} strokeWidth={11} fill="none" strokeLinecap="round" />
          <Circle r={22} cy={2} fill={c.violetDeep} />
          <Path d="M-16 -2C-6 -12 8 -12 17 -2M-14 9C-4 0 6 0 14 9" stroke={c.white} opacity={0.75} strokeWidth={4} fill="none" strokeLinecap="round" />
        </G>
      </G>
      <G transform="translate(255.5 315.3) rotate(154.3)">
        <G>
          <Path d="M-42 10C-42 -22 42 -22 42 10C42 24 26 30 20 26C10 34 -10 34 -20 26C-26 30 -42 24 -42 10Z" fill={c.lilac} />
          <Path d="M-30 20C-28 40 -12 46 0 44M30 20C28 40 12 46 0 44" stroke={c.skinBrown} strokeWidth={11} fill="none" strokeLinecap="round" />
          <Circle r={22} cy={2} fill={c.hair} />
          <Circle r={13} cy={0} fill={c.hairLight} />
        </G>
      </G>
      <G transform="translate(144.5 315.3) rotate(205.7)">
        <G>
          <Path d="M-42 10C-42 -22 42 -22 42 10C42 24 26 30 20 26C10 34 -10 34 -20 26C-26 30 -42 24 -42 10Z" fill={c.violetDeep} />
          <Path d="M-30 20C-28 40 -12 46 0 44M30 20C28 40 12 46 0 44" stroke={c.skinWarm} strokeWidth={11} fill="none" strokeLinecap="round" />
          <Circle r={22} cy={2} fill={c.orchid} />
          <Path d="M-14 -8V12M0 -14V18M14 -8V12" stroke={c.braid} strokeWidth={3} strokeLinecap="round" />
        </G>
      </G>
      <G transform="translate(75.2 228.5) rotate(257.1)">
        <G>
          <Path d="M-42 10C-42 -22 42 -22 42 10C42 24 26 30 20 26C10 34 -10 34 -20 26C-26 30 -42 24 -42 10Z" fill={c.orchid} />
          <Path d="M-30 20C-28 40 -12 46 0 44M30 20C28 40 12 46 0 44" stroke={c.skinDeep} strokeWidth={11} fill="none" strokeLinecap="round" />
          <Circle r={22} cy={2} fill={c.hair} />
          <Path d="M-16 -2C-6 -12 8 -12 17 -2M-14 9C-4 0 6 0 14 9" stroke={c.white} opacity={0.75} strokeWidth={4} fill="none" strokeLinecap="round" />
        </G>
      </G>
      <G transform="translate(99.9 120.2) rotate(308.6)">
        <Circle r={27} fill="none" stroke={colors.ink} strokeWidth={5} strokeDasharray="1 12" strokeLinecap="round" />
      </G>
      <G transform="translate(144 165) scale(0.08)">
        <LogoBrush colors={logoColors.original} />
        <LogoStrokes colors={logoColors.original} />
        <LogoDetails colors={logoColors.original} />
      </G>
    </Svg>
  );
}
