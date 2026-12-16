import { Circle, G, Path, Rect } from 'react-native-svg';
import { illustrationColors as c } from '../../theme';
import { closedEyes, Face } from '../illustrations/friends/Stage';
import type { AvatarChoice, AvatarCharacter, AvatarColor } from './avatar';
import { PersonFigure, type PersonLook } from './PersonFigure';

/** Place du visage, pour poser les accessoires. */
interface Head {
  x: number;
  y: number;
  radius: number;
  /** Distance entre le milieu du visage et un œil. */
  eye: number;
}

const heads: Record<AvatarCharacter, Head> = {
  amani: { x: 100, y: 94, radius: 58, eye: 15 },
  sun: { x: 100, y: 98, radius: 54, eye: 15 },
  moon: { x: 100, y: 96, radius: 66, eye: 15 },
  cloud: { x: 100, y: 108, radius: 70, eye: 15 },
  star: { x: 100, y: 102, radius: 56, eye: 15 },
  mango: { x: 98, y: 110, radius: 64, eye: 15 },
  cat: { x: 100, y: 106, radius: 64, eye: 15 },
  bird: { x: 100, y: 96, radius: 64, eye: 15 },
  afro: { x: 100, y: 88, radius: 62, eye: 18 },
  short: { x: 100, y: 88, radius: 46, eye: 18 },
  twists: { x: 100, y: 88, radius: 52, eye: 18 },
  scarf: { x: 100, y: 88, radius: 52, eye: 18 },
};

const people: Partial<Record<AvatarCharacter, Pick<PersonLook, 'skin' | 'shade' | 'hair'>>> = {
  afro: { skin: c.skinCopper, shade: c.skinCopperShade, hair: 'round' },
  short: { skin: c.skinBrown, shade: c.skinDeepShade, hair: 'short' },
  twists: { skin: c.skinDeep, shade: c.skinDeepShade, hair: 'twists' },
  scarf: { skin: c.skinWarm, shade: c.skinWarmShade, hair: 'short' },
};

const polar = (radius: number, angle: number, x: number, y: number) =>
  `${(x + radius * Math.sin(angle)).toFixed(1)} ${(y - radius * Math.cos(angle)).toFixed(1)}`;

const sunRays = Array.from({ length: 12 }, (_, index) => {
  const angle = (index * Math.PI) / 6;
  return `M${polar(70, angle, 100, 103)}L${polar(index % 2 ? 80 : 86, angle, 100, 103)}`;
}).join('');
const starPath = `M${Array.from({ length: 10 }, (_, index) =>
  polar(index % 2 ? 46 : 76, (index * Math.PI) / 5, 100, 106),
).join('L')}Z`;

/** Le personnage change de couleur plutôt que de se fondre dans le fond choisi. */
const apart = (color: AvatarColor, main: string, other: string) => (c[color] === main ? other : main);

/** Le dessin choisi, dans un carré de 200 à découper en rond. */
export function AvatarFigure({ avatar }: { avatar: AvatarChoice }) {
  const { character, color, extra } = avatar;
  const person = people[character];
  const head = heads[character];
  const dark = color === 'violet' || color === 'ink';
  return (
    <>
      <Path d="M0 0H200V200H0Z" fill={c[color]} />
      {person ? (
        <>
          {/* Des cheveux noirs disparaîtraient sur le fond nuit. */}
          {color === 'ink' ? <Circle cx={100} cy={92} r={86} fill={c.lilac} /> : null}
          {character === 'afro' ? <Circle cx={100} cy={72} r={66} fill={c.hair} /> : null}
          <PersonFigure
            look={{
              ...person,
              halo: c[color],
              ...(dark
                ? { cloth: c.mango, trim: c.violetDeep }
                : { cloth: c.violet, trim: color === 'mango' ? c.orchid : c.mango }),
            }}
          />
          {character === 'scarf' ? (
            <Scarf
              main={dark || color === 'mango' ? c.orchid : c.mango}
              fold={dark || color === 'mango' ? c.violetDeep : c.violet}
            />
          ) : null}
        </>
      ) : (
        <Friend character={character} color={color} head={head} />
      )}
      {extra === 'glasses' ? <Glasses head={head} light={Boolean(person) || character === 'cat'} /> : null}
      {extra === 'headphones' ? <Headphones head={head} light={Boolean(person) || color === 'ink'} /> : null}
      {extra === 'flower' ? (
        // La mangue porte déjà sa feuille à droite.
        <Flower head={head} side={character === 'mango' ? -1 : 1} />
      ) : null}
    </>
  );
}

/** Un foulard noué sur le dessus de la tête. */
function Scarf({ main, fold }: { main: string; fold: string }) {
  return (
    <>
      <Path
        d="M96 22C70 -2 48 10 60 30C66 38 84 34 98 28C114 36 134 36 140 26C148 8 122 -2 96 22Z"
        fill={main}
      />
      <Path d="M52 74C46 36 68 18 100 18S154 36 148 74C130 54 70 54 52 74Z" fill={main} />
      <Path
        d="M62 50C80 34 120 34 138 50M80 18Q92 22 99 28Q108 20 120 18"
        fill="none"
        stroke={fold}
        strokeWidth={5}
        strokeLinecap="round"
      />
    </>
  );
}

