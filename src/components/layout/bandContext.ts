import { createContext, useContext } from 'react';
import type { SurfaceColor } from '../../theme';

const BandContext = createContext<SurfaceColor>('paper');

export const BandColorProvider = BandContext.Provider;

/** Couleur de la bande qui contient le composant. */
export const useBandColor = (): SurfaceColor => useContext(BandContext);

/** Bandes sur lesquelles le texte secondaire reste assez contrasté. */
export const mutedTextBands: ReadonlySet<SurfaceColor> = new Set([
  'paper',
  'lavender',
  'night',
]);
