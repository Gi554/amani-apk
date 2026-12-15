import { useState } from 'react';
import {
  AmaniText,
  Band,
  Button,
  Notice,
  Screen,
  Sheet,
  TextField,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

export interface DataScreenProps {
  onExport: () => void;
  exporting?: boolean;
  exportError?: string | null;
  /** Le serveur exige le mot de passe. L'effacement est définitif. */
  onDelete: (password: string) => void;
  deleting?: boolean;
  deleteError?: 'wrong-password' | 'unavailable' | null;
  onBack: () => void;
}

export function DataScreen({
  onExport,
  exporting = false,
  exportError,
  onDelete,
  deleting = false,
  deleteError,
  onBack,
}: DataScreenProps) {
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState('');
  const close = () => {
    if (deleting) return;
    setConfirming(false);
    setPassword('');
  };
  return (
    <Screen>
      <Band color="palm" top grow>
        <TopBar onBack={onBack} />
        <AmaniText variant="title" style={{ marginTop: 'auto' }}>
          Ce qui est à vous peut partir avec vous.
        </AmaniText>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        <AmaniText variant="heading">Emporter</AmaniText>
        <AmaniText>
          Profil, carnet, questionnaires, séances et messages envoyés, dans un fichier. Il contient
          des informations sensibles : gardez-le en lieu sûr.
        </AmaniText>
        {exportError ? <Notice message={exportError} /> : null}
        <Button
          label="Recevoir une copie"
          variant="outline"
          onPress={onExport}
          loading={exporting}
        />
        <AmaniText variant="heading" style={{ marginTop: spacing.lg }}>
          Effacer mon compte
        </AmaniText>
        <AmaniText>
          Carnet, questionnaires, messages envoyés et notifications sont détruits. Les séances
          passées restent dans le dossier du spécialiste, sans votre identité.
        </AmaniText>
        <Button
          label="Effacer mon compte"
          variant="outline"
          disabled={exporting} onPress={() => setConfirming(true)}
        />
      </Band>
      <Sheet visible={confirming} title="Effacer votre compte ?" onClose={close}>
        <AmaniText style={{ marginBottom: spacing.md }}>
          C’est définitif : personne ne pourra retrouver votre carnet ni vos messages, même l’équipe
          Amani.
        </AmaniText>
        <TextField
          password
          label="Votre mot de passe"
          value={password}
          onChangeText={setPassword}
          error={deleteError === 'wrong-password' ? 'Ce mot de passe ne correspond pas.' : undefined}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
        />
        {deleteError === 'unavailable' ? (
          <Notice message="Effacement non confirmé. Vérifiez votre accès avant de réessayer." />
        ) : null}
        <Button
          label="Effacer définitivement"
          onPress={() => onDelete(password)}
          disabled={!password || deleting}
          loading={deleting}
        />
        <TextLink align="center" label="Garder mon compte" onPress={close} disabled={deleting} />
      </Sheet>
    </Screen>
  );
}
