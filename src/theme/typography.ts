import type { TextStyle } from 'react-native';

/**
 * Source unique des typographies d'Amani.
 *
 * Pour remplacer une police :
 * 1. déposer le fichier dans `src/assets/fonts` avec sa licence ;
 * 2. changer la ligne correspondante de `fontAssets`.
 * Les noms de `fontFamilies` n'ont pas à changer.
 *
 * La police choisie doit contenir ɖ, ɛ, ɔ et les tons du fon.
 */
export const fontAssets = {
  'Amani-Title': require('../assets/fonts/Ojuju-Bold.ttf'),
  'Amani-Display': require('../assets/fonts/Ojuju-ExtraBold.ttf'),
  'Amani-Body': require('../assets/fonts/Andika-Regular.ttf'),
  'Amani-BodyBold': require('../assets/fonts/Andika-Bold.ttf'),
};

export const fontFamilies = {
  title: 'Amani-Title',
  display: 'Amani-Display',
  body: 'Amani-Body',
  bodyBold: 'Amani-BodyBold',
} as const satisfies Record<string, keyof typeof fontAssets>;

/**
 * La graisse vient du fichier de police. Ne pas ajouter `fontWeight` :
 * Android épaissirait artificiellement les lettres. Pas d'italique dans Amani.
 */
export type AmaniTextStyle = Required<
  Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight'>
>;

export const typography = {
  /** Titre d'écran. */
  title: { fontFamily: fontFamilies.title, fontSize: 39, lineHeight: 44 },
  /** Titre de bande ou de section. */
  heading: { fontFamily: fontFamilies.title, fontSize: 26, lineHeight: 30 },
  /** Montant, code, grand chiffre. */
  figure: { fontFamily: fontFamilies.display, fontSize: 45, lineHeight: 52 },
  /** Compte à rebours de l'aide. */
  countdown: { fontFamily: fontFamilies.display, fontSize: 88, lineHeight: 101 },
  /** Texte long à lire. */
  reading: { fontFamily: fontFamilies.body, fontSize: 19, lineHeight: 29 },
  body: { fontFamily: fontFamilies.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fontFamilies.bodyBold, fontSize: 16, lineHeight: 24 },
  /** Intertitre dans une bande. */
  label: { fontFamily: fontFamilies.bodyBold, fontSize: 17, lineHeight: 23 },
  button: { fontFamily: fontFamilies.bodyBold, fontSize: 17, lineHeight: 23 },
  /** Plus petite taille autorisée. */
  caption: { fontFamily: fontFamilies.body, fontSize: 14, lineHeight: 20 },
  captionStrong: { fontFamily: fontFamilies.bodyBold, fontSize: 14, lineHeight: 20 },
} as const satisfies Record<string, AmaniTextStyle>;

export type TypographyVariant = keyof typeof typography;
