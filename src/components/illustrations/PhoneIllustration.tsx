import Svg, { G, Path, Rect } from 'react-native-svg';
import { illustrationColors as c, useTheme } from '../../theme';

/** Un téléphone qui vibre, avec les ondes du logo. Décoratif. */
export function PhoneIllustration({ width = 260 }: { width?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={width} height={(width * 200) / 240} viewBox="0 0 240 200" accessible={false}>
      <Rect x={74} y={20} width={96} height={164} rx={20} fill={colors.ink} />
      <Rect x={84} y={32} width={76} height={136} rx={9} fill={c.mango} />
      <Path
        d="M106 100L118 114L142 84"
        fill="none"
        stroke={c.ink}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <G fill="none" strokeLinecap="round" strokeWidth={10}>
        <Path stroke={colors.accent} d="M54 78C46 94 46 110 54 126" />
        <Path stroke={c.orchid} d="M32 88C28 98 28 106 32 116" />
        <Path stroke={colors.accent} d="M190 78C198 94 198 110 190 126" />
        <Path stroke={c.orchid} d="M212 88C216 98 216 106 212 116" />
      </G>
    </Svg>
  );
}
