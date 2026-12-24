import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { illustrationColors } from '../../theme';

/** Le billet d'une séance : deux chaises face à face, et un cœur entre elles. Décoratif. */
export function SessionTicket({ width }: { width: number }) {
  return (
    <View importantForAccessibility="no-hide-descendants" style={{ alignSelf: 'center' }}>
      <Svg width={width} height={width * 0.56} viewBox="0 0 320 180">
        <Path
          d="M22 14H298A14 14 0 0 1 312 28V70A20 20 0 0 0 312 110V152A14 14 0 0 1 298 166H22A14 14 0 0 1 8 152V110A20 20 0 0 0 8 70V28A14 14 0 0 1 22 14Z"
          fill={illustrationColors.white}
        />
        <G fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={10}>
          <Path d="M62 52V104H104M66 104V134M102 104V134" stroke={illustrationColors.violet} />
          <Path d="M258 52V104H216M254 104V134M218 104V134" stroke={illustrationColors.mango} />
          <Path
            d="M136 60Q148 76 136 92M184 60Q172 76 184 92"
            stroke={illustrationColors.violetDeep}
            strokeWidth={7}
          />
        </G>
        <Path
          d="M160 66C154 58 144 66 160 82C176 66 166 58 160 66Z"
          fill={illustrationColors.cheek}
        />
      </Svg>
    </View>
  );
}
