import { useState } from 'react';
import { View } from 'react-native';
import { AmaniText, Button, ChoiceList, Notice, Sheet, TextLink } from '../../components';
import { spacing } from '../../theme';

/** Le serveur refuse un signalement sans motif. Ces textes lui sont envoyés tels quels. */
export const reportReasons = [
  { value: 'Propos blessants ou menaces', label: 'Propos blessants ou menaces' },
  { value: 'Demande d’argent ou de rencontre', label: 'Demande d’argent ou de rencontre' },
  { value: 'Informations privées partagées', label: 'Informations privées partagées' },
  { value: 'Quelqu’un semble en danger', label: 'Quelqu’un semble en danger' },
  { value: 'Autre chose', label: 'Autre chose' },
] as const;

export type ReportReason = (typeof reportReasons)[number]['value'];

export interface ReportSheetProps {
  /** Vrai si le serveur a confirmé le signalement. */
  onSend: (reason: ReportReason) => Promise<boolean>;
  onHelp: () => void;
  onClose: () => void;
}

/** À monter pour un message précis, à démonter à la fermeture. */
export function ReportSheet({ onSend, onHelp, onClose }: ReportSheetProps) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'failed' | 'sent'>('idle');
  const sending = state === 'sending';
  const close = () => {
    if (!sending) onClose();
  };

  const send = async () => {
    if (!reason || sending) return;
    setState('sending');
    setState((await onSend(reason).catch(() => false)) ? 'sent' : 'failed');
  };

  // Un signalement n'est lu qu'après coup : il ne remplace jamais l'aide.
  const danger =
    reason === 'Quelqu’un semble en danger' ? (
      <View accessibilityLiveRegion="polite" style={{ gap: spacing.sm, marginVertical: spacing.sm }}>
        <AmaniText>
          Un signalement n’est pas lu tout de suite. En cas de danger, n’attendez pas.
        </AmaniText>
        <Button
          label="Ouvrir l’aide maintenant"
          variant="help"
          disabled={sending}
          onPress={() => {
            onClose();
            onHelp();
          }}
        />
      </View>
    ) : null;

  if (state === 'sent') {
    return (
      <Sheet visible title="Signalement envoyé" onClose={onClose}>
        <AmaniText style={{ marginBottom: spacing.md }}>
          L’équipe Amani pourra lire ce message pour vérifier ce qui s’est passé.
        </AmaniText>
        {danger}
        <Button label="Revenir à la conversation" variant="outline" onPress={onClose} />
      </Sheet>
    );
  }

  return (
    <Sheet visible title="Que se passe-t-il avec ce message ?" onClose={close}>
      <ChoiceList
        accessibilityLabel="Motif du signalement"
        options={reportReasons}
        selected={reason}
        onSelect={(value) => {
          if (!sending) setReason(value);
        }}
      />
      {danger}
      {state === 'failed' ? (
        <Notice message="Le signalement n’est pas confirmé. Vous pouvez réessayer." />
      ) : null}
      <View style={{ marginTop: spacing.sm }}>
        <Button label="Signaler" onPress={send} loading={sending} disabled={!reason} />
      </View>
      <TextLink align="center" label="Ne rien faire" onPress={close} disabled={sending} />
    </Sheet>
  );
}
