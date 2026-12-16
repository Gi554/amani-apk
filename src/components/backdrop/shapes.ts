import type { PatternColors } from '../../theme/colors';

/** `formes` : fleurs et arcs. `copains` : formes souriantes. `quotidien` : petits dessins au trait. */
export type BackdropName = 'formes' | 'copains' | 'quotidien';

export interface Mark {
  d: string;
  paint: keyof PatternColors;
  /** Épaisseur du trait. Absent : la forme est remplie. */
  stroke?: number;
}

export interface Motif {
  x: number;
  y: number;
  rotate: number;
  marks: readonly Mark[];
}

/** Carreau répété sur tout l'écran. Un motif peut dépasser : le carreau voisin ne le coupe pas. */
export interface Tile {
  width: number;
  height: number;
  motifs: readonly Motif[];
}

/** Écart entre les motifs. 1,118 au carré : un cinquième de motifs en moins sur la même surface. */
const SPREAD = 1.118;

const oval = (x: number, y: number, rx: number, ry = rx, angle = 0): string => {
  const turn = (angle * Math.PI) / 180;
  const dx = Math.sin(turn) * ry;
  const dy = -Math.cos(turn) * ry;
  const at = (side: number) => `${(x + side * dx).toFixed(1)} ${(y + side * dy).toFixed(1)}`;
  const arc = `A${rx} ${ry} ${angle} 1 0 `;
  return `M${at(1)}${arc}${at(-1)}${arc}${at(1)}Z`;
};

/** Décor posé seul, en coordonnées du carreau d'origine. */
const spread = (width: number, height: number, motifs: readonly Motif[]): Tile => ({
  width: width * SPREAD,
  height: height * SPREAD,
  motifs: motifs.map((motif) => ({ ...motif, x: motif.x * SPREAD, y: motif.y * SPREAD })),
});

// ---------- Le quotidien ----------
const drawings = [
  `${oval(0, 0, 8)}M0-13V-18M0 13V18M-13 0H-18M13 0H18M-9-9L-13-13M9-9L13-13M-9 9L-13 13M9 9L13 13`,
  'M-17-9Q-17-14-12-14H12Q17-14 17-9V4Q17 9 12 9H-2L-9 16V9H-12Q-17 9-17 4ZM-8-2h.1M0-2h.1M8-2h.1',
  'M-11 8C-18-4-5-15 6-12C16-9 14 9 3 14C-3 16-8 13-11 8ZM6-12Q6-16 9-18Q17-21 19-14Q12-11 9-18M-5 5Q-7 0-3-4',
  `${oval(-13, 9, 6)}${oval(13, 9, 6)}M-13 9L-5-2H7L13 9M-5-2L0 9H-7M-12-5H-2M7-2L4-13H10`,
  'M0 18C-14 8-12-10 0-18C12-10 14 8 0 18ZM0 18V-9M0 8L-6 2M0 8L6 2M0-1L-5-6M0-1L5-6',
  `${oval(0, -13, 13, 4)}M-13-13C-13 0-4 2-5 8L-8 17H8L5 8C4 2 13 0 13-13M-11-5L-6 1L0-5L6 1L11-5`,
  'M0 14C-19 2-16-12-8-12C-3-12 0-8 0-6C0-8 3-12 8-12C16-12 19 2 0 14Z',
  'M-20 0Q0 7 20 0Q14 11 0 11Q-14 11-20 0ZM3 3L10-18M-17 17q4.5-4 9 0t9 0t9 0t8 0',
  'M-13-5H9V4Q9 13 1 13H-5Q-13 13-13 4ZM9-2Q17-2 16 3Q15 7 8 7M-7-10q-3-4 0-8M2-10q-3-4 0-8',
  'M0-15L4-5L15-4L7 4L9 15L0 9L-9 15L-7 4L-15-4L-4-5Z',
  'M-14 8V1A14 14 0 0 1 14 1V8M-17 3H-10V15H-17ZM10 3H17V15H10Z',
  `${oval(0, 0, 4)}M-3-4C-9-15 9-15 3-4C12-12 18 2 5 2C16 6 6 18 1 5C0 18-16 10-5 3C-18 4-14-12-3-4Z`,
  'M-17 0C-8-11 6-11 12 0C6 11-8 11-17 0ZM12 0L20-7V7ZM-9-2h.1M-3-6Q1 0-3 6',
  'M4-15A15 15 0 1 0 14 8A12.5 12.5 0 0 1 4-15ZM13-13v6M10-10h6',
  'M1 18Q5 4 0-6M0-6Q-9-12-16-4M0-6Q-7-18-14-14M0-6Q2-19 10-17M0-6Q11-12 16-3M-8 18H10',
  'M-12-15H12V15H-12ZM-6-15V15M-1 0q2-5 4 0t4 0',
  'M0-15C12-13 13 11 0 15C-13 11-12-13 0-15ZM0-9Q-4 0 0 9M-4-5h3M-5 0h3M-4 5h3M1-5h3M0 0h4M1 5h3',
  'M-17-2L17-14L6 15L-2 4ZM-2 4L17-14M-2 4L-4 13L2 8',
  `M-6 12V-12L10-15V8${oval(-10, 12, 4)}${oval(6, 8, 4)}`,
  'M-7-14H7M-5-14C-5-7-14-6-14 3C-14 11-8 15 0 15C8 15 14 11 14 3C14-6 5-7 5-14M-13 1q4.3 5 8.6 0t8.8 0t8.6 0',
  'M-18 6C-8 6-6-12 4-12C13-12 12 8 3 8C-6 8-2-6 8-4C14-3 14 6 18 6',
  'M-5 9C-5 3-11 1-11-6A11 11 0 0 1 11-6C11 1 5 3 5 9ZM-4 14H4M-3-5l3 4 3-4',
  'M-14-14H14V14H-14ZM-14 0Q0 0 0-14M0 14Q0 0 14 0M-7-7h.1M7 7h.1',
  'M-17-6H3Q9-6 9-11T4-16M-17 1H11Q18 1 18-5M-17 8H2Q8 8 8 13T3 17',
  'M-18 0q4.5-16 9 0t9 0t9 0t9 0',
];
const PITCH = 64;
const COLUMNS = 5;

