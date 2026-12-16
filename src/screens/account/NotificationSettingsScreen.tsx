import type {PushControl} from '../../navigation/usePush';
import {
  AmaniText,
  Band,
  Divided,
  LoadingMark,
  Notice,
  Screen,
  SwitchRow,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

/** Préférences du serveur réellement utiles au patient. */
export interface NotificationPreferences {
  /** `appointment_updates` */
  appointmentUpdates: boolean;
  /** `appointment_reminders` */
  appointmentReminders: boolean;
  /** `message_notifications_enabled` */
  messages: boolean;
  /** `emotional_checkin_reminders_enabled` */
  journalReminders: boolean;
  /** `email_enabled` */
  email: boolean;
}

const rows: readonly { key: keyof NotificationPreferences; label: string; description?: string }[] =
  [
    { key: 'appointmentUpdates', label: 'Rendez-vous confirmé, déplacé ou annulé' },
    { key: 'appointmentReminders', label: 'Rappel avant un rendez-vous' },
    { key: 'messages', label: 'Nouveaux messages' },
    {
      key: 'journalReminders',
      label: 'Rappel du carnet',
      description: 'Le carnet n’attend rien de vous',
    },
    {
      key: 'email',
      label: 'Recevoir aussi par e-mail',
      description: 'Pensez à qui peut lire votre boîte',
    },
  ];

export interface NotificationSettingsScreenProps {
  pushControl?: PushControl;
  preferences: NotificationPreferences | null;
  onChange: (patch: Partial<NotificationPreferences>) => void;
  onBack: () => void;
  saving?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function NotificationSettingsScreen({
  preferences,
  onChange,
  onBack,
  pushControl,
  saving = false,
  error,
  onRetry,
}: NotificationSettingsScreenProps) {
  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar onBack={onBack} />
        <AmaniText variant="title" style={{ marginTop: spacing.xl }}>
          Seulement ce qui vous est utile
        </AmaniText>
      </Band>
      <Band bottom grow>
        {error ? (
          <Notice
            message={error}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        ) : null}
        {pushControl?.state === 'unknown' ? (
          <Notice message="État des notifications Android inconnu." action={{label:'Désactiver sur ce téléphone',onPress:()=>pushControl.change(false)}} />
        ) : pushControl ? (
          <SwitchRow label="Notifications sur ce téléphone"
            description={pushControl.state === 'denied'
              ? 'Vérifiez les autorisations dans les paramètres Android.'
              : 'Pour les appels et les rappels, même quand Amani est fermée.'}
            value={pushControl.state === 'on'}
            disabled={saving || pushControl.state === 'busy'}
            onChange={pushControl.change} />
        ) : null}
        {preferences ? (
          <Divided>
            {rows.map(({ key, label, description }) => (
              <SwitchRow
                key={key}
                label={label}
                description={description}
                value={preferences[key]}
                onChange={(value) => onChange({ [key]: value })}
                disabled={saving}
              />
            ))}
          </Divided>
        ) : error ? null : (
          <LoadingMark label="Chargement de vos choix" />
        )}
      </Band>
    </Screen>
  );
}
