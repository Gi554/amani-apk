/** Assez petit pour que le calcul reste exact, même pour un nom très long. */
const MODULUS = 1_000_003;

/**
 * Un rang stable par trait, tiré du nom : même nom, mêmes rangs. `counts` donne le nombre de
 * possibilités de chaque trait ; chaque rang va de 0 à ce nombre exclu.
 */
export const lookIndexes = (name: string, counts: readonly number[]): number[] => {
  let rest = Array.from(name.trim()).reduce(
    (total, letter) => (total * 31 + (letter.codePointAt(0) ?? 0)) % MODULUS,
    7,
  );
  return counts.map((count) => {
    const index = rest % count;
    rest = Math.floor(rest / count);
    return index;
  });
};
