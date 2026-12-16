import { createContext, useContext } from 'react';

/** Couleur du fond à motifs de l'écran, ou `null` si le fond est uni. */
export const BackdropContext = createContext<'paper' | 'mango' | null>(null);

const OnBackdropContext = createContext(false);

export const OnBackdropProvider = OnBackdropContext.Provider;

/** Vrai si des motifs passent derrière le composant : il pose alors son propre aplat. */
export const useOnBackdrop = (): boolean => useContext(OnBackdropContext);
