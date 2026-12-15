import { View } from 'react-native';
import { spacing } from '../../theme';
import { TextLink } from '../actions/TextLink';
import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/iconPaths';
import { AmaniText } from '../text/AmaniText';

export interface NoticeProps {
  message: string;
  icon?: IconName;
  /** Par exemple « Réessayer » après une coupure réseau. */
  action?: { label: string; onPress: () => void };
}

/** Information ou erreur dans la page. Pas de rouge : il est réservé à l'aide. */
export function Notice({ message, icon = 'alert', action }: NoticeProps) {
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm }}
    >
      <Icon name={icon} />
      <View style={{ flex: 1 }}>
        <AmaniText>{message}</AmaniText>
        {action ? <TextLink label={action.label} onPress={action.onPress} /> : null}
      </View>
    </View>
  );
}
