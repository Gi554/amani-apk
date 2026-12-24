import { useWindowDimensions, View } from 'react-native';
import { AmaniText, Band, Button, Screen, TextLink } from '../../components';
import { spacing } from '../../theme';
import { CowrieIllustration } from './Cowrie';

export interface ChallengesEndedScreenProps {
  /** Dernier jour pour prendre la séance gagnée, ou `null` s'il n'y en a pas à prendre. */
  sessionUntil: string | null;
  onChooseReferent: () => void;
  onClose: () => void;
}

/** À montrer une seule fois, après la fin des défis. */
export function ChallengesEndedScreen({
  sessionUntil,
  onChooseReferent,
  onClose,
}: ChallengesEndedScreenProps) {
  const { width } = useWindowDimensions();
  return (
    <Screen>
      <Band color="lavender" top grow style={{ justifyContent: 'center' }}>
        <View style={{ alignItems: 'center' }}>
          <CowrieIllustration width={Math.min(width - spacing.xxl, 330)} />
        </View>
        <AmaniText variant="title" style={{ marginTop: spacing.lg }}>
          Merci pour ce début d’année.
        </AmaniText>
        <AmaniText variant="heading">Les défis sont terminés.</AmaniText>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        <AmaniText variant="bodyStrong">Ce que vous avez gagné reste à vous.</AmaniText>
        {sessionUntil ? (
          <>
            <AmaniText>{`Votre séance spirituelle vous attend jusqu’au ${sessionUntil}.`}</AmaniText>
            <Button label="Choisir un référent spirituel" onPress={onChooseReferent} />
            <TextLink label="Aller à l’accueil" align="center" onPress={onClose} />
          </>
        ) : (
          <Button label="Aller à l’accueil" onPress={onClose} />
        )}
      </Band>
    </Screen>
  );
}
