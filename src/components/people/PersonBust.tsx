import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { PersonFigure, personLook } from './PersonFigure';

export interface PersonBustProps {
  name: string;
  /** Adresse complète de la photo. `null` ou en erreur : un dessin la remplace. */
  uri: string | null;
  size?: number;
}

/** Grand portrait posé au bord d'une bande. Décoratif : le nom est toujours écrit à côté. */
export function PersonBust({ name, uri, size = 156 }: PersonBustProps) {
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const look = personLook(name);
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, minHeight: size, justifyContent: 'flex-end' }}
    >
      {uri && uri !== failedUri ? (
        <Image
          source={{ uri }}
          onError={() => setFailedUri(uri)}
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <Svg width={size} height={size} viewBox="0 0 200 200" accessible={false}>
          <Circle cx={100} cy={108} r={96} fill={look.halo} />
          <PersonFigure look={look} />
        </Svg>
      )}
    </View>
  );
}
