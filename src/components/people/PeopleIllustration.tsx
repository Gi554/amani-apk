import { Circle, G } from 'react-native-svg';
import { useCycle } from '../../animations/useAmbient';
import { illustrationColors as c } from '../../theme';
import { Layer, Stage } from '../illustrations/friends/Stage';
import { PersonFigure, type PersonLook } from './PersonFigure';

const box = [300, 220] as const;

/** Deux personnes inventées. Elles ne représentent aucun spécialiste de l'annuaire. */
const behind: PersonLook = {
  halo: c.orchid,
  cloth: c.violetDeep,
  trim: c.orchid,
  skin: c.skinDeep,
  shade: c.skinDeepShade,
  hair: 'round',
};
const front: PersonLook = {
  halo: c.white,
  cloth: c.violet,
  trim: c.mango,
  skin: c.skinCopper,
  shade: c.skinCopperShade,
  hair: 'twists',
  glasses: true,
};

/** Deux personnes côte à côte, qui hochent doucement la tête en écoutant. Décoratif. */
export function PeopleIllustration({ width = 200 }: { width?: number }) {
  const nod = useCycle(5200);
  const lean = (degrees: number) => ({
    transformOrigin: '50% 100%',
    transform: [
      {
        rotate: nod.interpolate({
          inputRange: [0, 0.25, 0.5, 0.75, 1],
          outputRange: ['0deg', `${degrees}deg`, '0deg', `${-degrees / 2}deg`, '0deg'],
        }),
      },
    ],
  });
  return (
    <Stage width={width} box={box}>
      <Layer box={box}>
        <Circle cx={200} cy={118} r={92} fill={behind.halo} />
        <Circle cx={100} cy={128} r={92} fill={front.halo} />
      </Layer>
      <Layer box={box} style={lean(1.6)}>
        <G transform="translate(104 24)">
          <PersonFigure look={behind} />
        </G>
      </Layer>
      <Layer box={box} style={lean(-1.6)}>
        <G transform="translate(0 24)">
          <PersonFigure look={front} />
        </G>
      </Layer>
    </Stage>
  );
}
