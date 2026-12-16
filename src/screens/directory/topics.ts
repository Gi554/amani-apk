/** « Anxiété, vie familiale » devient deux étiquettes. Le texte du serveur n'est pas réécrit. */
export const topics = (specialty: string): string[] => [
  ...new Set(
    specialty
      .split(/[,;\n]/)
      .map((topic) => topic.trim().replace(/\.$/, ''))
      .filter(Boolean)
      .map((topic) => topic.charAt(0).toLocaleUpperCase('fr') + topic.slice(1)),
  ),
];

/** « Français, Fon et Yoruba ». */
export const enumerate = (items: readonly string[]): string =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items.at(-1)}`;
