import { useMemo, useState } from 'react';
import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  ChipGroup,
  formatPrice,
  isFree,
  LoadingMark,
  Notice,
  Screen,
  SummaryList,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import { dayKey, hour, minutesBetween, modeLabel, moment, shortDay } from './format';
import type { BookingSlot, ConsultationMode } from './types';

/** Motifs d'échec du service de réservation. Toute autre valeur donne un message général. */
export type BookingErrorReason =
  | 'slot-conflict'
  | 'booking-forbidden'
  | 'booking-in-progress'
  | 'booking-failed'
  | 'check-agenda';

const messages: Partial<Record<string, string>> = {
  'slot-conflict': 'Ce créneau n’est plus disponible. Choisissez un autre horaire.',
  'booking-forbidden': 'Votre compte ne permet pas de réserver. Contactez l’équipe Amani.',
  'booking-in-progress': 'Votre demande est déjà en cours d’envoi.',
  'check-agenda':
    'Nous n’avons pas reçu la confirmation. Regardez votre agenda avant de recommencer.',
};

const modes: readonly { value: ConsultationMode; label: string; hint: string }[] = [
  { value: 'VIDEO', label: 'Vidéo', hint: 'Vous pourrez couper votre caméra à tout moment.' },
  { value: 'AUDIO', label: 'Audio', hint: 'L’appel passe par l’application.' },
  { value: 'CHAT', label: 'Messagerie', hint: 'Vous écrivez, à votre vitesse.' },
];

export interface SlotScreenProps {
  professionalName: string;
  rescheduleMode?: ConsultationMode;
  price: string | null;
  currency: string | null;
  /** Créneaux libres et à venir, du plus proche au plus lointain. */
  slots: readonly BookingSlot[];
  onSubmit: (choice: { slot: BookingSlot; mode: ConsultationMode }) => void;
  onBack: () => void;
  loading?: boolean;
  /** Échec du chargement des créneaux. */
  loadError?: string | null;
  onRetry?: () => void;
  submitting?: boolean;
  error?: BookingErrorReason | null;
}

export function SlotScreen({
  professionalName,
  rescheduleMode,
  price,
  currency,
  slots,
  onSubmit,
  onBack,
  loading = false,
  loadError,
  onRetry,
  submitting = false,
  error,
}: SlotScreenProps) {
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const [pickedSlot, setPickedSlot] = useState<string | null>(null);
  const [chosenMode, setMode] = useState<ConsultationMode>('VIDEO');
  const mode = rescheduleMode ?? chosenMode;

  const days = useMemo(() => {
    const groups = new Map<string, BookingSlot[]>();
    for (const slot of slots) {
      const key = dayKey(slot.start);
      groups.set(key, [...(groups.get(key) ?? []), slot]);
    }
    return [...groups].map(([value, list]) => ({
      value,
      label: shortDay(list[0]?.start ?? ''),
      slots: list,
    }));
  }, [slots]);

  const day = days.find(({ value }) => value === pickedDay) ?? days[0];
  const slot = day?.slots.find(({ id }) => String(id) === pickedSlot);
  const ready = !loading && !loadError && day;

  return (
    <Screen>
      <Band color="rose" top grow={!ready}>
        <TopBar onBack={onBack} />
        <AmaniText variant="title" style={{ marginBottom: spacing.xs }}>
          {rescheduleMode ? 'Choisir un autre horaire' : 'Quand, et comment ?'}
        </AmaniText>
        <AmaniText style={{ marginBottom: spacing.md }}>avec {professionalName}</AmaniText>
        {loading ? (
          <LoadingMark label="Chargement des créneaux" tone="onRose" />
        ) : loadError ? (
          <Notice
            message={loadError}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        ) : day ? (
          <ChipGroup
            accessibilityLabel="Jour"
            options={days}
            selected={[day.value]}
            onToggle={(value) => {
              setPickedDay(value);
              setPickedSlot(null);
            }}
          />
        ) : (
          <AmaniText variant="reading">
            {rescheduleMode
              ? 'Aucun autre créneau disponible. Votre rendez-vous reste inchangé.'
              : 'Aucun créneau n’est ouvert pour le moment. Revenez dans quelques jours, ou choisissez une autre personne.'}
          </AmaniText>
        )}
      </Band>
      {ready ? (
        <Band bottom grow>
          <AmaniText variant="label" style={{ marginBottom: spacing.xs }}>
            Heure de début
          </AmaniText>
          <ChipGroup
            accessibilityLabel="Heure de début"
            options={day.slots.map(({ id, start }) => ({ value: String(id), label: hour(start) }))}
            selected={slot ? [String(slot.id)] : []}
            onToggle={setPickedSlot}
          />
          <AmaniText variant="caption" color="inkMuted" style={{ marginTop: spacing.xs }}>
            À l’heure de votre téléphone.
          </AmaniText>
          {rescheduleMode ? (
            <AmaniText style={{ marginTop: spacing.lg }}>
              Format inchangé · {modeLabel(rescheduleMode)}
            </AmaniText>
          ) : (
            <>
              <AmaniText variant="label" style={{ marginTop: spacing.lg, marginBottom: spacing.xs }}>
                Façon de se parler
              </AmaniText>
              <ChipGroup
                accessibilityLabel="Façon de se parler"
                options={modes}
                selected={[mode]}
                onToggle={setMode}
              />
              <AmaniText variant="caption" color="inkMuted" style={{ marginTop: spacing.xs }}>
                {modes.find(({ value }) => value === mode)?.hint}
              </AmaniText>
            </>
          )}
          <View style={{ flexGrow: 1, minHeight: spacing.lg }} />
          {slot ? (
            <View style={{ marginBottom: spacing.md }}>
              <SummaryList
                items={[
                  { label: 'Moment', value: moment(slot.start) },
                  {
                    label: modeLabel(mode),
                    value: `${minutesBetween(slot.start, slot.end)} min`,
                  },
                  ...(rescheduleMode ? [] : [{
                    label: 'Prix',
                    value: price && !isFree(price) ? formatPrice(price, currency) : 'Gratuit',
                  }]),
                ]}
              />
            </View>
          ) : null}
          {error ? (
            <Notice
              message={
                messages[error] ?? 'La demande n’a pas pu partir. Vérifiez votre réseau, puis réessayez.'
              }
            />
          ) : null}
          <Button
            label={!slot ? 'Choisissez une heure' : rescheduleMode ? 'Déplacer le rendez-vous' : 'Demander ce moment'}
            disabled={!slot}
            loading={submitting}
            onPress={() => slot && onSubmit({ slot, mode })}
          />
          <AmaniText
            variant="caption"
            color="inkMuted"
            align="center"
            style={{ marginTop: spacing.sm }}
          >
            Le rendez-vous devient définitif quand {professionalName} l’a confirmé.
          </AmaniText>
        </Band>
      ) : null}
    </Screen>
  );
}
