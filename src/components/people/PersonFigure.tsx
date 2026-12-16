import { Circle, Path } from 'react-native-svg';
import { illustrationColors as c } from '../../theme';
import { lookIndexes } from './nameIndex';

type Hair = 'round' | 'short' | 'twists';

export interface PersonLook {
  /** Couleur du disque placé derrière la personne. */
  halo: string;
  cloth: string;
  trim: string;
  skin: string;
  shade: string;
  hair: Hair;
  glasses?: boolean;
}

const palettes = [
  { halo: c.mango, cloth: c.violet, trim: c.orchid },
  { halo: c.lilac, cloth: c.mango, trim: c.violet },
  { halo: c.orchid, cloth: c.violetDeep, trim: c.mango },
  { halo: c.violet, cloth: c.mango, trim: c.violetDeep },
  { halo: c.mango, cloth: c.lilac, trim: c.violetDeep },
  { halo: c.orchid, cloth: c.violet, trim: c.mango },
] as const;

const skins = [
  { skin: c.skinWarm, shade: c.skinWarmShade },
  { skin: c.skinDeep, shade: c.skinDeepShade },
  { skin: c.skinCopper, shade: c.skinCopperShade },
  { skin: c.skinBrown, shade: c.skinDeepShade },
] as const;

const hairs = ['round', 'short', 'twists'] as const;

/**
 * Toujours le même dessin pour le même nom. Les traits se combinent, pour que deux personnes
 * voisines se ressemblent rarement. Aucun n'indique un genre : ni barbe, ni bijou, ni maquillage.
 */
export const personLook = (name: string): PersonLook => {
  const look = lookIndexes(name, [palettes.length, skins.length, hairs.length, 3]);
  const [palette = 0, skin = 0, hair = 0, glasses = 0] = look;
  return {
    ...(palettes[palette] ?? palettes[0]),
    ...(skins[skin] ?? skins[0]),
    hair: hairs[hair] ?? hairs[0],
    glasses: glasses === 0,
  };
};

const twists = [
  [58, 66], [60, 49], [70, 35], [84, 27], [100, 24], [116, 27], [130, 35], [140, 49], [142, 66],
] as const;

/**
 * Buste dessiné de face, dans un carré de 200 posé sur son bord bas. Il remplace une photo absente
 * et ne prétend pas ressembler à la personne.
 */
export function PersonFigure({ look }: { look: PersonLook }) {
  const { cloth, trim, skin, shade, hair, glasses } = look;
  return (
    <>
      {hair === 'round' ? <Circle cx={100} cy={64} r={54} fill={c.hair} /> : null}
      <Path d="M6 204C8 166 40 150 78 144H122C160 150 192 166 194 204Z" fill={cloth} />
      <Path d="M84 112V146Q100 168 116 146V112Z" fill={shade} />
      <Path
        d="M76 145Q100 184 124 145M100 170V204"
        fill="none"
        stroke={trim}
        strokeWidth={9}
        strokeLinecap="round"
      />
      <Path
        d="M64 150Q100 206 136 150"
        fill="none"
        stroke={trim}
        strokeWidth={4}
        strokeDasharray="1 10"
        strokeLinecap="round"
      />
      <Circle cx={58} cy={88} r={10} fill={shade} />
      <Circle cx={142} cy={88} r={10} fill={shade} />
      <Path d="M58 76C58 46 76 34 100 34S142 46 142 76C142 108 124 130 100 130S58 108 58 76Z" fill={skin} />
      {hair === 'twists' ? (
        twists.map(([x, y]) => <Circle key={x} cx={x} cy={y} r={12} fill={c.hair} />)
      ) : (
        <Path
          d="M56 80C50 42 72 22 100 22S150 42 144 80C140 62 132 52 118 50C106 48 94 48 82 50C68 52 60 62 56 80Z"
          fill={c.hair}
        />
      )}
      {glasses ? null : (
        <>
          <Circle cx={72} cy={101} r={8} fill={c.cheek} opacity={0.4} />
          <Circle cx={128} cy={101} r={8} fill={c.cheek} opacity={0.4} />
        </>
      )}
      <Path
        d="M74 74q9 -6 17 -1M109 73q8 -5 17 1M76 86q7 7 14 0M110 86q7 7 14 0M100 90q-5 9 2 10M86 109q14 13 28 0"
        fill="none"
        stroke={c.hair}
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {glasses ? (
        <>
          <Circle cx={82} cy={88} r={14} fill="none" stroke={c.mango} strokeWidth={4} />
          <Circle cx={118} cy={88} r={14} fill="none" stroke={c.mango} strokeWidth={4} />
          <Path d="M96 86q4 -3 8 0" fill="none" stroke={c.mango} strokeWidth={4} />
        </>
      ) : null}
    </>
  );
}
