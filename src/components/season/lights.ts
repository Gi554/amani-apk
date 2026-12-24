/** Géométrie des lumières. Sans dépendance, pour être testée seule. */
export type Point = readonly [x: number, y: number];

const round = (value: number): number => Math.round(value * 10) / 10;

/** Plusieurs disques en un seul tracé : une guirlande entière tient en quatre dessins. */
export const discs = (points: readonly Point[], radius: number): string =>
  points
    .map(([x, y]) => `M${round(x - radius)} ${round(y)}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0Z`)
    .join('');

export const GARLAND_VIEWBOX = { width: 412, height: 66 } as const;

/** Début, hauteur d'accroche, fin et creux de chaque fil. */
type Drop = readonly [from: number, y: number, to: number, sag: number];

/** Quatre tombés, pour que deux écrans voisins ne se ressemblent pas. */
const drapes: readonly (readonly Drop[])[] = [
  [[-10, 6, 150, 22], [150, 10, 300, 26], [300, 8, 424, 20]],
  [[-10, 20, 206, 34], [206, 8, 424, 34]],
  [[-10, 4, 100, 18], [100, 18, 424, 30]],
  [[-10, 26, 290, 28], [290, 6, 424, 18]],
];
export const DRAPE_COUNT = drapes.length;

const BULB_GAP = 44;
const BULB_DROP = 9;

/** Le fil et le centre de chaque ampoule. */
export const garland = (drape: number): { wire: string; bulbs: readonly Point[] } => {
  const drops = drapes[drape % DRAPE_COUNT] ?? [];
  const bulbs: Point[] = [];
  const wire = drops
    .map(([from, y, to, sag], index) => {
      const end = (drops[index + 1] ?? drops[0] ?? [0, y])[1];
      const middle: Point = [(from + to) / 2, (y + end) / 2 + sag];
      const count = Math.max(2, Math.round((to - from) / BULB_GAP));
      for (let i = 0; i < count; i += 1) {
        const t = (i + 0.5) / count;
        const at = (a: number, b: number, c: number) =>
          (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c;
        bulbs.push([at(from, middle[0], to), at(y, middle[1], end) + BULB_DROP]);
      }
      return `M${from} ${y}Q${middle[0]} ${middle[1]} ${to} ${end}`;
    })
    .join('');
  return { wire, bulbs };
};

const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, steps: number): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
  });

/** Tracé de chaque chiffre dans un cadre de 100 × 160. */
const digits: Record<'0' | '2' | '7', readonly Point[]> = {
  2: [...arc(50, 44, 40, 40, 188, 395, 16), [10, 152], [92, 152]],
  0: arc(50, 78, 41, 74, -90, 270, 40),
  7: [[8, 6], [92, 6], [40, 152]],
};
const DIGIT_STEP = 124;
const DIGIT_BULB_GAP = 15.5;

export interface Digit {
  d: string;
  bulbs: readonly Point[];
}

const digit = (shape: '0' | '2' | '7', left: number): Digit => {
  const points = digits[shape].map(([x, y]): Point => [x + left, y]);
  const lengths = points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i] ?? [x, y];
    return Math.hypot(x - px, y - py);
  });
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const count = Math.round(total / DIGIT_BULB_GAP);
  const closed = shape === '0';
  const bulbs = Array.from({ length: closed ? count : count + 1 }, (_, i): Point => {
    let rest = (total * i) / count;
    let segment = 0;
    while (segment < lengths.length - 1 && rest > (lengths[segment] ?? 0)) {
      rest -= lengths[segment] ?? 0;
      segment += 1;
    }
    const [ax, ay] = points[segment] ?? [0, 0];
    const [bx, by] = points[segment + 1] ?? [ax, ay];
    const t = Math.min(1, rest / (lengths[segment] || 1));
    return [ax + (bx - ax) * t, ay + (by - ay) * t];
  });
  const path = points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L');
  return { d: `M${path}${closed ? 'Z' : ''}`, bulbs };
};

/** 2027, dans un cadre de 472 × 160. */
export const sign: readonly Digit[] = (['2', '0', '2', '7'] as const).map((shape, index) =>
  digit(shape, index * DIGIT_STEP),
);

/** Suite toujours identique : les reflets ne changent pas de place d'un affichage à l'autre. */
const sequence = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export interface Ripple {
  d: string;
  opacity: number;
  bright: boolean;
}

const RIPPLE_GAP = 4.4;
const RIPPLE_LEVELS = 4;

/** Reflets sur l'eau, plus pâles et plus courts en s'éloignant. Regroupés par opacité. */
export const ripples = (width: number, height: number): readonly Ripple[] => {
  const next = sequence(7);
  const rows = Math.round(height / RIPPLE_GAP);
  const groups = new Map<string, Ripple>();
  for (let i = 0; i < rows; i += 1) {
    const y = 8 + (i * (height - 12)) / rows;
    const near = 1 - y / height;
    const x = (0.5 + (next() - 0.5) * 0.56) * width;
    const half = (16 + next() * 58) * (0.35 + near * 0.65);
    const level = Math.min(RIPPLE_LEVELS - 1, Math.floor(near * RIPPLE_LEVELS));
    const bright = i % 3 !== 0;
    const key = `${level}${bright}`;
    const group = groups.get(key) ?? { d: '', opacity: 0.32 + level * 0.14, bright };
    group.d += `M${round(x - half)} ${round(y)}H${round(x + half)}`;
    groups.set(key, group);
  }
  return [...groups.values()];
};
