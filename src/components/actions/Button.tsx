import { ActivityIndicator, type StyleProp, type ViewStyle } from 'react-native';
import { borders, radii, sizes, spacing, useTheme } from '../../theme';
import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/iconPaths';
import { useOnBackdrop } from '../backdrop/backdropContext';
import { AmaniText } from '../text/AmaniText';
import { PressableScale } from './PressableScale';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  /** `help` est rouge et réservé à l'aide urgente. */
  variant?: 'primary' | 'outline' | 'help';
  icon?: IconName;
  disabled?: boolean;
  /** Bloque l'appui et l'annonce au lecteur d'écran. Le libellé reste affiché. */
  loading?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  accessibilityHint,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const onBackdrop = useOnBackdrop();
  const look = {
    primary: { background: colors.action, text: 'onAction' },
    outline: { background: onBackdrop ? colors.paper : 'transparent', text: 'ink' },
    help: { background: colors.help, text: 'onHelp' },
  } as const;
  const { background, text } = look[variant];
  const blocked = disabled || loading;
  return (
    <PressableScale
      onPress={onPress}
      disabled={blocked}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: blocked, busy: loading }}
      containerStyle={style}
      style={{
        minHeight: sizes.button,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        borderRadius: radii.button,
        borderWidth: variant === 'outline' ? borders.control : 0,
        borderColor: colors.ink,
        backgroundColor: background,
        opacity: disabled ? 0.45 : 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xs,
      }}
    >
      {loading ? (
        <ActivityIndicator color={colors[text]} />
      ) : icon ? (
        <Icon name={icon} color={colors[text]} />
      ) : null}
      <AmaniText variant="button" color={text} align="center" style={{ flexShrink: 1 }}>
        {label}
      </AmaniText>
    </PressableScale>
  );
}
