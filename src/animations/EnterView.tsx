import { useContext, useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';
import { durations, easings, enterOffset } from '../theme/motion';
import { EnterContext } from './enterContext';
import { useReducedMotion } from './useReducedMotion';

const soft = Easing.bezier(...easings.soft);
const MAX_RANK = 4;

export interface EnterViewProps {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * Contenu d'une bande, qui glisse à l'ouverture de l'écran. Dans le doute, il s'affiche tout de
 * suite : le mouvement ne commence que si l'on sait déjà que les animations sont acceptées.
 */
export function EnterView({ style, children }: EnterViewProps) {
  const sequence = useContext(EnterContext);
  const reduced = useReducedMotion();
  const [rank] = useState(() => (reduced === false && sequence ? sequence.next() : null));
  const [progress] = useState(() => new Animated.Value(rank === null ? 1 : 0));

  useEffect(() => {
    if (rank === null) return;
    const animation = Animated.timing(progress, {
      toValue: 1,
      delay: Math.min(rank, MAX_RANK) * durations.stagger,
      duration: durations.enter,
      easing: soft,
      useNativeDriver: true,
    });
    animation.start();
    return () => {
      animation.stop();
      progress.setValue(1);
    };
  }, [progress, rank]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [enterOffset, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
