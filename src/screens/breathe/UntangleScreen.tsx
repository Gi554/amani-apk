import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useReducedMotion } from '../../animations';
import { AmaniText, Band, Screen, TextLink, TopBar } from '../../components';
import { spacing, useTopTheme } from '../../theme';
import { countCrossings, heartPath, heartTargets, tangle, toPath, type Point } from './untangle';

export interface UntangleScreenProps {
  onDone: () => void;
}

const POINT_RADIUS = 17;
const REACH = 44;
const MARGIN = 22;
const UNTIE_DURATION = 800;
type Stage = 'tangled' | 'untying' | 'heart';

/** On tire les points. Quand plus rien ne se croise, le fil devient un cœur. */
export function UntangleScreen({ onDone }: UntangleScreenProps) {
  const { colors } = useTopTheme();
  const reduced = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [points, setPoints] = useState<Point[]>([]);
  const [stage, setStage] = useState<Stage>('tangled');
  const { width, height } = size;

  const restart = (nextWidth = width, nextHeight = height) => {
    setStage('tangled');
    setPoints(tangle(nextWidth, nextHeight));
  };

  const live = useRef({ points, stage, size });
  live.current = { points, stage, size };
  const held = useRef({ index: -1, x: 0, y: 0 });

  const responder = useMemo(() => {
    const release = () => {
      if (held.current.index < 0) return;
      held.current.index = -1;
      if (countCrossings(live.current.points) === 0) setStage('untying');
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => live.current.stage === 'tangled',
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: ({ nativeEvent: { locationX: x, locationY: y } }) => {
        let nearest = REACH;
        held.current = { index: -1, x, y };
        live.current.points.forEach((point, index) => {
          const distance = Math.hypot(point.x - x, point.y - y);
          if (distance < nearest) {
            nearest = distance;
            held.current.index = index;
          }
        });
      },
      onPanResponderMove: (_, { dx, dy }) => {
        const { index, x, y } = held.current;
        if (index < 0) return;
        const { size: area } = live.current;
        const next = {
          x: Math.min(area.width - MARGIN, Math.max(MARGIN, x + dx)),
          y: Math.min(area.height - MARGIN, Math.max(MARGIN, y + dy)),
        };
        setPoints((current) => current.map((point, i) => (i === index ? next : point)));
      },
      onPanResponderRelease: release,
      onPanResponderTerminate: release,
    });
  }, []);

  useEffect(() => {
    if (stage !== 'untying') return;
    if (reduced !== false) {
      setStage('heart');
      return;
    }
    const start = live.current.points;
    const { size: area } = live.current;
    const targets = heartTargets(start, area.width, area.height);
    const began = Date.now();
    let frame = requestAnimationFrame(function move() {
      const progress = Math.min(1, (Date.now() - began) / UNTIE_DURATION);
      const eased = 1 - (1 - progress) ** 3;
      setPoints(
        start.map((point, index) => {
          const target = targets[index] ?? point;
          return {
            x: point.x + (target.x - point.x) * eased,
            y: point.y + (target.y - point.y) * eased,
          };
        }),
      );
      if (progress < 1) frame = requestAnimationFrame(move);
      else setStage('heart');
    });
    return () => cancelAnimationFrame(frame);
  }, [reduced, stage]);

  const done = stage !== 'tangled';
  return (
    <Screen scroll={false} backdrop="copains" backdropColor="mango">
      <Band color="mango" top bottom style={{ flex: 1 }}>
        <TopBar
          onBack={onDone}
          right={<TextLink label="Autre nœud" onPress={() => restart()} />}
        />
        <AmaniText variant="heading" accessibilityLiveRegion="polite">
          {done ? 'C’est dénoué.' : 'Tirez sur les points pour défaire les croisements.'}
        </AmaniText>
        <View
          {...responder.panHandlers}
          accessible
          accessibilityLabel="Fil emmêlé. Exercice visuel, à faire au doigt."
          onLayout={({ nativeEvent: { layout } }) => {
            if (Math.abs(layout.width - width) < 1 && Math.abs(layout.height - height) < 1) return;
            setSize({ width: layout.width, height: layout.height });
            restart(layout.width, layout.height);
          }}
          style={{ flex: 1, marginVertical: spacing.sm }}
        >
          <View pointerEvents="none" style={{ flex: 1 }}>
            {points.length > 0 ? (
              <Svg width={width} height={height}>
                <Path
                  d={stage === 'heart' ? heartPath(width, height) : toPath(points)}
                  fill="none"
                  stroke={colors.accent}
                  strokeWidth={stage === 'heart' ? 20 : 13}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {done
                  ? null
                  : points.map(({ x, y }, index) => (
                      <Circle
                        key={index}
                        cx={x}
                        cy={y}
                        r={POINT_RADIUS}
                        fill={colors.paper}
                        stroke={colors.ink}
                        strokeWidth={6}
                      />
                    ))}
              </Svg>
            ) : null}
          </View>
        </View>
        <TextLink
          align="center"
          label={done ? 'J’ai fini' : 'Laisser comme ça'}
          onPress={onDone}
        />
      </Band>
    </Screen>
  );
}
