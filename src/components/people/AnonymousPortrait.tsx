import { View } from 'react-native';
import Svg from 'react-native-svg';
import { radii } from '../../theme';
import type { AvatarChoice } from './avatar';
import { useAvatar } from './avatarContext';
import { AvatarFigure } from './AvatarFigure';

export interface AnonymousPortraitProps {
  size?: number;
  /** Par défaut, le personnage choisi par la personne, donné par `AvatarProvider`. */
  avatar?: AvatarChoice;
}

/** Vous, sans photo ni visage reconnaissable : le personnage que vous avez choisi. Décoratif. */
export function AnonymousPortrait({ size = 92, avatar }: AnonymousPortraitProps) {
  const own = useAvatar();
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: radii.round, overflow: 'hidden' }}
    >
      <Svg width={size} height={size} viewBox="0 0 200 200" accessible={false}>
        <AvatarFigure avatar={avatar ?? own} />
      </Svg>
    </View>
  );
}
