import type { ReactNode } from 'react';
import { View } from 'react-native';
import { spacing, type BandColor } from '../../theme';
import { HelpButton } from '../actions/HelpButton';
import { Band } from '../layout/Band';
import { Screen } from '../layout/Screen';
import { TopBar } from '../layout/TopBar';
import { LoadingMark } from './LoadingMark';
import { Notice } from './Notice';

export interface PageStatusProps {
  /** Ce qui se charge, annoncé par le lecteur d'écran : « Chargement de votre profil ». */
  label: string;
  /** Couleur du haut de l'écran attendu, pour éviter un changement brusque. */
  color?: BandColor;
  error?: string | null;
  onRetry?: () => void;
  onBack?: () => void;
  onHelp?: () => void;
  /** Action possible même sans les données, par exemple se déconnecter. */
  children?: ReactNode;
}

/** Page entière en attente, ou en échec, tant que l'écran n'a pas ses données. */
export function PageStatus({
  label,
  color = 'paper',
  error,
  onRetry,
  onBack,
  onHelp,
  children,
}: PageStatusProps) {
  return (
    <Screen animated={false}>
      <Band color={color} top bottom grow>
        <TopBar onBack={onBack} right={onHelp ? <HelpButton onPress={onHelp} /> : undefined} />
        <View style={{ flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.lg }}>
          {error ? (
            <Notice
              message={error}
              action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
            />
          ) : (
            <LoadingMark label={label} />
          )}
        </View>
        {children}
      </Band>
    </Screen>
  );
}
