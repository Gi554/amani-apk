import { Pressable, useWindowDimensions, View } from 'react-native';
import { AmaniText, Icon, Thumb, type IconName } from '../../components';
import { spacing } from '../../theme';
import { CowrieIcon } from './Cowrie';

export interface CowrieRowProps {
  icon: IconName;
  title: string;
  detail: string;
  /** Déjà mis en forme : « +10 » ou « 120 ». `null` affiche une coche. */
  amount: string | null;
  /** Phrase entière pour le lecteur d'écran. */
  label: string;
  disabled?: boolean;
  onPress: () => void;
}

/** Une ligne et son nombre de cauris, à droite ou dessous quand la place manque. */
export function CowrieRow({ icon, title, detail, amount, label, disabled, onPress }: CowrieRowProps) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width / fontScale < 260;
  const value =
    amount === null ? (
      <Icon name="check" />
    ) : (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs }}>
        <AmaniText variant="bodyStrong">{amount}</AmaniText>
        <CowrieIcon />
      </View>
    );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        minHeight: 76,
        paddingVertical: spacing.xs,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Thumb>
        <Icon name={icon} />
      </Thumb>
      <View style={{ flex: 1 }}>
        <AmaniText variant="bodyStrong">{title}</AmaniText>
        <AmaniText variant="caption" color="inkMuted">
          {detail}
        </AmaniText>
        {stacked ? value : null}
      </View>
      {stacked ? null : value}
    </Pressable>
  );
}
