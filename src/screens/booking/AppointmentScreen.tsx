import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  HelpButton,
  Notice,
  PersonPhoto,
  Screen,
  Sheet,
  SummaryList,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import { isActive, modeLabel, moment, statusLabel } from './format';
import type { Consultation } from './types';

export interface AppointmentScreenProps {
  consultation: Consultation;
  onBack: () => void;
  onHelp: () => void;
  /** Présent seulement quand la salle est ouverte. */
  onJoin?: () => void;
  /** Présent seulement si un paiement est attendu. */
  onPay?: () => void;
  onReschedule?: () => void;
  /** Annulation déjà confirmée par la personne. */
  onCancel?: () => void;
  onWritePage?: () => void;
  busy?: boolean;
  error?: string | null;
}

export function AppointmentScreen({
  consultation,
  onBack,
  onHelp,
  onJoin,
  onPay,
  onReschedule,
  onCancel,
  onWritePage,
  busy = false,
  error,
}: AppointmentScreenProps) {
  const { width, fontScale } = useWindowDimensions();
  /** Grand texte : les deux boutons passent l'un sous l'autre au lieu de couper leurs mots. */
  const narrow = width / fontScale < 260;
  const [confirming, setConfirming] = useState(false);
  const { status, mode, date, minutes, paymentRequired, professionalName, photoUrl } = consultation;
  const active = isActive(status);
  const cancel = active ? onCancel : undefined;

  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar onBack={onBack} right={<HelpButton onPress={onHelp} />} />
        {professionalName ? (
          <View style={{ marginVertical: spacing.sm }}>
            <PersonPhoto name={professionalName} uri={photoUrl ?? null} size={132} />
          </View>
        ) : null}
        <AmaniText variant="title">{date ? moment(date) : 'Une date à fixer'}</AmaniText>
        {professionalName ? (
          <AmaniText variant="reading">avec {professionalName}</AmaniText>
        ) : null}
      </Band>
      <Band bottom={!onWritePage || !active} grow style={{ gap: spacing.sm }}>
        <SummaryList
          items={[
            { label: 'État', value: statusLabel(consultation) },
            {
              label: 'Format',
              value: [modeLabel(mode), minutes ? `${minutes} min` : null].filter(Boolean).join(', '),
            },
          ]}
        />
        {error ? <Notice message={error} /> : null}
        {active && onJoin ? <Button label="Entrer dans la salle" onPress={onJoin} /> : null}
        {active && paymentRequired && onPay ? (
          <Button
            label="Régler la séance"
            variant={onJoin ? 'outline' : 'primary'}
            onPress={onPay}
          />
        ) : null}
        {active && (onReschedule || cancel) ? (
          <View style={{ flexDirection: narrow ? 'column' : 'row', gap: spacing.sm }}>
            {onReschedule ? (
              <Button
                label="Déplacer"
                variant="outline"
                onPress={onReschedule}
                disabled={busy}
                style={narrow ? undefined : { flex: 1 }}
              />
            ) : null}
            {cancel ? (
              <Button
                label="Annuler"
                variant="outline"
                onPress={() => setConfirming(true)}
                loading={busy}
                style={narrow ? undefined : { flex: 1 }}
              />
            ) : null}
          </View>
        ) : null}
      </Band>
      {active && onWritePage ? (
        <Band bottom>
          <AmaniText variant="heading">Avant la séance</AmaniText>
          <AmaniText>Vous pouvez venir sans rien préparer. Écrire peut aussi aider.</AmaniText>
          <TextLink label="Écrire une page" onPress={onWritePage} />
        </Band>
      ) : null}
      <Sheet
        visible={confirming}
        title="Annuler ce rendez-vous ?"
        onClose={() => setConfirming(false)}
      >
        <AmaniText style={{ marginBottom: spacing.sm }}>
          {professionalName ?? 'La personne'} sera prévenue, et le créneau sera libéré.
        </AmaniText>
        {paymentRequired ? null : (
          <AmaniText style={{ marginBottom: spacing.sm }}>
            Si vous avez déjà payé, le remboursement n’est pas automatique : contactez l’équipe
            Amani.
          </AmaniText>
        )}
        <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
          {onReschedule ? (
            <Button
              label="Déplacer plutôt"
              onPress={() => {
                setConfirming(false);
                onReschedule();
              }}
            />
          ) : null}
          <Button
            label="Annuler le rendez-vous"
            variant="outline"
            onPress={() => {
              setConfirming(false);
              cancel?.();
            }}
          />
          <TextLink align="center" label="Ne rien changer" onPress={() => setConfirming(false)} />
        </View>
      </Sheet>
    </Screen>
  );
}
