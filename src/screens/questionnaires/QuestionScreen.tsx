import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Divided,
  HelpButton,
  Icon,
  Notice,
  Screen,
  SummaryList,
  TextLink,
  TopBar,
  VoiceLine,
} from '../../components';
import { sizes, spacing, type BandColor, type MoodScore } from '../../theme';
import { answerOptions } from './answers';
import type { Questionnaire } from './types';

const bands: readonly BandColor[] = ['lilac', 'sky', 'rose', 'orchid', 'palm'];
const PAUSE = 280;

export interface QuestionScreenProps {
  questionnaire: Questionnaire;
  /** Toutes les réponses, par identifiant de question. L'envoi reste privé. */
  onSubmit: (answers: ReadonlyMap<number, number>) => void;
  /** Quitte sans rien envoyer. */
  onExit: () => void;
  onHelp: () => void;
  submitting?: boolean;
  error?: string | null;
}

/** Une question par écran, puis une relecture avant l'envoi. */
export function QuestionScreen({
  questionnaire,
  onSubmit,
  onExit,
  onHelp,
  submitting = false,
  error,
}: QuestionScreenProps) {
  const { slug, title, disclaimer, questions } = questionnaire;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<ReadonlyMap<number, number>>(new Map());
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const question = questions[step];

  const goTo = (next: number) => {
    clearTimeout(timer.current);
    setStep(next);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (step === 0) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!submitting) goTo(step - 1);
      return true;
    });
    return () => subscription.remove();
  }, [step, submitting]);

  if (!question) {
    return (
      <Screen>
        <Band color="lilac" top grow>
          <TopBar
            onBack={() => !submitting && goTo(step - 1)}
            right={<HelpButton onPress={onHelp} />}
          />
          <AmaniText variant="title" style={{ marginTop: 'auto' }}>
            Vos réponses
          </AmaniText>
        </Band>
        <Band bottom style={{ gap: spacing.md }}>
          {questions.map(({ id, text, min, max }) => (
            <SummaryList
              key={id}
              items={[
                {
                  label: text,
                  value:
                    answerOptions(slug, title, min, max).find(
                      ({ score }) => score === answers.get(id),
                    )?.label ?? '',
                },
              ]}
            />
          ))}
          <View style={{ flexDirection: 'row', gap: spacing.xs }}>
            <Icon name="lock" />
            <AmaniText style={{ flex: 1 }}>
              Elles restent privées. Vous pourrez les partager plus tard.
            </AmaniText>
          </View>
          {disclaimer ? (
            <AmaniText variant="caption" color="inkMuted">
              {disclaimer}
            </AmaniText>
          ) : null}
          {error ? <Notice message={error} /> : null}
          <Button label="Garder mes réponses" onPress={() => onSubmit(answers)} loading={submitting} />
          <TextLink
            align="center"
            label="Quitter sans garder"
            onPress={onExit}
            disabled={submitting}
          />
        </Band>
      </Screen>
    );
  }

  const options = answerOptions(slug, title, question.min, question.max);
  const selected = answers.get(question.id);
  return (
    <Screen>
      <Band color={bands[step % bands.length]} top grow>
        <TopBar
          onBack={() => (step === 0 ? onExit() : goTo(step - 1))}
          right={<HelpButton onPress={onHelp} />}
        />
        <View style={{ flexGrow: 1, minHeight: spacing.lg }} />
        <AmaniText>{`Question ${step + 1} sur ${questions.length}`}</AmaniText>
        <AmaniText variant="heading" accessibilityLiveRegion="polite">
          {question.text}
        </AmaniText>
        {question.help ? (
          <AmaniText style={{ marginTop: spacing.xs }}>{question.help}</AmaniText>
        ) : null}
      </Band>
      <Band bottom>
        <View accessibilityRole="radiogroup" accessibilityLabel={question.text}>
          <Divided>
            {options.map(({ score, label }, index) => {
              const checked = score === selected;
              return (
                <Pressable
                  key={score}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ checked }}
                  onPress={() => {
                    setAnswers((current) => new Map(current).set(question.id, score));
                    clearTimeout(timer.current);
                    timer.current = setTimeout(() => setStep(step + 1), PAUSE);
                  }}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.md,
                    minHeight: sizes.row,
                    paddingVertical: spacing.xs,
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <VoiceLine
                    width={72}
                    height={44}
                    voice={{
                      mood: 3,
                      energy: levelOf(index, options.length),
                      anxiety: 2,
                      sleep: 1,
                    }}
                  />
                  <AmaniText variant="label" style={{ flex: 1 }}>
                    {label}
                  </AmaniText>
                  <View style={{ width: sizes.icon }}>
                    {checked ? <Icon name="check" /> : null}
                  </View>
                </Pressable>
              );
            })}
          </Divided>
        </View>
        {selected !== undefined ? (
          <Button
            label="Suivant"
            variant="outline"
            onPress={() => goTo(step + 1)}
            style={{ marginTop: spacing.sm }}
          />
        ) : null}
        <TextLink align="center" label="Arrêter ici" onPress={onExit} />
      </Band>
    </Screen>
  );
}

/** L'amplitude du trait suit la place de la réponse, de 1 à 5. */
const levelOf = (index: number, count: number): MoodScore =>
  Math.round(1 + (index * 4) / Math.max(1, count - 1)) as MoodScore;
