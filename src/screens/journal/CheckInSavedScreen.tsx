import { View } from 'react-native';
import { AmaniText, Band, Button, Screen, TextLink, VoiceLine, type Voice } from '../../components';
import { moodBands, spacing } from '../../theme';

export interface CheckInSavedScreenProps {
  voice: Voice;
  onOpenJournal: () => void;
  onHome: () => void;
  onFindProfessional: () => void;
  onBreathe: () => void;
  onHelp: () => void;
}

/** Une journée lourde et très tendue. Sert à proposer du soutien, jamais à poser un diagnostic. */
const isHeavy = ({ mood, anxiety }: Voice) => mood <= 2 && anxiety >= 4;

export function CheckInSavedScreen({
  voice,
  onOpenJournal,
  onHome,
  onFindProfessional,
  onBreathe,
  onHelp,
}: CheckInSavedScreenProps) {
  return (
    <Screen>
      <Band color={moodBands[voice.mood]} top grow>
        <View
          style={{
            flexGrow: 1,
            justifyContent: 'center',
            marginHorizontal: -spacing.gutter,
            paddingVertical: spacing.lg,
          }}
        >
          <VoiceLine voice={voice} height={190} animated />
        </View>
        <AmaniText variant="title">C’est tissé.</AmaniText>
      </Band>
      {isHeavy(voice) ? (
        <Band bottom style={{ gap: spacing.sm }}>
          <AmaniText variant="heading">Ça fait beaucoup à porter.</AmaniText>
          <AmaniText>
            Vous n’avez pas à porter ça sans aide. Que préférez-vous maintenant ?
          </AmaniText>
          <Button label="Parler à quelqu’un" onPress={onFindProfessional} />
          <Button label="Respirer deux minutes" variant="outline" onPress={onBreathe} />
          <Button label="J’ai besoin d’aide tout de suite" variant="help" onPress={onHelp} />
          <TextLink align="center" label="Juste voir mon carnet" onPress={onOpenJournal} />
        </Band>
      ) : (
        <Band bottom style={{ gap: spacing.sm }}>
          <AmaniText variant="reading">
            Votre journée rejoint la bande de votre carnet. Revenez quand vous voulez : un jour sans
            trait n’est pas un jour raté.
          </AmaniText>
          <Button label="Voir ma bande" onPress={onOpenJournal} />
          <Button label="Retour à aujourd’hui" variant="outline" onPress={onHome} />
        </Band>
      )}
    </Screen>
  );
}
