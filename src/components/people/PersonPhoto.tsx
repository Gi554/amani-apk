import { useState } from 'react';
import { Image, View } from 'react-native';
import { radii, sizes, useTheme } from '../../theme';
import { useBandColor } from '../layout/bandContext';
import { AmaniText } from '../text/AmaniText';

export interface PersonPhotoProps {
  name: string;
  /** Adresse complète de la photo. `null` ou en erreur : les initiales s'affichent. */
  uri: string | null;
  size?: number;
}

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0]?.toLocaleUpperCase('fr') ?? '')
    .join('');

/** Photo ronde d'un spécialiste. Décorative : le nom est toujours écrit à côté. */
export function PersonPhoto({ name, uri, size = sizes.avatar }: PersonPhotoProps) {
  const { colors } = useTheme();
  const band = useBandColor();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: radii.round,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: band === 'paper' ? colors.lavender : colors.paper,
      }}
    >
      {uri && uri !== failedUri ? (
        <Image
          source={{ uri }}
          onError={() => setFailedUri(uri)}
          style={{ width: size, height: size }}
        />
      ) : (
        <AmaniText
          variant="heading"
          accessibilityRole="none"
          allowFontScaling={false}
          style={{ fontSize: size * 0.36, lineHeight: size * 0.44 }}
        >
          {initials(name)}
        </AmaniText>
      )}
    </View>
  );
}
