import { useState } from 'react';
import {
  AmaniText,
  Band,
  Button,
  HelpButton,
  Notice,
  Screen,
  SwitchRow,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import { resultDate } from './QuestionnairesScreen';
import type { QuestionnaireResult } from './types';

export interface ResultScreenProps {
  result: QuestionnaireResult;
  onFindProfessional: () => void;
  onWritePage: () => void;
  onHelp: () => void;
  onBack: () => void;
  /** Sans cette fonction, le partage n'est pas proposé. */
  onToggleShare?: (shared: boolean) => void;
  busy?: boolean;
  error?: string | null;
}

/**
 * Le repère n'apparaît que si la personne le demande : un mot comme « sévère », lu seul,
 * peut faire plus de mal que de bien. L'aide et l'accompagnement restent visibles.
 */
export function ResultScreen({
  result,
  onFindProfessional,
  onWritePage,
  onHelp,
  onBack,
  onToggleShare,
  busy = false,
  error,
}: ResultScreenProps) {
  const [revealed, setRevealed] = useState(false);
  const { title, label, description, date, visibility } = result;
  const shared = visibility !== 'PRIVATE';
  return (
    <Screen>
      <Band color="sky" top grow>
        <TopBar onBack={onBack} right={<HelpButton onPress={onHelp} />} />
        <AmaniText style={{ marginTop: 'auto' }}>{resultDate(date)}</AmaniText>
        <AmaniText variant="title">{title}</AmaniText>
      </Band>
      <Band style={{ gap: spacing.md }}>
        <AmaniText variant="reading">
          Vos réponses sont gardées. Ce n’est pas un diagnostic, c’est un point de départ pour en
          parler.
        </AmaniText>
        {label || description ? (
          revealed ? (
            <>
              {label ? <AmaniText variant="label">{`Repère indiqué : ${label}`}</AmaniText> : null}
              {description ? <AmaniText>{description}</AmaniText> : null}
            </>
          ) : (
            <Button
              label="Voir le repère indiqué"
              variant="outline"
              onPress={() => setRevealed(true)}
            />
          )
        ) : null}
        {error ? <Notice message={error} /> : null}
        {onToggleShare ? (
          <SwitchRow
            label="Montrer à mes spécialistes"
            description={shared ? 'Ils peuvent lire ce résultat' : 'Personne d’autre ne le voit'}
            value={shared}
            onChange={onToggleShare}
            disabled={busy}
          />
        ) : null}
        <Button label="En parler avec quelqu’un" onPress={onFindProfessional} />
        <TextLink align="center" label="Écrire une page" onPress={onWritePage} />
      </Band>
      <Band color="palm" bottom>
        <AmaniText variant="heading">C’est difficile en ce moment ?</AmaniText>
        <AmaniText>Vous n’avez pas besoin d’attendre un rendez-vous.</AmaniText>
        <TextLink label="Ouvrir l’aide" onPress={onHelp} />
      </Band>
    </Screen>
  );
}
