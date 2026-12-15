import type { ReactNode } from 'react';
import { View } from 'react-native';
import { sizes, spacing } from '../../theme';
import { IconButton } from '../actions/IconButton';
import { AmaniText } from '../text/AmaniText';

export interface TopBarProps {
  /** Sans cette fonction, aucun bouton retour n'est affiché. */
  onBack?: () => void;
  /** Contenu à gauche quand il n'y a pas de retour, par exemple le logo. */
  left?: ReactNode;
  /** Texte court à droite, par exemple « 1 sur 3 ». */
  caption?: string;
  /** Action à droite. Remplace `caption`. */
  right?: ReactNode;
}

export function TopBar({ onBack, left, caption, right }: TopBarProps) {
  return (
    <View
      style={{
        minHeight: sizes.touch,
        marginBottom: spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {onBack ? (
        <View style={{ marginLeft: -spacing.sm }}>
          <IconButton icon="back" label="Retour" onPress={onBack} />
        </View>
      ) : (
        (left ?? <View />)
      )}
      {right ?? (caption ? <AmaniText>{caption}</AmaniText> : null)}
    </View>
  );
}
