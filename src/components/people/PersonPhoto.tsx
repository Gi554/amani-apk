import { useState } from 'react';
import { Image, View } from 'react-native';
import Svg from 'react-native-svg';
import { radii, sizes } from '../../theme';
import { PersonFigure, personLook } from './PersonFigure';

export interface PersonPhotoProps {
  name: string;
  /** Adresse complète de la photo. `null` ou en erreur : un dessin la remplace. */
  uri: string | null;
  size?: number;
}

/** Photo ronde d'un spécialiste. Décorative : le nom est toujours écrit à côté. */
export function PersonPhoto({ name, uri, size = sizes.avatar }: PersonPhotoProps) {
  const look = personLook(name);
  const [failedUri, setFailedUri] = useState<string | null>(null);
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: radii.round,
        overflow: 'hidden',
        backgroundColor: look.halo,
      }}
    >
      {uri && uri !== failedUri ? (
        <Image
          source={{ uri }}
          onError={() => setFailedUri(uri)}
          style={{ width: size, height: size }}
        />
      ) : (
        <Svg width={size} height={size} viewBox="22 0 156 156" accessible={false}>
          <PersonFigure look={look} />
        </Svg>
      )}
    </View>
  );
}
