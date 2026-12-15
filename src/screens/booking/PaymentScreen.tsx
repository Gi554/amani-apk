import { useState } from 'react';
import {
  AmaniText,
  Band,
  Button,
  ChipGroup,
  formatPrice,
  Notice,
  Screen,
  TextField,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import { moment } from './format';
import type { PaymentNetwork } from './types';

/** Motifs d'échec du service de paiement. Toute autre valeur donne un message général. */
export type PaymentErrorReason =
  | 'invalid-phone'
  | 'invalid-payment'
  | 'payment-in-progress'
  | 'already-paid'
  | 'check-payment-history'
  | 'payment-failed';

const messages: Partial<Record<string, string>> = {
  'invalid-payment': 'Ce moyen de paiement n’est pas disponible. Choisissez-en un autre.',
  'payment-in-progress': 'Une demande est déjà en cours. Regardez votre téléphone.',
  'already-paid': 'Cette séance est déjà réglée. Vous n’avez rien d’autre à payer.',
  'payment-failed': 'Le paiement a été refusé. Rien n’a été débité par Amani. Vous pouvez réessayer.',
};
/** L'état du paiement est inconnu : il ne faut surtout pas inciter à payer une deuxième fois. */
const UNKNOWN =
  'Nous ne savons pas si la demande est partie. Regardez vos messages Mobile Money et votre agenda avant de recommencer.';

const networks: readonly { value: PaymentNetwork; label: string }[] = [
  { value: 'mtn', label: 'MTN MoMo' },
  { value: 'moov', label: 'Moov Money' },
  { value: 'celtiis_bj', label: 'Celtiis' },
];

export interface PaymentScreenProps {
  professionalName: string;
  /** Date ISO de la séance. */
  date: string | null;
  price: string;
  currency: string | null;
  onSubmit: (payment: { network: PaymentNetwork; phone: string }) => void;
  /** La demande de rendez-vous existe déjà : on peut régler plus tard depuis l'agenda. */
  onLater: () => void;
  onBack: () => void;
  submitting?: boolean;
  error?: PaymentErrorReason | null;
}

export function PaymentScreen({
  professionalName,
  date,
  price,
  currency,
  onSubmit,
  onLater,
  onBack,
  submitting = false,
  error,
}: PaymentScreenProps) {
  const [network, setNetwork] = useState<PaymentNetwork>('mtn');
  const [phone, setPhone] = useState('');
  const [checked, setChecked] = useState(false);
  const amount = formatPrice(price, currency);
  const missing = !phone.trim();
  const paid = error === 'already-paid';
  const unknown = Boolean(error) && error !== 'invalid-phone' && !messages[error ?? ''];
  // Payée, ou peut-être payée : le bouton disparaît pour éviter un double paiement.
  const blocked = paid || unknown;
  const submit = () => {
    setChecked(true);
    if (!missing && !submitting && !blocked) onSubmit({ network, phone: phone.trim() });
  };

  return (
    <Screen>
      <Band color="mango" top grow>
        <TopBar onBack={onBack} />
        <AmaniText style={{ marginTop: 'auto' }}>
          {[professionalName, date ? moment(date) : null].filter(Boolean).join('. ')}
        </AmaniText>
        <AmaniText variant="figure" numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1}>
          {amount}
        </AmaniText>
      </Band>
      <Band bottom>
        <AmaniText variant="label" style={{ marginBottom: spacing.xs }}>
          Payer avec
        </AmaniText>
        <ChipGroup
          accessibilityLabel="Moyen de paiement"
          options={networks}
          selected={[network]}
          onToggle={setNetwork}
        />
        <AmaniText style={{ marginTop: spacing.md, marginBottom: spacing.md }}>
          Vous validerez sur votre téléphone, avec votre code secret. Amani ne vous le demande
          jamais.
        </AmaniText>
        <TextField
          label="Numéro Mobile Money"
          value={phone}
          onChangeText={setPhone}
          hint="Dix chiffres commençant par 01."
          error={
            (checked && missing) || error === 'invalid-phone'
              ? 'Entrez dix chiffres commençant par 01.'
              : undefined
          }
          keyboardType="phone-pad"
          autoComplete="tel"
          returnKeyType="done"
          onSubmitEditing={submit}
        />
        {error && error !== 'invalid-phone' ? (
          <Notice message={messages[error] ?? UNKNOWN} />
        ) : null}
        {blocked ? (
          <Button label="Voir mon agenda" onPress={onLater} />
        ) : (
          <>
            <Button label={`Payer ${amount}`} onPress={submit} loading={submitting} />
            <TextLink
              align="center"
              label="Payer plus tard"
              onPress={onLater}
              disabled={submitting}
            />
          </>
        )}
      </Band>
    </Screen>
  );
}
