import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { useReducedMotion } from '../../animations/useReducedMotion';
import { borders, durations, easings, radii, sizes, spacing, useTheme } from '../../theme';
import { AmaniText } from '../text/AmaniText';

export interface SwitchRowProps {
  label: string;
  /** Dit ce que produit l'état actuel, par exemple « Aucun rappel ». */
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

const TRAVEL = 24;
const spring = Easing.bezier(...easings.spring);

/** Toute la ligne est touchable. */
export function SwitchRow({
  label,
  description,
  value,
  onChange,
  disabled = false,
}: SwitchRowProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [position] = useState(() => new Animated.Value(value ? TRAVEL : 0));

  useEffect(() => {
    const toValue = value ? TRAVEL : 0;
    if (reduced !== false) {
      position.setValue(toValue);
      return;
    }
    const animation = Animated.timing(position, {
      toValue,
      duration: durations.toggle,
      easing: spring,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [position, reduced, value]);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: sizes.row,
        paddingVertical: spacing.sm,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <View style={{ flex: 1 }}>
        <AmaniText variant="bodyStrong">{label}</AmaniText>
        {description ? (
          <AmaniText variant="caption" color="inkMuted">
            {description}
          </AmaniText>
        ) : null}
      </View>
      <View
        style={{
          width: 58,
          height: 34,
          borderRadius: radii.round,
          borderWidth: borders.control,
          borderColor: value ? colors.action : colors.ink,
          backgroundColor: value ? colors.action : 'transparent',
          justifyContent: 'center',
          paddingHorizontal: 4,
        }}
      >
        <Animated.View
          style={{
            width: 22,
            height: 22,
            borderRadius: radii.round,
            backgroundColor: value ? colors.onAction : colors.ink,
            transform: [{ translateX: position }],
          }}
        />
      </View>
    </Pressable>
  );
}
