/** Les quatre derniers sont des personnes inventées ; les autres, les personnages d'Amani. */
export const avatarCharacters = [
  'amani', 'sun', 'moon', 'cloud', 'star', 'mango', 'cat', 'bird',
  'afro', 'short', 'twists', 'scarf',
] as const;
export const avatarColors = ['lilac', 'violet', 'orchid', 'mango', 'ink'] as const;
export const avatarExtras = ['none', 'glasses', 'headphones', 'flower'] as const;

export type AvatarCharacter = (typeof avatarCharacters)[number];
export type AvatarColor = (typeof avatarColors)[number];
export type AvatarExtra = (typeof avatarExtras)[number];

export interface AvatarChoice {
  character: AvatarCharacter;
  color: AvatarColor;
  extra: AvatarExtra;
}

/** Le personnage montré tant que rien n'est choisi. */
export const defaultAvatar: AvatarChoice = { character: 'amani', color: 'lilac', extra: 'none' };

/** Texte court à enregistrer, par exemple « amani_sun_violet_glasses ». */
export const avatarId = ({ character, color, extra }: AvatarChoice): string =>
  ['amani', character, color, extra].join('_');

const known = <T extends string>(values: readonly T[], value: string | undefined): T | undefined =>
  values.find((item) => item === value);

/** Un texte inconnu, vide ou venu d'une autre version donne le personnage par défaut. */
export const readAvatar = (id: string | null | undefined): AvatarChoice => {
  const [brand, ...parts] = (id ?? '').split('_');
  const character = known(avatarCharacters, parts[0]);
  const color = known(avatarColors, parts[1]);
  const extra = known(avatarExtras, parts[2]);
  return brand === 'amani' && parts.length === 3 && character && color && extra
    ? { character, color, extra }
    : defaultAvatar;
};

/** Un mélange au hasard, toujours avec un autre personnage que l'actuel. */
export const surpriseAvatar = (
  current: AvatarChoice,
  random: () => number = Math.random,
): AvatarChoice => {
  const pick = <T,>(values: readonly T[], fallback: T): T =>
    values[Math.floor(random() * values.length)] ?? fallback;
  return {
    character: pick(
      avatarCharacters.filter((character) => character !== current.character),
      'sun',
    ),
    color: pick(avatarColors, 'lilac'),
    extra: pick(avatarExtras, 'none'),
  };
};
