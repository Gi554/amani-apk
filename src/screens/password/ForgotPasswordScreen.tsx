import { useState } from 'react';
import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  KnotIllustration,
  Notice,
  Screen,
  TextField,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import { passwordErrorMessage, type PasswordErrorReason } from './messages';

export interface ForgotPasswordScreenProps {
  onSubmit: (email: string) => void;
  onBack: () => void;
  initialEmail?: string;
  submitting?: boolean;
  error?: PasswordErrorReason | null;
}

export function ForgotPasswordScreen({
  onSubmit,
  onBack,
  initialEmail = '',
  submitting = false,
  error,
}: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState(initialEmail);
  const [checked, setChecked] = useState(false);
  const missing = !email.includes('@');
  const submit = () => {
    setChecked(true);
    if (!missing && !submitting) onSubmit(email.trim());
  };

  return (
    <Screen>
      <Band color="lavender" top bottom grow>
        <TopBar onBack={onBack} />
        <View
          style={{ flexGrow: 1, justifyContent: 'center', marginHorizontal: -spacing.gutter }}
        >
          <KnotIllustration />
        </View>
        <AmaniText variant="title">Ça arrive. On démêle.</AmaniText>
        <AmaniText style={{ marginTop: spacing.sm, marginBottom: spacing.md }}>
          Dites-nous où envoyer un code. Vous choisirez ensuite un nouveau mot de passe.
        </AmaniText>
        <TextField
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          error={checked && missing ? 'Indiquez une adresse e-mail complète.' : undefined}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          returnKeyType="send"
          onSubmitEditing={submit}
        />
        {error ? <Notice message={passwordErrorMessage(error)} /> : null}
        <Button label="Envoyer le code" onPress={submit} loading={submitting} />
      </Band>
    </Screen>
  );
}
