import { useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useReducedMotion } from '../../animations/useReducedMotion';
import { durations, easings } from '../../theme';

const spring = Easing.bezier(...easings.spring);

export interface PressableScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  /** Style du conteneur animé, pour la place dans la mise en page (`flex`, marges). */
  containerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Se tasse légèrement sous le doigt. Base de tous les éléments ronds. */
export function PressableScale({
  style,
  containerStyle,
  children,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));
  const animate = (toValue: number) => {
    if (reduced !== false) return;
    Animated.timing(scale, {
      toValue,
      duration: durations.press,
      easing: spring,
      useNativeDriver: true,
    }).start();
  };
  return (
    <Animated.View style={[containerStyle, { transform: [{ scale }] }]}>
      <Pressable
        accessibilityRole="button"
        {...rest}
        onPressIn={(event) => {
          animate(0.96);
          onPressIn?.(event);
        }}
        onPressOut={(event) => {
          animate(1);
          onPressOut?.(event);
        }}
        style={style}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
