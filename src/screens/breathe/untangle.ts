export interface Point {
  x: number;
  y: number;
}

export const POINT_COUNT = 7;
const MIN_CROSSINGS = 5;

const side = (a: Point, b: Point, c: Point) =>
  Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));

/** Nombre de croisements du fil, qui relie les points dans l'ordre et revient au premier. */
export function countCrossings(points: readonly Point[]): number {
  const count = points.length;
  let crossings = 0;
  for (let first = 0; first < count; first += 1) {
    for (let second = first + 2; second < count; second += 1) {
      if (first === 0 && second === count - 1) continue;
      const a = points[first];
      const b = points[(first + 1) % count];
      const c = points[second];
      const d = points[(second + 1) % count];
      if (!a || !b || !c || !d) continue;
      if (side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)) crossings += 1;
    }
  }
  return crossings;
}

/** Un nouveau nœud : des points en cercle, reliés dans le désordre. */
export function tangle(width: number, height: number, random = Math.random): Point[] {
  const circle = Array.from({ length: POINT_COUNT }, (_, index) => {
    const angle = (index * 2 * Math.PI) / POINT_COUNT - Math.PI / 2;
    return {
      x: width / 2 + width * 0.4 * Math.cos(angle),
      y: height / 2 + height * 0.4 * Math.sin(angle),
    };
  });
  // Étoile : toujours emmêlée, si le hasard ne trouve rien de mieux.
  const star = circle.map((_, index) => circle[(index * 3) % POINT_COUNT] ?? { x: 0, y: 0 });
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const shuffled = circle
      .map((point) => ({ point, rank: random() }))
      .sort((a, b) => a.rank - b.rank)
      .map(({ point }) => ({ ...point }));
    if (countCrossings(shuffled) >= MIN_CROSSINGS) return shuffled;
  }
  return star.map((point) => ({ ...point }));
}

/** Contour d'un cœur. `t` va de 0 (creux du haut) à 1. */
export function heartPoint(t: number, width: number, height: number): Point {
  const angle = t * 2 * Math.PI;
  const scale = Math.min(width, height) / 38;
  return {
    x: width / 2 + 16 * Math.sin(angle) ** 3 * scale,
    y:
      height / 2 -
      (13 * Math.cos(angle) -
        5 * Math.cos(2 * angle) -
        2 * Math.cos(3 * angle) -
        Math.cos(4 * angle)) *
        scale,
  };
}

/** Place de chaque point sur le cœur, sans recroiser le fil pendant le mouvement. */
export function heartTargets(points: readonly Point[], width: number, height: number): Point[] {
  const count = points.length;
  const area = points.reduce((sum, point, index) => {
    const next = points[(index + 1) % count] ?? point;
    return sum + point.x * next.y - next.x * point.y;
  }, 0);
  const direction = area > 0 ? 1 : -1;
  const top = points.reduce(
    (best, point, index) => (point.y < (points[best]?.y ?? Infinity) ? index : best),
    0,
  );
  return points.map((_, index) =>
    heartPoint(((((index - top) * direction) % count) + count) % count / count, width, height),
  );
}

export const toPath = (points: readonly Point[]): string =>
  `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

export const heartPath = (width: number, height: number): string =>
  toPath(Array.from({ length: 120 }, (_, index) => heartPoint(index / 120, width, height)));
