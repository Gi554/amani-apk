import { useState } from 'react';
import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  capitalize,
  describeVoice,
  Notice,
  Screen,
  Sheet,
  SummaryList,
  SunIllustration,
  TextLink,
  TopBar,
  VoiceLine,
} from '../../components';
import { spacing } from '../../theme';
import { longDate } from './dates';
import type { JournalDay } from './types';

export interface DayScreenProps {
  date: string;
  /** `null` : jour laissé libre. */
  day: JournalDay | null;
  onBack: () => void;
  onWritePage: () => void;
  /** Sans cette fonction, le partage n'est pas proposé. */
  onToggleShare?: (shared: boolean) => void;
  onEdit?: () => void;
  /** Suppression déjà confirmée par la personne. */
  onDelete?: () => void;
  busy?: boolean;
  error?: string | null;
}

export function DayScreen({
  date,
  day,
  onBack,
  onWritePage,
  onToggleShare,
  onEdit,
  onDelete,
  busy = false,
  error,
}: DayScreenProps) {
  const [confirming, setConfirming] = useState(false);

  if (!day) {
    return (
      <Screen>
        <Band color="lavender" top bottom grow>
          <TopBar onBack={onBack} />
          <View style={{ marginVertical: spacing.md }}>
            <SunIllustration />
          </View>
          <AmaniText>{capitalize(longDate(date))}</AmaniText>
          <AmaniText variant="title">Un jour laissé libre</AmaniText>
          <AmaniText style={{ marginTop: spacing.sm, marginBottom: spacing.lg }}>
            Rien à rattraper. Vous pouvez écrire une page sur ce jour, ou le laisser ainsi.
          </AmaniText>
          <Button label="Écrire une page" variant="outline" onPress={onWritePage} />
        </Band>
      </Screen>
    );
  }

  const words = [...(day.emotions ?? []), ...(day.contextTags ?? [])];
  return (
    <Screen backdrop="formes">
      <Band top>
        <TopBar onBack={onBack} />
        <View>
          <AmaniText>{capitalize(longDate(date))}</AmaniText>
          <AmaniText variant="title">{capitalize(describeVoice(day))}</AmaniText>
        </View>
        <View style={{ marginHorizontal: -spacing.gutter }}>
          <VoiceLine voice={day} height={170} animated />
        </View>
      </Band>
      <Band bottom grow style={{ gap: spacing.md }}>
        <SummaryList
          items={[
            { label: 'Tension', value: `${day.anxiety} sur 5` },
            { label: 'Sommeil', value: `${day.sleep} sur 5` },
            ...(words.length > 0 ? [{ label: 'Mots', value: words.join(', ') }] : []),
            { label: 'Visible par', value: day.shared ? 'mes spécialistes' : 'personne d’autre' },
          ]}
        />
        {day.note ? <AmaniText variant="reading">{day.note}</AmaniText> : null}
        {error ? <Notice message={error} /> : null}
        {onEdit ? (
          <Button label="Modifier" variant="outline" onPress={onEdit} disabled={busy} />
        ) : null}
        {onToggleShare ? (
          <Button
            label={day.shared ? 'Ne plus partager' : 'Partager sans la note'}
            variant="outline"
            loading={busy}
            onPress={() => onToggleShare(!day.shared)}
          />
        ) : null}
        {onDelete ? (
          <TextLink
            align="center"
            label="Supprimer cette journée"
            disabled={busy}
            onPress={() => setConfirming(true)}
          />
        ) : null}
      </Band>
      <Sheet
        visible={confirming}
        title="Supprimer cette journée ?"
        onClose={() => setConfirming(false)}
      >
        <AmaniText style={{ marginBottom: spacing.md }}>
          Le trait et la note seront effacés. Cette action est définitive.
        </AmaniText>
        <Button
          label="Supprimer"
          onPress={() => {
            setConfirming(false);
            onDelete?.();
          }}
        />
        <TextLink align="center" label="La garder" onPress={() => setConfirming(false)} />
      </Sheet>
    </Screen>
  );
}
