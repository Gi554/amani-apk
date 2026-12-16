import type { TextStyle } from 'react-native';

/**
 * Source unique des typographies d'Amani.
 *
 * Pour remplacer une police :
 * 1. déposer le fichier dans `src/assets/fonts` avec sa licence ;
 * 2. changer la ligne correspondante de `fontAssets`.
 * Les noms de `fontFamilies` n'ont pas à changer.
 *
 * Figtree ne contient pas ɖ, ɛ, ɔ : un texte qui en a besoin passe entièrement en Noto Sans,
 * pour ne jamais mélanger deux dessins de lettres dans un même mot. `AmaniText` s'en charge.
 */
export const fontAssets = {
  'Amani-Title': require('../assets/fonts/Figtree-SemiBold.ttf'),
  'Amani-Display': require('../assets/fonts/Figtree-Bold.ttf'),
  'Amani-Body': require('../assets/fonts/Figtree-Regular.ttf'),
  'Amani-BodyBold': require('../assets/fonts/Figtree-Bold.ttf'),
  'Amani-Local': require('../assets/fonts/NotoSans-Regular.ttf'),
  'Amani-LocalBold': require('../assets/fonts/NotoSans-Bold.ttf'),
};

export const fontFamilies = {
  title: 'Amani-Title',
  display: 'Amani-Display',
  body: 'Amani-Body',
  bodyBold: 'Amani-BodyBold',
  local: 'Amani-Local',
  localBold: 'Amani-LocalBold',
} as const satisfies Record<string, keyof typeof fontAssets>;

/**
 * La graisse vient du fichier de police. Ne pas ajouter `fontWeight` :
 * Android épaissirait artificiellement les lettres. Pas d'italique dans Amani.
 */
export type AmaniTextStyle = Required<Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight'>> &
  Pick<TextStyle, 'letterSpacing'>;

export const typography = {
  /** Titre d'écran. */
  title: { fontFamily: fontFamilies.title, fontSize: 37, lineHeight: 41, letterSpacing: -0.9 },
  /** Titre de bande ou de section. */
  heading: { fontFamily: fontFamilies.title, fontSize: 26, lineHeight: 30, letterSpacing: -0.45 },
  /** Montant, code, grand chiffre. */
  figure: { fontFamily: fontFamilies.display, fontSize: 45, lineHeight: 52, letterSpacing: -1 },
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

/** Lettres du fon absentes de Figtree, minuscules et capitales. */
const LOCAL_LETTERS = /[ɖɛɔƉƐƆ]/;

/** Style de remplacement pour un texte en fon, ou `null` si Figtree suffit. */
export const localTextStyle = (
  text: string,
  variant: TypographyVariant,
): { fontFamily: string; letterSpacing: number } | null =>
  LOCAL_LETTERS.test(text)
    ? {
        fontFamily:
          typography[variant].fontFamily === fontFamilies.body
            ? fontFamilies.local
            : fontFamilies.localBold,
        letterSpacing: 0,
      }
    : null;
