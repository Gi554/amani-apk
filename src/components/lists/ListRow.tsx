import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { sizes, spacing } from '../../theme';
import { Icon } from '../icons/Icon';
import { AmaniText } from '../text/AmaniText';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** En général un `Thumb`. */
  leading?: ReactNode;
  /** Information courte à droite. Remplace le chevron. */
  badge?: string;
  onPress: () => void;
}

export function ListRow({ title, subtitle, leading, badge, onPress }: ListRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, subtitle, badge].filter(Boolean).join(', ')}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: sizes.row,
        paddingVertical: spacing.sm,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {leading}
      <View style={{ flex: 1 }}>
        <AmaniText variant="bodyStrong">{title}</AmaniText>
        {subtitle ? (
          <AmaniText variant="caption" color="inkMuted">
            {subtitle}
          </AmaniText>
        ) : null}
      </View>
      {badge ? <AmaniText variant="captionStrong">{badge}</AmaniText> : <Icon name="chevron" />}
    </Pressable>
  );
}
