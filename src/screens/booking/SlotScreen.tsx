import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  ClockIllustration,
  formatPrice,
  isFree,
  LoadingMark,
  MoonIllustration,
  Notice,
  PageProblem,
  PersonBust,
  Screen,
  TopBar,
} from '../../components';
import { radii, spacing } from '../../theme';
import { dayKey, hour, minutesBetween, modeLabel, moment, shortDay } from './format';
import { DayStrip } from './slots/DayStrip';
import { HourPicker } from './slots/HourPicker';
import { ModePicker } from './slots/ModePicker';
import { nearestSlot } from './slots/moments';
import type { BookingSlot, ConsultationMode } from './types';

/** Motifs d'échec du service de réservation. Toute autre valeur donne un message général. */
export type BookingErrorReason =
  | 'slot-conflict'
  | 'booking-forbidden'
  | 'booking-in-progress'
  | 'booking-failed'
  | 'check-agenda';

const messages: Partial<Record<string, string>> = {
  'booking-forbidden': 'Votre compte ne permet pas de réserver. Contactez l’équipe Amani.',
  'booking-in-progress': 'Votre demande est déjà en cours d’envoi.',
  'check-agenda':
    'Nous n’avons pas reçu la confirmation. Regardez votre agenda avant de recommencer.',
};

export interface SlotScreenProps {
  professionalName: string;
  /** Adresse complète de la photo. Absente ou `null` : un dessin la remplace. */
  photoUrl?: string | null;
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
  photoUrl = null,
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
  const [refused, setRefused] = useState<BookingSlot | null>(null);
  const asked = useRef<BookingSlot | null>(null);
  const [chosenMode, setMode] = useState<ConsultationMode>('VIDEO');
  const mode = rescheduleMode ?? chosenMode;
  const conflict = error === 'slot-conflict';
  /** Le créneau refusé reste écarté, même si la liste affichée date d'avant le refus. */
  const taken = conflict ? refused : null;

  /**
   * Un créneau n'est dit « pris » qu'après un envoi refusé. Le demander ne suffit pas : une
   * confirmation peut encore s'ouvrir et être annulée, l'ancien refus toujours affiché.
   */
  useLayoutEffect(() => {
    if (conflict && !submitting && asked.current) setRefused(asked.current);
  }, [conflict, submitting]);

  const free = useMemo(() => slots.filter(({ id }) => id !== taken?.id), [slots, taken]);
  const days = useMemo(() => {
    const groups = new Map<string, BookingSlot[]>();
    for (const slot of free) {
      const key = dayKey(slot.start);
      groups.set(key, [...(groups.get(key) ?? []), slot]);
    }
    return [...groups].map(([value, list]) => ({ value, slots: list }));
  }, [free]);

  const day = days.find(({ value }) => value === pickedDay) ?? days[0];
  const slot = day?.slots.find(({ id }) => String(id) === pickedSlot);
  const nearest = taken ? nearestSlot(free, taken.start) : undefined;
  const ready = !loading && !loadError && day;

  const { width, fontScale } = useWindowDimensions();
  /** Petit écran ou texte agrandi : le titre prend toute la largeur, le dessin passe dessous. */
  const narrow = width / fontScale < 380;

  const choose = ({ id, start }: BookingSlot) => {
    setPickedDay(dayKey(start));
    setPickedSlot(String(id));
  };

  const title = (
    <AmaniText variant="title" style={{ marginBottom: spacing.xs }}>
      {rescheduleMode ? 'Choisir un autre horaire' : 'Quand, et comment ?'}
    </AmaniText>
  );
  const takenTitle = (
    <AmaniText variant="title">
      {taken ? `${hour(taken.start)} vient d’être pris.` : 'Ce moment vient d’être pris.'}
    </AmaniText>
  );
  const takenText = (
    <AmaniText>
      {rescheduleMode
        ? 'Votre rendez-vous reste inchangé. D’autres moments sont libres.'
        : `Rien n’a été réservé. ${professionalName} a d’autres moments libres.`}
    </AmaniText>
  );

  if (!ready) {
    return (
      <Screen>
        <Band color="lavender" top bottom grow>
          <TopBar onBack={onBack} />
          {title}
          <AmaniText style={{ marginBottom: spacing.md }}>avec {professionalName}</AmaniText>
          {loading ? (
            <LoadingMark label="Chargement des créneaux" />
          ) : loadError ? (
            <PageProblem message={loadError} onRetry={onRetry} />
          ) : (
            <View style={{ gap: spacing.lg, marginTop: spacing.lg }}>
              <MoonIllustration />
              <AmaniText variant="reading">
                {rescheduleMode
                  ? 'Aucun autre créneau disponible. Votre rendez-vous reste inchangé.'
                  : 'Aucun créneau n’est ouvert pour le moment. Revenez dans quelques jours, ou choisissez une autre personne.'}
              </AmaniText>
            </View>
          )}
        </Band>
      </Screen>
    );
  }

