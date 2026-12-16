import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { Circle, Path } from 'react-native-svg';
import { useReducedMotion } from '../../../animations/useReducedMotion';
import { easings, illustrationColors } from '../../../theme';
import { Face, Layer, Stage } from './Stage';

const box = [220, 220] as const;
const CENTER = { x: 110, y: 112 };
const HALF_DAY = 720;
const soft = Easing.bezier(...easings.soft);

const ticks = Array.from({ length: 12 }, (_, index) => {
  const angle = (index * Math.PI) / 6;
  const point = (radius: number) =>
    `${(CENTER.x + Math.sin(angle) * radius).toFixed(1)} ${(CENTER.y - Math.cos(angle) * radius).toFixed(1)}`;
  return `M${point(index % 3 ? 70 : 66)}L${point(73)}`;
}).join('');

export interface ClockIllustrationProps {
  width?: number;
  /** Heure montrée. `null` : le réveil attend, sans aiguilles. */
  time: Date | null;
}

/** Un réveil qui se règle sur l'heure choisie. Décoratif : l'heure est toujours écrite à côté. */
export function ClockIllustration({ width = 200, time }: ClockIllustrationProps) {
  const reduced = useReducedMotion();
  const minutes = time ? (time.getHours() % 12) * 60 + time.getMinutes() : null;
  const [position] = useState(() => new Animated.Value(minutes ?? 0));
  useEffect(() => {
    if (minutes === null) return;
    if (reduced !== false) {
      position.setValue(minutes);
      return;
    }
    const animation = Animated.timing(position, {
      toValue: minutes,
      duration: 900,
      easing: soft,
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [minutes, position, reduced]);
  const hand = (turns: number) => ({
    transformOrigin: `${(CENTER.x / box[0]) * 100}% ${(CENTER.y / box[1]) * 100}%`,
    transform: [
      {
        rotate: position.interpolate({
          inputRange: [0, HALF_DAY],
          outputRange: ['0deg', `${360 * turns}deg`],
        }),
      },
    ],
  });
  return (
    <Stage width={width} box={box}>
      <Layer box={box}>
        <Path
          d="M62 178L46 204M158 178L174 204"
          stroke={illustrationColors.violetDeep}
          strokeWidth={14}
          strokeLinecap="round"
        />
        <Path
          d="M30 66A34 34 0 0 1 78 26ZM190 66A34 34 0 0 0 142 26Z"
          fill={illustrationColors.lilac}
        />
        <Circle cx={CENTER.x} cy={CENTER.y} r={92} fill={illustrationColors.violet} />
        <Circle cx={CENTER.x} cy={CENTER.y} r={79} fill={illustrationColors.white} />
        <Path d={ticks} stroke={illustrationColors.orchid} strokeWidth={5} strokeLinecap="round" />
      </Layer>
      {minutes === null ? null : (
        <>
          <Layer box={box} style={hand(12)}>
            <Path
              d={`M${CENTER.x} ${CENTER.y}V${CENTER.y - 67}`}
              stroke={illustrationColors.lilac}
              strokeWidth={8}
              strokeLinecap="round"
            />
          </Layer>
          <Layer box={box} style={hand(1)}>
            <Path
              d={`M${CENTER.x} ${CENTER.y}V${CENTER.y - 56}`}
              stroke={illustrationColors.violetDeep}
              strokeWidth={13}
              strokeLinecap="round"
            />
          </Layer>
        </>
      )}
      <Layer box={box}>
        <Circle cx={CENTER.x} cy={CENTER.y} r={40} fill={illustrationColors.mango} />
        <Face x={CENTER.x} y={CENTER.y - 5} cheeks={false} />
      </Layer>
    </Stage>
  );
}
