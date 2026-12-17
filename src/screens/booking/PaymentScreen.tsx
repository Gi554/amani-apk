import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  formatPrice,
  Icon,
  Notice,
  PurseIllustration,
  Screen,
  TextField,
  TextLink,
  Thumb,
  TopBar,
} from '../../components';
import { sizes, spacing } from '../../theme';
import { moment } from './format';
import { NetworkTiles } from './NetworkTiles';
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
  'Nous ne savons pas si la demande est partie. Ne payez pas une deuxième fois. Regardez d’abord vos messages Mobile Money et vos paiements.';

export interface PaymentScreenProps {
  professionalName: string;
  /** Date ISO de la séance. */
  date: string | null;
  price: string;
  currency: string | null;
  onSubmit: (payment: { network: PaymentNetwork; phone: string }) => void;
  /** La demande de rendez-vous existe déjà : on peut régler plus tard depuis l'agenda. */
  onLater: () => void;
  /** Ouvre « Vos paiements » quand on ne sait pas si la demande est partie. */
  onHistory?: () => void;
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
  onHistory,
  onBack,
  submitting = false,
  error,
}: PaymentScreenProps) {
  const { width, fontScale } = useWindowDimensions();
  /** Petit écran ou texte agrandi : le dessin laisse la place au montant. */
  const narrow = width / fontScale < 340;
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
      <Band color="mango" top>
        <TopBar onBack={onBack} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <AmaniText variant="label">Votre séance</AmaniText>
            <AmaniText>avec {professionalName}</AmaniText>
            {date ? <AmaniText>{moment(date)}</AmaniText> : null}
          </View>
          <PurseIllustration width={narrow ? 104 : 148} />
        </View>
        <AmaniText
          variant="figure"
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1}
          style={{ marginTop: spacing.sm }}
        >
          {amount}
        </AmaniText>
      </Band>
      <Band bottom>
        <AmaniText variant="heading" style={{ marginBottom: spacing.sm }}>
          Payer avec
        </AmaniText>
        <NetworkTiles selected={network} onSelect={setNetwork} />
        <View style={{ height: spacing.lg }} />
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
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            marginBottom: spacing.lg,
          }}
        >
          <Thumb size={sizes.touch}>
            <Icon name="lock" />
          </Thumb>
          <AmaniText style={{ flex: 1 }}>
            Vous validerez sur votre téléphone, avec votre code secret. Amani ne vous le demande
            jamais.
          </AmaniText>
        </View>
        {error && error !== 'invalid-phone' ? (
          <Notice message={messages[error] ?? UNKNOWN} />
        ) : null}
        {blocked ? (
          <>
            {unknown && onHistory ? (
              <Button
                label="Voir mes paiements"
                onPress={onHistory}
                style={{ marginBottom: spacing.sm }}
              />
            ) : null}
            <Button
              label="Voir mon agenda"
              variant={unknown && onHistory ? 'outline' : 'primary'}
              onPress={onLater}
            />
          </>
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
