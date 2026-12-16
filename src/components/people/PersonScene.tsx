import { useState } from 'react';
import { Image, type Animated } from 'react-native';
import { Circle, ClipPath, Defs, G, Path } from 'react-native-svg';
import { useCycle } from '../../animations/useAmbient';
import { illustrationColors, radii, useTheme } from '../../theme';
import { Layer, Stage } from '../illustrations/friends/Stage';
import { PersonFigure, personLook } from './PersonFigure';

export type SceneMotion = 'still' | 'waiting' | 'talking' | 'calling';

export interface PersonSceneProps {
  name: string;
  /** Adresse complète de la photo. `null` ou en erreur : un dessin la remplace. */
  uri: string | null;
  /** Largeur du dessin, ondes comprises. Le disque en occupe les six dixièmes. */
  width?: number;
  /** Rythme des ondes : lent dans l'attente, vif quand ça sonne, pâles et arrêtées sur `still`. */
  motion?: SceneMotion;
}

const box = [320, 240] as const;
const CENTER = { x: 160, y: 138 };
const DISC = 96;
const durations: Record<SceneMotion, number> = {
  still: 4000,
  waiting: 4800,
  talking: 2600,
  calling: 1500,
};

/** Deux arcs face à face, comme les ondes du logo. */
const waves = (radius: number) => {
  const x = radius * Math.cos(0.5);
  const y = radius * Math.sin(0.5);
  const arc = (side: 1 | -1) =>
    `M${CENTER.x + side * x} ${CENTER.y - y}A${radius} ${radius} 0 0 ${side === 1 ? 1 : 0} ${
      CENTER.x + side * x
    } ${CENTER.y + y}`;
  return arc(1) + arc(-1);
};

/** Chaque onde s'efface un peu après la précédente : le son part de la personne. */
const ripple = (cycle: Animated.Value, order: number) => ({
  opacity: cycle.interpolate({
    inputRange: [0, 0.1 + order * 0.2, 0.3 + order * 0.2, 0.5 + order * 0.2, 1],
    outputRange: [1, 1, 0.15, 1, 1],
  }),
});

/** Une personne au milieu de ses ondes : elle appelle, elle parle, elle vous attend. Décoratif. */
export function PersonScene({ name, uri, width = 300, motion = 'still' }: PersonSceneProps) {
  const { colors } = useTheme();
  const cycle = useCycle(durations[motion], motion !== 'still');
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const look = personLook(name);
  const unit = width / box[0];
  const photo = uri && uri !== failedUri ? uri : null;
  return (
    <Stage width={width} box={box}>
      {[colors.accent, illustrationColors.lilac, illustrationColors.orchid].map((color, order) => (
        <Layer
          key={order}
          box={box}
          style={motion === 'still' ? { opacity: 0.3 } : ripple(cycle, order)}
        >
          <Path
            d={waves(DISC + 17 + order * 17)}
            fill="none"
            stroke={color}
            strokeWidth={9}
            strokeLinecap="round"
          />
        </Layer>
      ))}
      {photo ? (
        <Image
          source={{ uri: photo }}
          onError={() => setFailedUri(photo)}
          resizeMode="cover"
          style={{
            position: 'absolute',
            left: (CENTER.x - DISC) * unit,
            top: (CENTER.y - DISC) * unit,
            width: DISC * 2 * unit,
            height: DISC * 2 * unit,
            borderRadius: radii.round,
          }}
        />
      ) : (
        <Layer box={box}>
          <Defs>
            {/* La tête peut dépasser du disque, les épaules non. */}
            <ClipPath id="disque">
              <Path
                d={`M0 0H320V${CENTER.y}H${CENTER.x + DISC}A${DISC} ${DISC} 0 0 1 ${
                  CENTER.x - DISC
                } ${CENTER.y}H0Z`}
              />
            </ClipPath>
          </Defs>
          <Circle cx={CENTER.x} cy={CENTER.y} r={DISC} fill={look.halo} />
          <G clipPath="url(#disque)">
            <G transform="translate(46 4) scale(1.14)">
              <PersonFigure look={look} />
            </G>
          </G>
        </Layer>
      )}
    </Stage>
  );
}
