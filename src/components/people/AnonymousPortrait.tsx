import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { illustrationColors, radii } from '../../theme';
import { Face } from '../illustrations/friends/Stage';

/**
 * Vous, vu par les autres : un personnage sans visage reconnaissable, comme sous un pseudonyme.
 * Décoratif.
 */
export function AnonymousPortrait({ size = 92 }: { size?: number }) {
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: radii.round, overflow: 'hidden' }}
    >
      <Svg width={size} height={size} viewBox="0 0 200 200" accessible={false}>
        <Path d="M0 0H200V200H0Z" fill={illustrationColors.lilac} />
        <Path d="M20 204C24 166 56 154 100 154S176 166 180 204Z" fill={illustrationColors.violet} />
        <Circle cx={100} cy={98} r={58} fill={illustrationColors.mango} />
        <Face x={100} y={94} />
      </Svg>
    </View>
  );
}
