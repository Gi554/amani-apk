import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { AmaniText } from '../../components';
import { festiveColors, illustrationColors, spacing } from '../../theme';
import { cowries, formatCount } from './cowries';

const SHELL = 'M50 6C78 6 94 30 94 58C94 88 76 110 50 110C24 110 6 88 6 58C6 30 22 6 50 6Z';
const ink = {
  fill: 'none',
  stroke: illustrationColors.ink,
  strokeWidth: 3.4,
  strokeLinecap: 'round',
} as const;

/** Le petit cauri, avec sa fente dentelée. */
function SmallShell() {
  return (
    <>
      <Path
        d={SHELL}
        fill={festiveColors.shell}
        stroke={illustrationColors.violetDeep}
        strokeWidth={7}
      />
      <Path d="M50 16C30 40 30 76 50 100C70 76 70 40 50 16Z" fill={illustrationColors.violetDeep} />
      <Path
        d="M30 38H45M55 38H70M30 51H45M55 51H70M30 64H45M55 64H70M30 77H45M55 77H70"
        stroke={festiveColors.shell}
        strokeWidth={6}
      />
    </>
  );
}

/** Le grand cauri, vu de dos, avec le visage des personnages d'Amani. */
export function SmilingShell() {
  return (
    <>
      <Path d={SHELL} fill={festiveColors.shell} />
      <Path
        d="M78 22C88 34 94 46 94 58C94 88 76 110 50 110C38 110 28 105 20 97C60 104 84 74 78 22Z"
        fill={festiveColors.shellShade}
        opacity={0.55}
      />
      <Path
        d="M50 17C70 17 83 36 83 58C83 82 70 99 50 99C30 99 17 82 17 58C17 36 30 17 50 17Z"
        fill="none"
        stroke={illustrationColors.mango}
        strokeWidth={5}
      />
      <Path d="M26 44Q32 50 38 44M62 44Q68 50 74 44M41 62Q50 72 59 62" {...ink} />
      <Path
        d="M24.5 57a5.5 5 0 1 0 11 0a5.5 5 0 1 0 -11 0ZM64.5 57a5.5 5 0 1 0 11 0a5.5 5 0 1 0 -11 0Z"
        fill={illustrationColors.cheek}
      />
    </>
  );
}

/** Icône d'un cauri. Décorative : le nombre est toujours écrit à côté. */
export function CowrieIcon({ size = 22, smiling = false }: { size?: number; smiling?: boolean }) {
  return (
    <View importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size * 1.16} viewBox="0 0 100 116">
        {smiling ? <SmilingShell /> : <SmallShell />}
      </Svg>
    </View>
  );
}

/** Le grand cauri rayonne au milieu des petits. Décoratif. */
export function CowrieIllustration({ width }: { width: number }) {
  return (
    <View importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={width * 0.62} viewBox="0 0 320 198">
        <Path
          d="M160 6V24M84 34L97 48M236 34L223 48M48 92L66 97M272 92L254 97"
          stroke={illustrationColors.mango}
          strokeWidth={9}
          strokeLinecap="round"
        />
        <G transform="translate(96 40) scale(1.28)">
          <SmilingShell />
        </G>
        <G transform="translate(28 138) rotate(-18) scale(0.46)">
          <SmallShell />
        </G>
        <G transform="translate(238 122) rotate(16) scale(0.5)">
          <SmallShell />
        </G>
        <G transform="translate(70 152) rotate(8) scale(0.34)">
          <SmallShell />
        </G>
      </Svg>
    </View>
  );
}

/** Solde en haut d'un écran. */
export function CowrieBalance({ balance }: { balance: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`Vous avez ${cowries(balance)}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}
    >
      <CowrieIcon size={30} />
      <AmaniText variant="title">{formatCount(balance)}</AmaniText>
    </View>
  );
}
