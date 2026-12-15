import { AmaniText, Band, Button, Screen, TextLink, TopBar } from '../../components';
import { spacing } from '../../theme';

export interface UnlockScreenProps {
  name: string;
  /** Prix déjà mis en forme. Sans lui, seule la séance est proposée. */
  price: string | null;
  days?: number;
  onBook: () => void;
  onPay?: () => void;
  onHelp: () => void;
  onBack: () => void;
  busy?: boolean;
}

export function UnlockScreen({
  name,
  price,
  days = 30,
  onBook,
  onPay,
  onHelp,
  onBack,
  busy = false,
}: UnlockScreenProps) {
  const payable = price && onPay;
  return (
    <Screen>
      <Band color="mango" top grow>
        <TopBar onBack={onBack} />
        <AmaniText variant="title" style={{ marginTop: 'auto' }}>
          {payable ? 'Deux façons de continuer' : 'Continuer la conversation'}
        </AmaniText>
      </Band>
      <Band style={{ gap: spacing.sm }}>
        <AmaniText variant="heading">Réserver une séance</AmaniText>
        <AmaniText>
          Une fois la séance réglée et confirmée, les messages et les appels sont inclus pendant{' '}
          {String(days)} jours.
        </AmaniText>
        <Button label="Choisir un moment" onPress={onBook} disabled={busy} />
        {payable ? (
          <>
            <AmaniText variant="heading" style={{ marginTop: spacing.md }}>
              Seulement les messages
            </AmaniText>
            <AmaniText>
              {`${days} jours avec ${name} pour ${price}. Pas de renouvellement automatique.`}
            </AmaniText>
            <Button label="Ouvrir la messagerie" variant="outline" onPress={onPay} loading={busy} />
          </>
        ) : null}
      </Band>
      <Band color="palm" bottom>
        <AmaniText variant="heading">Ça ne peut pas attendre ?</AmaniText>
        <AmaniText>L’aide urgente reste gratuite, quel que soit votre quota.</AmaniText>
        <TextLink label="Ouvrir l’aide" onPress={onHelp} />
      </Band>
    </Screen>
  );
}
