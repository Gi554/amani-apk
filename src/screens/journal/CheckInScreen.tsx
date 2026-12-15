import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  capitalize,
  ChipGroup,
  describeVoice,
  Notice,
  Screen,
  Sheet,
  SwitchRow,
  TextField,
  TextLink,
  TopBar,
} from '../../components';
import { moodBands, spacing } from '../../theme';
import { longDate } from './dates';
import { ScaleInput } from './ScaleInput';
import { ShareConsentSheet } from './ShareConsentSheet';
import { NOTE_MAX_LENGTH, type CheckInValues } from './types';
import { VoicePad } from './VoicePad';

/** Enregistrés tels quels, en minuscules, dans `emotions` et `context_tags`. */
const emotions = [
  'calme',
  'anxiété',
  'solitude',
  'colère',
  'fierté',
  'fatigue',
  'gratitude',
  'confusion',
].map((value) => ({ value, label: value }));
const contexts = ['travail', 'famille', 'argent', 'santé', 'études', 'couple', 'foi'].map(
  (value) => ({ value, label: value }),
);

const emptyValues: CheckInValues = {
  mood: 3,
  energy: 3,
  anxiety: 3,
  sleep: 3,
  emotions: [],
  contextTags: [],
  note: '',
  shared: false,
};

const wordsOf = ({ note, emotions: felt, contextTags }: CheckInValues) =>
  JSON.stringify([note.trim(), felt, contextTags]);

const toggle = (list: readonly string[], value: string) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

export interface CheckInScreenProps {
  /** Jour local, `AAAA-MM-JJ`. */
  date: string;
  /** Entrée du jour à modifier. Le serveur refuse une deuxième entrée pour le même jour. */
  initial?: Partial<CheckInValues>;
  onSubmit: (values: CheckInValues) => void;
  onExit: () => void;
  /** Le partage n'est proposé que si une personne accompagne déjà ce compte. */
  canShare?: boolean;
  /** L'écran demande lui-même l'accord. L'appelant ne doit alors plus le redemander. */
  confirmsSharing?: boolean;
  submitting?: boolean;
  /** Message lisible. La saisie est conservée. */
  error?: string | null;
}

/** La voix du jour, puis des mots si on en a. Tout est facultatif après le premier geste. */
export function CheckInScreen({
  date,
  initial,
  onSubmit,
  onExit,
  canShare = false,
  confirmsSharing = false,
  submitting = false,
  error,
}: CheckInScreenProps) {
  const [start] = useState<CheckInValues>({ ...emptyValues, ...initial });
  const [values, setValues] = useState(start);
  const [leaving, setLeaving] = useState(false);
  const [consenting, setConsenting] = useState(false);
  // Redessiner un geste est rapide, réécrire des mots non : seuls les mots demandent confirmation.
  const written = wordsOf(values) !== wordsOf(start);
  const [words, setWords] = useState(false);
  const patch = (next: Partial<CheckInValues>) =>
    setValues((current) => ({ ...current, ...next }));
  const submit = () => {
    if (!submitting) onSubmit({ ...values, note: values.note.trim() });
  };

  const leave = () => (written && !submitting ? setLeaving(true) : onExit());

  useEffect(() => {
    if (!words && !written) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (submitting) return true;
      if (words) setWords(false);
      else setLeaving(true);
      return true;
    });
    return () => subscription.remove();
  }, [submitting, words, written]);

  const failure = error ? <Notice message={error} /> : null;

  if (!words) {
    return (
      <Screen>
        <Band color={moodBands[values.mood]} top grow>
          <TopBar onBack={leave} caption={capitalize(longDate(date))} />
          <AmaniText
            variant="title"
            accessibilityLiveRegion="polite"
            style={{ marginTop: 'auto', marginBottom: spacing.sm }}
          >
            {capitalize(describeVoice(values))}
          </AmaniText>
          <VoicePad voice={values} onChange={patch} />
        </Band>
        <Band bottom>
          <ScaleInput
            label="Tension"
            low="Relâché"
            high="Très tendu"
            value={values.anxiety}
            onChange={(anxiety) => patch({ anxiety })}
          />
          <ScaleInput
            label="Sommeil"
            low="Haché"
            high="Réparateur"
            value={values.sleep}
            onChange={(sleep) => patch({ sleep })}
          />
          {failure}
          <Button label="Mettre des mots" onPress={() => setWords(true)} disabled={submitting} />
          <TextLink
            align="center"
            label="Garder comme ça"
            onPress={submit}
            disabled={submitting}
          />
        </Band>
        <Sheet visible={leaving} title="Quitter sans garder ?" onClose={() => setLeaving(false)}>
          <AmaniText style={{ marginBottom: spacing.md }}>
            Les mots que vous venez d’ajouter seront perdus.
          </AmaniText>
          <Button
            label="Garder ma journée"
            onPress={() => {
              setLeaving(false);
              submit();
            }}
            style={{ marginBottom: spacing.sm }}
          />
          <Button label="Continuer" variant="outline" onPress={() => setLeaving(false)} />
          <TextLink align="center" label="Quitter sans garder" onPress={onExit} />
        </Sheet>
      </Screen>
    );
  }

  return (
    <Screen>
      <Band color="orchid" top grow>
        <TopBar onBack={() => !submitting && setWords(false)} />
        <AmaniText variant="title" style={{ marginTop: 'auto', marginBottom: spacing.md }}>
          Des mots, si vous en avez
        </AmaniText>
        <ChipGroup
          multiple
          accessibilityLabel="Ce que vous ressentez"
          options={emotions}
          selected={values.emotions}
          onToggle={(value) => patch({ emotions: toggle(values.emotions, value) })}
        />
      </Band>
      <Band bottom>
        <AmaniText variant="label" style={{ marginBottom: spacing.xs }}>
          Ça vient plutôt de
        </AmaniText>
        <ChipGroup
          multiple
          accessibilityLabel="D’où ça vient"
          options={contexts}
          selected={values.contextTags}
          onToggle={(value) => patch({ contextTags: toggle(values.contextTags, value) })}
        />
        <View style={{ height: spacing.lg }} />
        <TextField
          label="Note"
          multiline
          value={values.note}
          onChangeText={(note) => patch({ note })}
          maxLength={NOTE_MAX_LENGTH}
          placeholder="Ce qui vous vient"
          hint="Cette note reste à vous, même si vous partagez la journée."
        />
        {canShare ? (
          <SwitchRow
            label="Partager cette journée"
            description={
              values.shared
                ? 'Visible par vos accompagnants une fois gardée, sans la note'
                : 'Personne d’autre ne voit cette journée'
            }
            value={values.shared}
            disabled={submitting}
            onChange={(shared) =>
              shared && confirmsSharing ? setConsenting(true) : patch({ shared })
            }
          />
        ) : null}
        {failure}
        <Button
          label="Garder"
          onPress={submit}
          loading={submitting}
          style={{ marginTop: spacing.xs }}
        />
      </Band>
      <ShareConsentSheet
        visible={consenting}
        onClose={() => setConsenting(false)}
        onShare={() => {
          patch({ shared: true });
          setConsenting(false);
        }}
      />
    </Screen>
  );
}
