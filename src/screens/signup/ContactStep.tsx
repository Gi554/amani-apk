import { useRef, useState, type ComponentRef } from 'react';
import { View, type TextInput } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Notice,
  Screen,
  TextField,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import { STEP_COUNT, type SignupErrorReason, type StepProps } from './types';

export interface ContactStepProps extends StepProps {
  submitting: boolean;
  error: SignupErrorReason | null;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
}

const generalErrors: Partial<Record<string, string>> = {
  'invalid-fields':
    'Une information n’a pas été acceptée. Cet e-mail ou ce numéro a peut-être déjà un compte.',
  'rate-limited': 'Plusieurs essais de suite. Attendez une minute, puis réessayez.',
  'signup-unavailable':
    'Inscription impossible pour le moment. Vérifiez votre réseau, puis réessayez.',
};
const PASSWORD_HINT = 'Huit caractères au moins, pas seulement des chiffres.';

export function ContactStep({
  draft,
  onChange,
  onNext,
  onBack,
  submitting,
  error,
  onOpenTerms,
  onOpenPrivacy,
}: ContactStepProps) {
  const [checked, setChecked] = useState(false);
  const phoneInput = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const { email, phone, password } = draft;
  const missing = { email: !email.includes('@'), phone: !phone.trim(), password: password.length < 8 };

  const submit = () => {
    setChecked(true);
    if (submitting || missing.email || missing.phone || missing.password) return;
    onNext();
  };
  const fieldError = error === 'invalid-phone' || error === 'invalid-password';

  return (
    <Screen>
      <Band color="sky" top grow>
        <TopBar onBack={onBack} caption={`3 sur ${STEP_COUNT}`} />
        <View style={{ flexGrow: 1, minHeight: spacing.md }} />
        <AmaniText variant="title">De quoi vous retrouver</AmaniText>
        <AmaniText style={{ marginTop: spacing.sm }}>
          Pour vous connecter et récupérer votre compte.
        </AmaniText>
      </Band>
      <Band bottom>
        <TextField
          label="E-mail"
          value={email}
          onChangeText={(value) => onChange({ email: value })}
          error={checked && missing.email ? 'Indiquez une adresse e-mail complète.' : undefined}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => phoneInput.current?.focus()}
        />
        <TextField
          ref={phoneInput}
          label="Téléphone"
          value={phone}
          onChangeText={(value) => onChange({ phone: value })}
          hint="Avec l’indicatif du pays, par exemple +229."
          error={
            (checked && missing.phone) || error === 'invalid-phone'
              ? 'Commencez par l’indicatif du pays, par exemple +229.'
              : undefined
          }
          keyboardType="phone-pad"
          autoComplete="tel"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordInput.current?.focus()}
        />
        <TextField
          ref={passwordInput}
          password
          label="Mot de passe"
          value={password}
          onChangeText={(value) => onChange({ password: value })}
          hint={PASSWORD_HINT}
          error={
            (checked && missing.password) || error === 'invalid-password' ? PASSWORD_HINT : undefined
          }
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          returnKeyType="done"
          onSubmitEditing={submit}
        />
        {error && !fieldError ? (
          <Notice
            message={
              generalErrors[error] ??
              'Quelque chose n’a pas marché de notre côté. Réessayez dans un instant.'
            }
          />
        ) : null}
        <Button label="Recevoir mon code" onPress={submit} loading={submitting} />
        <AmaniText variant="caption" color="inkMuted" style={{ marginTop: spacing.md }}>
          En créant un compte, vous acceptez les conditions d’utilisation et la politique de
          confidentialité.
        </AmaniText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg }}>
          <TextLink label="Conditions" onPress={onOpenTerms} />
          <TextLink label="Confidentialité" onPress={onOpenPrivacy} />
        </View>
      </Band>
    </Screen>
  );
}
