import { Pressable } from 'react-native';
import { sizes, spacing } from '../../theme';
import { AmaniText } from '../text/AmaniText';

export interface TextLinkProps {
  label: string;
  onPress: () => void;
  align?: 'left' | 'center';
  disabled?: boolean;
}

/** Action secondaire soulignée. */
export function TextLink({ label, onPress, align = 'left', disabled = false }: TextLinkProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: sizes.touch,
        paddingVertical: spacing.xs,
        alignSelf: align === 'center' ? 'center' : 'flex-start',
        justifyContent: 'center',
        opacity: disabled ? 0.45 : pressed ? 0.6 : 1,
      })}
    >
      <AmaniText variant="bodyStrong" align={align} style={{ textDecorationLine: 'underline' }}>
        {label}
      </AmaniText>
    </Pressable>
  );
}
