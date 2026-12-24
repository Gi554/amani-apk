import { View } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { speakerFace } from './facesPaths';
import { Marks } from './Marks';

/** Une personne sourit et parle vers la droite. Sa voix est dessinée par l'écran. Décoratif. */
export function SpeakerFace({ width }: { width: number }) {
  return (
    <View importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={width / 2} viewBox="0 0 412 206">
        <G transform="translate(6 -26) scale(0.72)">
          <Marks marks={speakerFace} />
        </G>
      </Svg>
    </View>
  );
}
