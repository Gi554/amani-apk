import { View } from 'react-native';
import { AmaniText, Icon, type IconName } from '../../components';
import { borders, radii, spacing, useTheme } from '../../theme';
import { alertBadges } from './alertCopy';
import type { AlertState } from './types';

const icons: Record<AlertState, IconName> = {
  sending: 'send',
  waiting: 'check',
  acknowledged: 'heart',
  unavailable: 'close',
  unconfirmed: 'alert',
};

/** Pleine : Amani a répondu. En contour : rien n'est confirmé. Le texte dit la même chose. */
export function AlertBadge({ state }: { state: AlertState }) {
  const { colors } = useTheme();
  const confirmed = state === 'waiting' || state === 'acknowledged';
  const color = confirmed ? 'onAction' : 'ink';
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        maxWidth: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginBottom: spacing.sm,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        borderRadius: radii.round,
        borderWidth: borders.control,
        borderColor: confirmed ? colors.action : colors.ink,
        backgroundColor: confirmed ? colors.action : 'transparent',
      }}
    >
      <Icon name={icons[state]} color={colors[color]} />
      <AmaniText variant="label" color={color} style={{ flexShrink: 1 }}>
        {alertBadges[state]}
      </AmaniText>
    </View>
  );
}
