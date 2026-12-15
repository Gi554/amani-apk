import { View } from 'react-native';
import {
  AmaniMark,
  AmaniText,
  Band,
  Button,
  HelpButton,
  LoadingMark,
  Notice,
  Screen,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

export interface LockScreenProps {
  /** Demande l'empreinte ou le code du téléphone. */
  onUnlock: () => void;
  /** Vérification en cours. */
  busy?: boolean;
  /** Réglages de l'appareil en cours de lecture : rien à déverrouiller pour l'instant. */
  loading?: boolean;
  error?: string | null;
  /** Présent si les réglages n'ont pas pu être lus. Remplace alors le déverrouillage. */
  onRetry?: () => void;
  /** Ouvre l'aide sans déverrouiller. Cette aide ne doit montrer aucune donnée personnelle. */
  onHelp?: () => void;
}

/** Ne montre ni nom, ni rendez-vous, ni message : d'autres yeux peuvent voir cet écran. */
export function LockScreen({
  onUnlock,
  busy = false,
  loading = false,
  error,
  onRetry,
  onHelp,
}: LockScreenProps) {
  return (
    <Screen animated={false}>
      <Band color="lilac" top bottom grow>
        <TopBar right={onHelp ? <HelpButton onPress={onHelp} /> : undefined} />
        <View
          style={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: spacing.lg,
          }}
        >
          {loading ? (
            <LoadingMark label="Ouverture" width={160} />
          ) : (
            <AmaniMark width={160} decorative />
          )}
        </View>
        {loading ? null : (
          <>
            <AmaniText variant="title" style={{ marginBottom: spacing.md }}>
              {onRetry ? 'L’ouverture a échoué.' : 'C’est fermé à clé.'}
            </AmaniText>
            {error ? <Notice message={error} /> : null}
            {onRetry ? (
              <Button label="Réessayer" onPress={onRetry} loading={busy} />
            ) : (
              <Button label="Déverrouiller" icon="lock" onPress={onUnlock} loading={busy} />
            )}
          </>
        )}
      </Band>
    </Screen>
  );
}
