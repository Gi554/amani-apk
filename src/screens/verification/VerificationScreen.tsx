import { useState } from 'react';
import { View } from 'react-native';
import { AmaniText, Band, Button, Notice, Screen, TextField, TopBar } from '../../components';
import { spacing } from '../../theme';
import { ResendCode } from './ResendCode';

/** Mêmes valeurs que `OtpChallenge.purpose`. */
export type VerificationPurpose = 'LOGIN_2FA' | 'ACCOUNT_VERIFICATION';

/** Motifs d'échec de la vérification. Toute autre valeur donne un message général. */
export type VerificationErrorReason =
  | 'invalid-code'
  | 'access-denied'
  | 'rate-limited'
  | 'unavailable'
  | 'unexpected-response';

export interface VerificationScreenProps {
  email: string;
  purpose: VerificationPurpose;
  /** Reçoit six chiffres, sans espace. */
  onSubmit: (code: string) => void;
  onBack: () => void;
  /** Sans cette fonction, l'envoi d'un nouveau code n'est pas proposé. */
  onResend?: () => void;
  resendCooldown?: number;
  submitting?: boolean;
  error?: VerificationErrorReason | null;
}

const CODE_LENGTH = 6;
const messages: Partial<Record<string, string>> = {
  'invalid-code': 'Ce code ne correspond pas, ou il a expiré.',
  'access-denied': 'Ce compte ne peut pas se connecter ici. Contactez l’équipe Amani.',
  'rate-limited': 'Plusieurs essais de suite. Attendez une minute, puis réessayez.',
  unavailable: 'Vérification impossible pour le moment. Vérifiez votre réseau, puis réessayez.',
};

export function VerificationScreen({
  email,
  purpose,
  onSubmit,
  onBack,
  onResend,
  resendCooldown,
  submitting = false,
  error,
}: VerificationScreenProps) {
  const [code, setCode] = useState('');
  const complete = code.length === CODE_LENGTH;
  const submit = () => {
    if (complete && !submitting) onSubmit(code);
  };
  const signup = purpose === 'ACCOUNT_VERIFICATION';

  return (
    <Screen backdrop="formes">
      <Band top>
        <TopBar onBack={onBack} caption={signup ? '4 sur 4' : undefined} />
        <AmaniText variant="title">Votre code à six chiffres</AmaniText>
        <AmaniText style={{ marginTop: spacing.sm }}>
          {signup
            ? `Envoyé à ${email} pour activer votre compte.`
            : `Envoyé à ${email}. Il protège votre compte à chaque connexion.`}
        </AmaniText>
      </Band>
      <Band bottom grow>
        <TextField
          look="code"
          label="Code"
          value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, CODE_LENGTH))}
          hint="Valable 10 minutes. Pensez aux courriers indésirables."
          error={error === 'invalid-code' ? messages['invalid-code'] : undefined}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          autoFocus
          returnKeyType="done"
          onSubmitEditing={submit}
        />
        {error && error !== 'invalid-code' ? (
          <Notice
            message={
              messages[error] ??
              'Quelque chose n’a pas marché de notre côté. Réessayez dans un instant.'
            }
          />
        ) : null}
        <Button label="Vérifier" onPress={submit} disabled={!complete} loading={submitting} />
        {onResend ? (
          <View style={{ marginTop: spacing.sm }}>
            <ResendCode disabled={submitting} onResend={onResend} cooldown={resendCooldown} />
          </View>
        ) : null}
      </Band>
    </Screen>
  );
}
