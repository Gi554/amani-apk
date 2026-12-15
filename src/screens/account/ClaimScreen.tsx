import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  ChoiceList,
  HelpButton,
  Notice,
  Screen,
  Sheet,
  SummaryList,
  TextField,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

const paymentReasons = [
  'J’ai payé, mais rien n’est confirmé',
  'J’ai payé deux fois',
  'La séance n’a pas eu lieu',
  'Le montant n’est pas celui annoncé',
  'Je demande un remboursement',
  'Autre chose',
] as const;
const serviceReasons = [
  'Le comportement d’une personne',
  'Une séance',
  'Un paiement',
  'Mes données ou mon compte',
  'Autre chose',
] as const;

export type ClaimReason = (typeof paymentReasons)[number] | (typeof serviceReasons)[number];

export interface ClaimValues {
  reason: ClaimReason;
  message: string;
  /** Adresse où l'équipe répondra. */
  email: string;
  /** Référence du paiement concerné. */
  reference: string | null;
}

/**
 * `sent` : le serveur a tout confirmé.
 * `recorded` : le message est enregistré, mais l'équipe n'a pas été prévenue par e-mail.
 */
export type ClaimResult = 'sent' | 'recorded' | 'failed';

export interface ClaimScreenProps {
  /** Absent : réclamation sans lien avec un paiement. */
  reference?: string | null;
  /** Nom transmis à l'équipe. */
  senderName: string;
  initialEmail?: string;
  onSend: (values: ClaimValues) => Promise<ClaimResult>;
  onBack: () => void;
  onHelp: () => void;
}

/** Le serveur demande au moins 10 caractères. */
const MIN_LENGTH = 10;
const MAX_LENGTH = 2000;
const emailLike = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Choisir le sujet, expliquer, relire ce qui part. Aucun délai de réponse n'est promis. */
export function ClaimScreen({
  reference = null,
  senderName,
  initialEmail = '',
  onSend,
  onBack,
  onHelp,
}: ClaimScreenProps) {
  const [step, setStep] = useState<'reason' | 'details'>('reason');
  const [reason, setReason] = useState<ClaimReason | null>(null);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState(initialEmail);
  const [checked, setChecked] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | ClaimResult>('idle');
  const sending = state === 'sending';
  const done = state === 'sent' || state === 'recorded';
  const written = message.trim() !== '';
  const guarded = !done && (sending || written || step === 'details');

  const back = () => {
    if (sending) return;
    if (!done && step === 'details') setStep('reason');
    else if (!done && written) setLeaving(true);
    else onBack();
  };

  useEffect(() => {
    if (!guarded) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sending) return true;
      if (step === 'details') setStep('reason');
      else setLeaving(true);
      return true;
    });
    return () => subscription.remove();
  }, [guarded, sending, step]);

  const messageError =
    message.trim().length < MIN_LENGTH ? 'Quelques mots de plus nous aideront à comprendre.' : undefined;
  const emailError = emailLike.test(email.trim()) ? undefined : 'Vérifiez cette adresse e-mail.';

  const send = async () => {
    if (!reason || sending) return;
    setChecked(true);
    if (messageError || emailError) return;
    setState('sending');
    setState(
      await onSend({ reason, message: message.trim(), email: email.trim(), reference }).catch(
        () => 'failed' as const,
      ),
    );
  };

  if (done) {
    return (
      <Screen>
        <Band color="palm" top grow>
          <TopBar onBack={onBack} right={<HelpButton onPress={onHelp} />} />
          <View style={{ flexGrow: 1 }} />
          <AmaniText variant="title" accessibilityLiveRegion="polite">
            {state === 'sent' ? 'Votre réclamation est envoyée.' : 'Votre réclamation est enregistrée.'}
          </AmaniText>
        </Band>
        <Band bottom style={{ gap: spacing.md }}>
          <AmaniText>
            {state === 'sent'
              ? `L’équipe Amani pourra vous répondre à ${email.trim()}.`
              : 'L’e-mail qui prévient l’équipe n’est pas parti. Inutile d’envoyer la même réclamation une deuxième fois.'}
          </AmaniText>
          {reference ? <SummaryList items={[{ label: 'Référence', value: reference }]} /> : null}
          <Button label="Fermer" onPress={onBack} />
        </Band>
      </Screen>
    );
  }

  const bar = <TopBar onBack={back} right={<HelpButton onPress={onHelp} />} />;

  if (step === 'reason') {
    const reasons: readonly ClaimReason[] = reference ? paymentReasons : serviceReasons;
    return (
      <Screen>
        <Band color="sky" top>
          {bar}
          <AmaniText variant="title" style={{ marginTop: spacing.lg }}>
            Qu’est-ce qui s’est mal passé ?
          </AmaniText>
          {reference ? <AmaniText>{`Paiement ${reference}`}</AmaniText> : null}
        </Band>
        <Band bottom grow>
          <ChoiceList
            accessibilityLabel="Sujet de la réclamation"
            options={reasons.map((value) => ({ value, label: value }))}
            selected={reason}
            onSelect={setReason}
          />
          <Button
            label="Continuer"
            onPress={() => setStep('details')}
            disabled={!reason}
            style={{ marginTop: spacing.md }}
          />
        </Band>
        <Sheet visible={leaving} title="Quitter sans envoyer ?" onClose={() => setLeaving(false)}>
          <AmaniText style={{ marginBottom: spacing.md }}>
            Ce que vous avez écrit sera perdu.
          </AmaniText>
          <Button label="Continuer ma réclamation" onPress={() => setLeaving(false)} />
          <TextLink align="center" label="Quitter sans envoyer" onPress={onBack} />
        </Sheet>
      </Screen>
    );
  }

  return (
    <Screen>
      <Band color="sky" top>
        {bar}
        <AmaniText variant="title" style={{ marginTop: spacing.lg }}>
          Racontez-nous
        </AmaniText>
        <AmaniText>{reason}</AmaniText>
      </Band>
      <Band bottom grow>
        <TextField
          label="Ce qui s’est passé"
          multiline
          value={message}
          onChangeText={setMessage}
          maxLength={MAX_LENGTH}
          disabled={sending}
          hint="Inutile de parler de votre santé ni de donner un code ou un mot de passe."
          error={checked ? messageError : undefined}
        />
        <TextField
          label="Votre adresse e-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          disabled={sending}
          hint="Pour recevoir la réponse"
          error={checked ? emailError : undefined}
        />
        <AmaniText style={{ marginBottom: spacing.md }}>
          {`L’équipe recevra ce message, votre adresse e-mail et le nom « ${senderName} »${
            reference ? `, avec la référence ${reference}` : ''
          }.`}
        </AmaniText>
        {state === 'failed' ? (
          <Notice message="L’envoi n’est pas confirmé. Votre texte est toujours ici." />
        ) : null}
        <Button label="Envoyer la réclamation" onPress={send} loading={sending} />
      </Band>
    </Screen>
  );
}
