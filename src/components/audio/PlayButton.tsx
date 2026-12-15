import { ActivityIndicator, Pressable, type AccessibilityActionInfo } from 'react-native';
import { radii, sizes, useTheme } from '../../theme';
import { Icon } from '../icons/Icon';
import type { AudioPlayback } from './AudioTrack';

export interface PlayButtonProps {
  status: AudioPlayback['status'];
  onPress: () => void;
  /** Ce qui est écouté, par exemple « le message vocal ». */
  subject: string;
  size?: number;
  disabled?: boolean;
  onLongPress?: () => void;
  /** Actions propres à l'élément écouté, par exemple signaler un message. */
  accessibilityActions?: readonly AccessibilityActionInfo[];
  onAccessibilityAction?: (name: string) => void;
}

export function PlayButton({
  status,
  onPress,
  subject,
  size = sizes.touch,
  disabled = false,
  onLongPress,
  accessibilityActions,
  onAccessibilityAction,
}: PlayButtonProps) {
  const { colors } = useTheme();
  const loading = status === 'loading';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${status === 'playing' ? 'Mettre en pause' : 'Écouter'} ${subject}`}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      accessibilityActions={accessibilityActions}
      onAccessibilityAction={({ nativeEvent }) => onAccessibilityAction?.(nativeEvent.actionName)}
      disabled={disabled}
      onPress={() => {
        if (!loading) onPress();
      }}
      onLongPress={onLongPress}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: radii.round,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.action,
        opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
      })}
    >
      {loading ? (
        <ActivityIndicator color={colors.onAction} />
      ) : (
        <Icon
          name={status === 'playing' ? 'pause' : 'play'}
          size={size * 0.5}
          color={colors.onAction}
        />
      )}
    </Pressable>
  );
}
