import type { MoodScore } from '../../theme';

/** Les quatre mesures d'une journée, de 1 à 5. Mêmes noms que le service du journal. */
export interface Voice {
  /** 1 = très lourd, 5 = très léger. */
  mood: MoodScore;
  /** 1 = à plat, 5 = plein d'élan. */
  energy: MoodScore;
  /** 1 = relâché, 5 = très tendu. */
  anxiety: MoodScore;
  /** 1 = haché, 5 = réparateur. */
  sleep: MoodScore;
}

export const strokeWidthFor = (sleep: number): number => 5 + sleep * 2;

/**
 * Le trait du logo prend la forme d'une journée :
 * humeur = cambrure, énergie = amplitude, tension = fréquence et angles, sommeil = épaisseur.
 * `phase` fait onduler le trait.
 */
export function voicePath(
  voice: Voice,
  width: number,
  height: number,
  phase = 0,
  strokeWidth = strokeWidthFor(voice.sleep),
): string {
  const reach = height / 2 - strokeWidth - 4;
  const amplitude = reach * (0.1 + 0.15 * voice.energy);
  const cycles = 1.5 + voice.anxiety * 1.5;
  const bend = ((voice.mood - 3) / 2) * reach * 0.34;
  const sharpness = Math.max(0, (voice.anxiety - 2.5) / 2.5);
  const count = Math.max(24, Math.round(width / 5));

  const at = (index: number): [number, number] => {
    const x = index / count;
    const arch = Math.max(0, Math.sin(Math.PI * x));
    const wave = Math.sin(x * cycles * 2 * Math.PI + phase);
    const triangle = (2 / Math.PI) * Math.asin(wave);
    const shape = (1 - sharpness) * wave + sharpness * triangle;
    const sway = 1 + 0.28 * Math.sin(x * 9 + phase * 0.6);
    const y = height / 2 - arch ** 0.8 * amplitude * shape * sway * 0.78 - bend * (arch - 0.5);
    return [strokeWidth + x * (width - 2 * strokeWidth), y];
  };

  let [x, y] = at(1);
  const [startX, startY] = at(0);
  let d = `M${startX.toFixed(1)} ${startY.toFixed(1)}`;
  for (let index = 2; index <= count; index += 1) {
    const [nextX, nextY] = at(index);
    d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nextX) / 2).toFixed(1)} ${((y + nextY) / 2).toFixed(1)}`;
    x = nextX;
    y = nextY;
  }
  return d;
}
