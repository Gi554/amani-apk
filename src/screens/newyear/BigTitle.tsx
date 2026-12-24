import type { ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { AmaniText } from '../../components';

/** Titre des écrans d'arrivée 2027, réduit sur un petit écran ou avec un grand texte. */
export function BigTitle({ children }: { children: ReactNode }) {
  const { width, height, fontScale } = useWindowDimensions();
  const small = width / fontScale < 340 || height / fontScale < 760;
  return (
    <AmaniText
      variant="title"
      maxFontSizeMultiplier={1.2}
      style={small ? { fontSize: 34, lineHeight: 38 } : { fontSize: 44, lineHeight: 48 }}
    >
      {children}
    </AmaniText>
  );
}
