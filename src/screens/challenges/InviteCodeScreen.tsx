import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { AmaniText, Band, Button, HelpButton, Screen, TextField, TextLink, TopBar } from '../../components';
import { spacing } from '../../theme';
import { cowries } from './cowries';
import { cleanCode } from './invite';
import { InviteIllustration } from './InviteIllustration';

export interface InviteCodeScreenProps {
  /** Gain de bienvenue, versé après un premier défi. */
  reward: number;
  loading?: boolean;
  /** Par exemple « Ce code ne marche pas. Vérifiez-le, ou continuez sans. » */
  error?: string | null;
  /** Code en majuscules, sans espace. */
  onSubmit: (code: string) => void;
  onSkip: () => void;
  onBack: () => void;
  onHelp: () => void;
}

const MAX_LENGTH = 24;

/** Après l'inscription : la personne invitée saisit le code reçu. Facultatif. */
export function InviteCodeScreen({
  reward,
  loading = false,
  error,
  onSubmit,
  onSkip,
  onBack,
  onHelp,
}: InviteCodeScreenProps) {
  const [text, setText] = useState('');
  const { width, height, fontScale } = useWindowDimensions();
  const code = cleanCode(text);
  const small = height / fontScale < 700;
  const submit = () => {
    if (code && !loading) onSubmit(code);
  };
  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar onBack={onBack} right={<HelpButton onPress={onHelp} />} />
        {small ? null : (
          <View style={{ alignItems: 'center', paddingVertical: spacing.sm }}>
            <InviteIllustration width={Math.min(width - spacing.xxl, 300)} />
          </View>
        )}
        <AmaniText variant="title">Quelqu’un vous a invité ici ?</AmaniText>
      </Band>
      <Band bottom grow>
        <TextField
          label="Code d’invitation"
          value={text}
          onChangeText={setText}
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          maxLength={MAX_LENGTH}
          returnKeyType="done"
          onSubmitEditing={submit}
          disabled={loading}
          error={error ?? undefined}
          hint={`${cowries(reward)} de bienvenue, après votre premier défi.`}
        />
        <Button label="Utiliser ce code" disabled={!code} loading={loading} onPress={submit} />
        <TextLink label="Continuer sans code" align="center" onPress={onSkip} />
        <AmaniText color="inkMuted">
          La personne qui vous a invité ne saura pas que c’est vous.
        </AmaniText>
      </Band>
    </Screen>
  );
}