function Friend({
  character,
  color,
  head: { x, y },
}: {
  character: AvatarCharacter;
  color: AvatarColor;
  head: Head;
}) {
  switch (character) {
    case 'sun': {
      const body = apart(color, c.mango, c.white);
      return (
        <>
          <Path d={sunRays} stroke={body} strokeWidth={9} strokeLinecap="round" />
          <Circle cx={100} cy={103} r={56} fill={body} />
          <Face x={x} y={y} />
        </>
      );
    }
    case 'moon':
      return (
        <>
          <Circle cx={100} cy={102} r={68} fill={apart(color, c.orchid, c.white)} />
          <G fill={c.lilac} opacity={0.5}>
            <Circle cx={66} cy={62} r={10} />
            <Circle cx={134} cy={146} r={12} />
            <Circle cx={88} cy={152} r={6} />
          </G>
          <Face x={x} y={y} />
        </>
      );
    case 'cloud':
      return (
        <>
          <Path
            d="M56 154A34 34 0 0 1 48 88A46 46 0 0 1 132 70A40 40 0 0 1 150 154Z"
            fill={c.white}
          />
          <Face x={x} y={y} />
        </>
      );
    case 'star': {
      const body = apart(color, c.mango, c.white);
      return (
        <>
          <Path d={starPath} fill={body} stroke={body} strokeWidth={22} strokeLinejoin="round" />
          <Face x={x} y={y} />
        </>
      );
    }
    case 'mango':
      return (
        <>
          <Path d="M112 48C112 26 132 16 156 20C154 40 138 52 112 48Z" fill={apart(color, c.violet, c.lilac)} />
          <Path d="M110 54V38" stroke={c.violetDeep} strokeWidth={8} strokeLinecap="round" />
          <Path
            d="M108 46C150 46 172 78 168 116C164 154 132 176 94 174C52 172 28 146 32 112C36 72 70 46 108 46Z"
            fill={apart(color, c.mango, c.white)}
          />
          <Face x={x} y={y} />
        </>
      );
    case 'cat': {
      const body = apart(color, c.violet, c.violetDeep);
      return (
        <>
          <Path
            d="M44 92L42 40L80 60M156 92L158 40L120 60"
            fill={body}
            stroke={body}
            strokeWidth={14}
            strokeLinejoin="round"
          />
          <Circle cx={100} cy={112} r={66} fill={body} />
          <Face x={x} y={y} light />
          <Path
            d="M28 106L50 110M28 126L50 124M172 106L150 110M172 126L150 124"
            stroke={c.orchid}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </>
      );
    }
    case 'bird':
      return (
        <>
          <Path
            d="M100 42C88 30 90 18 98 12M104 42C106 28 116 22 126 22"
            fill="none"
            stroke={c.violetDeep}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <Circle cx={100} cy={106} r={66} fill={apart(color, c.lilac, c.orchid)} />
          <Path d="M62 158A60 60 0 0 1 138 158A66 66 0 0 1 62 158Z" fill={c.white} />
          <Path
            d={closedEyes(x, y)}
            fill="none"
            stroke={c.ink}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          <Path
            d="M88 112H112L100 130Z"
            fill={c.mango}
            stroke={c.mango}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <Circle cx={60} cy={114} r={8} fill={c.cheek} opacity={0.55} />
          <Circle cx={140} cy={114} r={8} fill={c.cheek} opacity={0.55} />
        </>
      );
    default:
      return (
        <>
          <Path
            d="M20 204C24 166 56 154 100 154S176 166 180 204Z"
            fill={apart(color, c.violet, c.lilac)}
          />
          <Circle cx={100} cy={98} r={58} fill={apart(color, c.mango, c.white)} />
          <Face x={x} y={y} />
        </>
      );
  }
}

function Glasses({ head: { x, y, eye }, light }: { head: Head; light: boolean }) {
  const radius = eye - 3;
  const level = y + 1;
  return (
    <G fill="none" stroke={light ? c.mango : c.violetDeep} strokeWidth={5} strokeLinecap="round">
      <Circle cx={x - eye} cy={level} r={radius} />
      <Circle cx={x + eye} cy={level} r={radius} />
      <Path d={`M${x - eye - radius} ${level}l-9 -4M${x + eye + radius} ${level}l9 -4`} />
    </G>
  );
}

function Headphones({ head: { x, y, radius }, light }: { head: Head; light: boolean }) {
  const side = radius + 3;
  return (
    <>
      <Path
        d={`M${x - side} ${y + 6}V${y - 4}A${side} ${side} 0 0 1 ${x + side} ${y - 4}V${y + 6}`}
        fill="none"
        stroke={light ? c.orchid : c.ink}
        strokeWidth={9}
      />
      <Rect x={x - side - 11} y={y - 12} width={22} height={38} rx={11} fill={c.cheek} />
      <Rect x={x + side - 11} y={y - 12} width={22} height={38} rx={11} fill={c.cheek} />
    </>
  );
}

const petals = [0, 1, 2, 3, 4].map((index) => (index * 2 * Math.PI) / 5);

function Flower({ head: { x, y, radius }, side }: { head: Head; side: 1 | -1 }) {
  const cx = x + side * radius * 0.66;
  const cy = y - radius * 0.66;
  return (
    <>
      {petals.map((angle) => (
        <Circle
          key={angle}
          cx={cx + 12 * Math.sin(angle)}
          cy={cy - 12 * Math.cos(angle)}
          r={10}
          fill={c.cheek}
        />
      ))}
      <Circle cx={cx} cy={cy} r={8} fill={c.white} />
    </>
  );
}