const quotidien = spread(
  PITCH * COLUMNS,
  PITCH * (drawings.length / COLUMNS),
  drawings.map((d, index) => {
    const row = Math.floor(index / COLUMNS);
    return {
      // Une rangée sur deux est décalée, comme des briques.
      x: ((index % COLUMNS) + (row % 2 ? 1 : 0.5)) * PITCH,
      y: (row + 0.5) * PITCH,
      rotate: ((index * 23) % 37) - 18,
      marks: [{ d, paint: 'line', stroke: 2.2 }],
    };
  }),
);

// ---------- Les copains ----------
const smile = (x: number, y: number): Mark => ({
  d: `M${x - 18} ${y}q6 7 12 0M${x + 6} ${y}q6 7 12 0M${x - 9} ${y + 12}q9 9 18 0`,
  paint: 'face',
  stroke: 4.2,
});
const rays = Array.from({ length: 12 }, (_, index) => {
  const angle = (index * Math.PI) / 6;
  const end = index % 2 ? 50 : 58;
  const point = (radius: number) =>
    `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
  return `M${point(45)}L${point(end)}`;
}).join('');
const squiggle = (x: number, y: number): Motif => ({
  x,
  y,
  rotate: 0,
  marks: [{ d: 'M-8 0q4-9 8 0t8 0', paint: 'face', stroke: 4 }],
});

const copains = spread(412, 520, [
  {
    x: 78,
    y: 78,
    rotate: -8,
    marks: [
      { d: rays, paint: 'warm', stroke: 10 },
      { d: oval(0, 0, 37), paint: 'warm' },
      smile(0, -4),
    ],
  },
  {
    x: 290,
    y: 74,
    rotate: 7,
    marks: [
      {
        d: 'M-62-40H62Q82-40 82-20V22Q82 42 62 42H-18L-44 66V42H-62Q-82 42-82 22V-20Q-82-40-62-40Z',
        paint: 'shape',
      },
      smile(0, -4),
    ],
  },
  {
    x: 196,
    y: 190,
    rotate: 10,
    marks: [
      {
        d: 'M0 50C-72 8-58-44-28-44C-10-44 0-30 0-22C0-30 10-44 28-44C58-44 72 8 0 50Z',
        paint: 'pale',
      },
      smile(0, -10),
    ],
  },
  {
    x: 58,
    y: 262,
    rotate: 0,
    marks: [
      { d: 'M8-56A56 56 0 1 0 54 24A46 46 0 0 1 8-56Z', paint: 'shape' },
      smile(-18, 8),
    ],
  },
  {
    x: 338,
    y: 262,
    rotate: -12,
    marks: [
      { d: 'M-40 28C-66-14-20-56 22-44C60-34 52 34 10 52C-12 60-32 48-40 28Z', paint: 'warm' },
      { d: 'M22-44Q28-68 58-62Q54-38 22-44Z', paint: 'shape' },
      smile(2, 2),
    ],
  },
  {
    x: 180,
    y: 352,
    rotate: -6,
    marks: [
      {
        d: 'M-70 24C-92 24-96-10-68-14C-66-44-24-52-10-30C8-50 46-40 46-14C76-18 82 24 54 24Z',
        paint: 'shape',
      },
      smile(-8, -10),
    ],
  },
  {
    x: 66,
    y: 440,
    rotate: 12,
    marks: [
      { d: 'M0-54C34-14 42 2 42 16A42 42 0 0 1-42 16C-42 2-34-14 0-54Z', paint: 'warm' },
      smile(0, 12),
    ],
  },
  {
    x: 322,
    y: 436,
    rotate: 8,
    marks: [
      {
        d: 'M0-52C18-62 40-44 32-24C54-26 64 2 44 14C56 34 34 54 16 42C8 62-22 60-24 38C-46 46-62 20-44 4C-62-12-46-40-26-32C-30-50-10-62 0-52Z',
        paint: 'pale',
      },
      smile(0, -4),
    ],
  },
  squiggle(168, 78),
  squiggle(316, 178),
  squiggle(82, 172),
  squiggle(200, 262),
  squiggle(196, 446),
]);

// ---------- Les formes ----------
const leafPath =
  'M-12 100C-22 60-14 40-40 34C-66 28-66-2-40 0C-26 2-18 10-14 16C-18-6-28-18-48-24C-70-32-60-62-36-54C-20-48-12-36-10-26C-10-50-18-64-14-84C-10-106 16-104 16-80C16-62 6-48 8-28C14-40 26-50 42-48C66-44 62-14 38-12C22-10 14-2 10 14C18 8 30 2 44 8C66 18 54 46 32 42C16 40 8 48 8 62C8 78 12 88 10 100Z';
const petals = Array.from({ length: 8 }, (_, index) => {
  const angle = (index * Math.PI) / 4;
  return oval(Math.sin(angle) * 36, -Math.cos(angle) * 36, 14, 25, index * 45);
}).join('');
const leaf = (paint: Mark['paint']): Mark[] => [{ d: leafPath, paint }];
const arches = (paint: Mark['paint']): Mark[] => [
  {
    d: 'M-68 0A68 68 0 0 1 68 0M-44 0A44 44 0 0 1 44 0M-19 0A19 19 0 0 1 19 0',
    paint,
    stroke: 14,
  },
];
const flower = (paint: Mark['paint'], heart: Mark['paint']): Mark[] => [
  { d: petals, paint },
  { d: oval(0, 0, 11), paint: heart },
];
const wave: Mark[] = [{ d: 'M-45 0q15-34 30 0t30 0t30 0', paint: 'shape', stroke: 13 }];
const dots: Mark[] = [{ d: oval(0, -24, 6) + oval(0, 0, 6) + oval(0, 24, 6), paint: 'line' }];

const formes = spread(412, 620, [
  { x: 92, y: 128, rotate: -16, marks: leaf('shape') },
  { x: 304, y: 92, rotate: 12, marks: arches('warm') },
  { x: 206, y: 84, rotate: 0, marks: dots },
  { x: 195, y: 212, rotate: 0, marks: wave },
  { x: 318, y: 252, rotate: 0, marks: flower('shape', 'warm') },
  { x: 88, y: 344, rotate: 168, marks: arches('shape') },
  { x: 206, y: 354, rotate: 0, marks: dots },
  { x: 310, y: 452, rotate: 20, marks: leaf('pale') },
  { x: 98, y: 500, rotate: 0, marks: flower('warm', 'shape') },
  { x: 203, y: 590, rotate: 0, marks: wave },
]);

export const tiles: Record<BackdropName, Tile> = { formes, copains, quotidien };

/** Plus grand rayon d'un motif : au-delà du bord, il n'est plus visible. */
const REACH = 120;

/** Motifs visibles sur une surface, carreau répété. */
export function cover({ width, height, motifs }: Tile, areaWidth: number, areaHeight: number): Motif[] {
  const placed: Motif[] = [];
  for (let top = -height; top < areaHeight + REACH; top += height) {
    for (let left = -width; left < areaWidth + REACH; left += width) {
      for (const motif of motifs) {
        const x = left + motif.x;
        const y = top + motif.y;
        if (x > -REACH && x < areaWidth + REACH && y > -REACH && y < areaHeight + REACH) {
          placed.push({ ...motif, x, y });
        }
      }
    }
  }
  return placed;
}
