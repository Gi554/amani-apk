import { useRef, useState, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';
import { AmaniText, Band, Button, Notice, Screen, TextField, TextLink, TopBar } from '../../components';
import { spacing } from '../../theme';
import { passwordErrorMessage, type PasswordErrorReason } from './messages';

export interface NewPasswordValues {
  /** Six chiffres, sans espace. */
  code: string;
  password: string;
}

export interface NewPasswordScreenProps {
  email: string;
  onSubmit: (values: NewPasswordValues) => void;
  /** Revient à la demande de code, pour corriger l'e-mail ou en recevoir un autre. */
  onBack: () => void;
  submitting?: boolean;
  error?: PasswordErrorReason | null;
}

const PASSWORD_HINT = 'Huit caractères au moins, pas seulement des chiffres.';

export function NewPasswordScreen({
  email,
  onSubmit,
  onBack,
  submitting = false,
  error,
}: NewPasswordScreenProps) {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [checked, setChecked] = useState(false);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const codeMissing = code.length !== 6;
  const passwordMissing = password.length < 8;
  const submit = () => {
    setChecked(true);
    if (!codeMissing && !passwordMissing && !submitting) onSubmit({ code, password });
  };
  const fieldError = error === 'invalid-code' || error === 'invalid-password';

  return (
    <Screen>
      <Band color="lavender" top bottom grow>
        <TopBar onBack={onBack} />
        <AmaniText variant="title">Un nouveau mot de passe</AmaniText>
        <AmaniText style={{ marginTop: spacing.sm, marginBottom: spacing.lg }}>
          {`Si un compte existe pour ${email}, un code à six chiffres vient d’y être envoyé. Il est valable 10 minutes.`}
        </AmaniText>
        <TextField
          look="code"
          label="Code reçu"
          value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, 6))}
          error={
            (checked && codeMissing) || error === 'invalid-code'
              ? 'Entrez les six chiffres reçus par e-mail.'
              : undefined
          }
          keyboardType="number-pad"
          autoComplete="one-time-code"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordInput.current?.focus()}
        />
        <TextField
          ref={passwordInput}
          password
          label="Nouveau mot de passe"
          value={password}
          onChangeText={setPassword}
          hint={PASSWORD_HINT}
          error={
            (checked && passwordMissing) || error === 'invalid-password' ? PASSWORD_HINT : undefined
          }
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          returnKeyType="done"
          onSubmitEditing={submit}
        />
        {error && !fieldError ? <Notice message={passwordErrorMessage(error)} /> : null}
        <Button label="Enregistrer" onPress={submit} loading={submitting} />
        <TextLink align="center" label="Demander un autre code" onPress={onBack} />
      </Band>
    </Screen>
  );
}
