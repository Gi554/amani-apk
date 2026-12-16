import { useRef, useState, type ComponentRef } from 'react';
import { View, type TextInput } from 'react-native';
import {
  AmaniMark,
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
import { loginErrorMessage, type LoginErrorReason } from './messages';

export interface LoginValues {
  email: string;
  password: string;
}

export interface LoginScreenProps {
  onSubmit: (values: LoginValues) => void;
  onForgotPassword: (email: string) => void;
  onCreateAccount: () => void;
  onBack?: () => void;
  initialEmail?: string;
  submitting?: boolean;
  error?: LoginErrorReason | null;
}

/** Le mot de passe reste dans cet écran et disparaît avec lui. */
export function LoginScreen({
  onSubmit,
  onForgotPassword,
  onCreateAccount,
  onBack,
  initialEmail = '',
  submitting = false,
  error,
}: LoginScreenProps) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [checked, setChecked] = useState(false);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);

  const submit = () => {
    setChecked(true);
    if (submitting || !email.trim() || !password) return;
    onSubmit({ email: email.trim(), password });
  };

  return (
    <Screen backdrop="formes">
      <Band top grow>
        <TopBar onBack={onBack} />
        <View
          style={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingBottom: spacing.md,
          }}
        >
          <AmaniMark width={190} decorative />
        </View>
        <AmaniText variant="title">Vous revoilà.</AmaniText>
      </Band>
      <Band bottom>
        <TextField
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          error={checked && !email.trim() ? 'Indiquez votre e-mail.' : undefined}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordInput.current?.focus()}
        />
        <TextField
          ref={passwordInput}
          password
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          error={checked && !password ? 'Indiquez votre mot de passe.' : undefined}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        {error ? <Notice message={loginErrorMessage(error)} /> : null}
        <Button label="Continuer" onPress={submit} loading={submitting} />
        <TextLink
          align="center"
          label="J’ai oublié mon mot de passe"
          onPress={() => onForgotPassword(email.trim())}
        />
        <TextLink align="center" label="Créer un compte" onPress={onCreateAccount} />
      </Band>
    </Screen>
  );
}
