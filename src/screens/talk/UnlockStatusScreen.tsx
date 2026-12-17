import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  BubblesIllustration,
  Button,
  LoadingMark,
  Screen,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

export type UnlockStatus =
  /** Lecture de l'accès en cours. */
  | 'checking'
  /** La demande attend une validation sur le téléphone. */
  | 'pending'
  /** Impossible de savoir si l'argent est parti. */
  | 'unknown'
  | 'failed'
  | 'open'
  /** Conversation d'aide : elle ne se paie jamais. */
  | 'help'
  | 'changed';

interface Content {
  title: string;
  text: string;
  check?: boolean;
  history?: boolean;
}

const contents: Record<Exclude<UnlockStatus, 'checking'>, Content> = {
  pending: {
    title: 'Regardez votre téléphone',
    text: 'Votre paiement attend une validation. Ne payez pas une deuxième fois.',
    check: true,
    history: true,
  },
  unknown: {
    title: 'Accès non confirmé',
    text: 'Ne payez pas une deuxième fois. Regardez d’abord vos paiements.',
    check: true,
    history: true,
  },
  failed: {
    title: 'Le paiement a été refusé',
    text: 'Retrouvez le détail dans vos paiements.',
    history: true,
  },
  open: { title: 'La messagerie est ouverte', text: 'Vous pouvez reprendre votre conversation.' },
  help: { title: 'Ici, vous ne payez rien', text: 'L’aide est accessible sans paiement.' },
  changed: {
    title: 'Votre accès a changé',
    text: 'Revenez à la conversation pour l’actualiser.',
  },
};

export interface UnlockStatusScreenProps {
  status: UnlockStatus;
  name: string;
  /** Relit l'accès. Ne relance jamais un paiement. */
  onCheck?: () => void;
  /** Ouvre « Vos paiements ». Absent : pas de bouton. */
  onHistory?: () => void;
  onConversation: () => void;
  onHelp: () => void;
  busy?: boolean;
}

/** État de l'ouverture d'une messagerie. L'aide reste ouverte, même pendant une vérification. */
export function UnlockStatusScreen({
  status,
  name,
  onCheck,
  onHistory,
  onConversation,
  onHelp,
  busy = false,
}: UnlockStatusScreenProps) {
  const { height, fontScale } = useWindowDimensions();
  const short = height / fontScale < 700;
  const content = status === 'checking' ? null : contents[status];
  const check = content?.check ? onCheck : undefined;
  const history = content?.history ? onHistory : undefined;
  // La demande attend la personne : vérifier d'abord. Sinon, l'historique avant tout.
  const checkFirst = status === 'pending' || !history;
  const historyButton = history ? (
    <Button
      label="Voir mes paiements"
      variant={checkFirst ? 'outline' : 'primary'}
      onPress={history}
      disabled={busy}
    />
  ) : null;
  const checkButton = check ? (
    <Button
      label="Vérifier mon accès"
      variant={checkFirst ? 'primary' : 'outline'}
      onPress={check}
      loading={busy}
    />
  ) : null;
  return (
    <Screen>
      <Band color="lavender" top grow>
        <TopBar onBack={busy ? undefined : onConversation} />
        <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }}>
          <BubblesIllustration width={short ? 150 : 260} />
        </View>
        <AmaniText>Messagerie avec {name}</AmaniText>
        <View accessibilityLiveRegion="polite">
          {content ? (
            <>
              <AmaniText variant="title">{content.title}</AmaniText>
              <AmaniText variant="reading" style={{ marginTop: spacing.xs }}>
                {content.text}
              </AmaniText>
            </>
          ) : (
            <AmaniText variant="title">On vérifie votre accès</AmaniText>
          )}
        </View>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        {content ? null : <LoadingMark label="Vérification de votre accès" />}
        {status === 'help' ? <Button label="Ouvrir l’aide" onPress={onHelp} /> : null}
        {checkFirst ? checkButton : historyButton}
        {checkFirst ? historyButton : checkButton}
        <Button
          label={status === 'open' ? 'Reprendre la conversation' : 'Retour à la conversation'}
          variant={history || check || status === 'help' || !content ? 'outline' : 'primary'}
          onPress={onConversation}
          disabled={busy}
        />
        {status === 'help' ? null : (
          <TextLink align="center" label="Ouvrir l’aide" onPress={onHelp} />
        )}
      </Band>
    </Screen>
  );
}