  return (
    <Screen>
      <Band color="lavender" top style={conflict ? undefined : { paddingBottom: 0 }}>
        <TopBar onBack={onBack} />
        {conflict ? (
          <View accessibilityLiveRegion="polite" style={{ gap: spacing.md }}>
            {narrow ? takenTitle : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={{ flex: 1 }}>{narrow ? takenText : takenTitle}</View>
              <ClockIllustration
                width={narrow ? 96 : 116}
                time={taken ? new Date(taken.start) : null}
              />
            </View>
            {narrow ? null : takenText}
            {taken && nearest ? (
              <Button
                variant="outline"
                label={
                  dayKey(nearest.start) === dayKey(taken.start)
                    ? `Prendre plutôt ${hour(nearest.start)}`
                    : `Prendre plutôt ${shortDay(nearest.start)} à ${hour(nearest.start)}`
                }
                onPress={() => choose(nearest)}
              />
            ) : null}
          </View>
        ) : (
          <>
            {narrow ? title : null}
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
              <View style={{ flex: 1, paddingBottom: spacing.lg }}>
                {narrow ? null : title}
                <AmaniText>avec {professionalName}</AmaniText>
              </View>
              <View
                style={{
                  overflow: 'hidden',
                  borderTopLeftRadius: radii.round,
                  borderTopRightRadius: radii.round,
                }}
              >
                <PersonBust name={professionalName} uri={photoUrl} size={narrow ? 112 : 132} />
              </View>
            </View>
          </>
        )}
      </Band>
      <Band style={{ gap: spacing.lg }}>
        <DayStrip
          days={days}
          selected={day.value}
          onSelect={(value) => {
            setPickedDay(value);
            setPickedSlot(null);
          }}
        />
        <View>
          <HourPicker
            slots={day.slots}
            selected={slot ? String(slot.id) : null}
            onSelect={setPickedSlot}
            taken={taken && dayKey(taken.start) === day.value ? taken : null}
          />
          <AmaniText variant="caption" color="inkMuted" style={{ marginTop: spacing.xs }}>
            À l’heure de votre téléphone.
          </AmaniText>
        </View>
        {rescheduleMode ? (
          <AmaniText>Format inchangé · {modeLabel(rescheduleMode)}</AmaniText>
        ) : (
          <View>
            <AmaniText variant="label" style={{ marginBottom: spacing.xs }}>
              Façon de se parler
            </AmaniText>
            <ModePicker selected={mode} onSelect={setMode} />
          </View>
        )}
      </Band>
      <Band color="lavender" bottom grow>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <ClockIllustration width={96} time={slot ? new Date(slot.start) : null} />
          {slot ? (
            <View accessible style={{ flex: 1 }}>
              <AmaniText variant="heading">{moment(slot.start)}</AmaniText>
              <AmaniText style={{ marginTop: spacing.xxs }}>
                {modeLabel(mode)}, {minutesBetween(slot.start, slot.end)} min
              </AmaniText>
              {rescheduleMode ? null : (
                <AmaniText variant="bodyStrong">
                  {price && !isFree(price) ? formatPrice(price, currency) : 'Gratuit'}
                </AmaniText>
              )}
            </View>
          ) : (
            <AmaniText variant="label" style={{ flex: 1 }}>
              Choisissez une heure, le réveil se réglera dessus.
            </AmaniText>
          )}
        </View>
        {error && !conflict ? (
          <View style={{ marginTop: spacing.md }}>
            <Notice
              message={
                messages[error] ??
                'La demande n’a pas pu partir. Vérifiez votre réseau, puis réessayez.'
              }
            />
          </View>
        ) : null}
        {slot ? (
          <View style={{ marginTop: spacing.md }}>
            <Button
              label={rescheduleMode ? 'Déplacer le rendez-vous' : 'Demander ce moment'}
              loading={submitting}
              onPress={() => {
                asked.current = slot;
                onSubmit({ slot, mode });
              }}
            />
            <AmaniText variant="caption" align="center" style={{ marginTop: spacing.sm }}>
              Le rendez-vous devient définitif quand {professionalName} l’a confirmé.
            </AmaniText>
          </View>
        ) : null}
      </Band>
    </Screen>
  );
}
