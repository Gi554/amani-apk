/** Un point du trait, en part de la surface : 0 à 1 dans chaque sens, pour tout écran. */
export interface StrokePoint {
  x: number;
  y: number;
}
export type Stroke = readonly StrokePoint[];

const MIN_STEP = 0.012;
const MIN_LENGTH = 0.3;
/** Au-delà, le trait s'arrête : il reste léger à enregistrer. */
export const MAX_POINTS = 240;

const inside = (value: number): number => Math.min(0.97, Math.max(0.03, value));
const round = (value: number): number => Math.round(value * 1000) / 1000;

export const addPoint = (stroke: Stroke, x: number, y: number): Stroke => {
  const point = { x: round(inside(x)), y: round(inside(y)) };
  const last = stroke[stroke.length - 1];
  if (last && Math.hypot(point.x - last.x, point.y - last.y) < MIN_STEP) return stroke;
  return stroke.length < MAX_POINTS ? [...stroke, point] : stroke;
};

/** Un simple appui n'est pas un trait. */
export const isStroke = (stroke: Stroke): boolean => {
  let length = 0;
  for (let i = 1; i < stroke.length; i += 1) {
    const [a, b] = [stroke[i - 1], stroke[i]];
    if (a && b) length += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return length >= MIN_LENGTH;
};

/** Courbe passant entre les points, pour lisser le tremblement du doigt. */
export const strokePath = (stroke: Stroke, width: number, height: number): string => {
  const at = ({ x, y }: StrokePoint) => [Math.round(x * width * 10) / 10, Math.round(y * height * 10) / 10] as const;
  const [first, ...rest] = stroke;
  if (!first) return '';
  let d = `M${at(first).join(' ')}`;
  rest.forEach((point, index) => {
    const next = rest[index + 1];
    const [x, y] = at(point);
    if (!next) d += `L${x} ${y}`;
    else {
      const [nx, ny] = at(next);
      d += `Q${x} ${y} ${Math.round((x + nx) * 5) / 10} ${Math.round((y + ny) * 5) / 10}`;
    }
  });
  return d;
};

const wave = (turns: number, amplitude: number): Stroke =>
  Array.from({ length: 41 }, (_, i) => ({
    x: round(0.1 + (0.8 * i) / 40),
    y: round(0.5 + Math.sin((i / 40) * Math.PI * 2 * turns) * amplitude * (0.55 + 0.45 * Math.sin((Math.PI * i) / 40))),
  }));

/** Traits prêts, pour l'exemple et pour les personnes qui ne dessinent pas au doigt. */
export const readyStrokes = { calm: wave(1.5, 0.16), lively: wave(4, 0.32) } as const;
