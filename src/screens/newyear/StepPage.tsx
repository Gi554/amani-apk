import type { ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { Band, Screen } from '../../components';
import { spacing } from '../../theme';

/** En dessous, des boutons fixes cacheraient ce qu'il y a à choisir. */
const ROOM = 480;

export interface StepPageProps {
  /** Fond de la zone des boutons. */
  color: 'night' | 'paper';
  actions: ReactNode;
  children: ReactNode;
}

/**
 * Page d'une étape d'arrivée 2027. Les boutons restent en bas de l'écran, ou suivent le contenu
 * quand le texte est très grand. Pas de guirlande : chaque étape a sa propre lumière.
 */
export function StepPage({ color, actions, children }: StepPageProps) {
  const { height, fontScale } = useWindowDimensions();
  const fixed = height / fontScale >= ROOM;
  const buttons = (
    <Band color={color} bottom style={{ paddingTop: spacing.sm, paddingBottom: spacing.xs }}>
      {actions}
    </Band>
  );
  return (
    <Screen plain darkTop footer={fixed ? buttons : undefined}>
      {children}
      {fixed ? null : buttons}
    </Screen>
  );
}
