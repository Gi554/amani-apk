import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import { useReducedMotion } from '../../animations/useReducedMotion';
import { durations, easings, radii, spacing, useTheme } from '../../theme';
import { AmaniText } from '../text/AmaniText';

const soft = Easing.bezier(...easings.soft);

export interface ToastProps {
  /** `null` quand il n'y a rien à afficher. */
  message: string | null;
  /** Appelé après `duration`. L'appelant remet alors `message` à `null`. */
  onHide: () => void;
  /** En millisecondes. */
  duration?: number;
  /** Distance au bas de l'écran, pour passer au-dessus de la barre d'onglets. */
  bottomOffset?: number;
}

/** Confirmation brève. Ne jamais y placer une information indispensable ou une action. */
export function Toast({ message, onHide, duration = 4000, bottomOffset = spacing.xl }: ToastProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [shown] = useState(() => new Animated.Value(0));
  const hide = useRef(onHide);
  useEffect(() => {
    hide.current = onHide;
  }, [onHide]);

  useEffect(() => {
    if (!message) return;
    AccessibilityInfo.announceForAccessibility(message);
    const timer = setTimeout(() => hide.current(), duration);
    return () => clearTimeout(timer);
  }, [duration, message]);

  useEffect(() => {
    if (!message || reduced !== false) {
      shown.setValue(message ? 1 : 0);
      return;
    }
    const animation = Animated.timing(shown, {
      toValue: 1,
      duration: durations.toggle,
      easing: soft,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [message, reduced, shown]);

  if (!message) return null;
  return (
    <Animated.View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={{
        position: 'absolute',
        left: spacing.gutter,
        right: spacing.gutter,
        bottom: bottomOffset,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderRadius: radii.chip,
        backgroundColor: colors.action,
        opacity: shown,
        transform: [
          { translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
        ],
      }}
    >
      <AmaniText variant="bodyStrong" color="onAction" align="center">
        {message}
      </AmaniText>
    </Animated.View>
  );
}
