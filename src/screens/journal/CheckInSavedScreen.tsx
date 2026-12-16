import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  MoonIllustration,
  Notice,
  Screen,
  SunIllustration,
  TextLink,
  VoiceLine,
  type Voice,
} from '../../components';
import { spacing } from '../../theme';

export interface CheckInSavedScreenProps {
  voice: Voice;
  onOpenJournal: () => void;
  onHome: () => void;
  onFindProfessional: () => void;
  onBreathe: () => void;
  onHelp: () => void;
  /** Visibilité confirmée par le serveur. */
  shared?: boolean;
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
  shared = false,
}: CheckInSavedScreenProps) {
  const visibility = shared ? (
    <Notice icon="eye" message="Vos accompagnants peuvent voir cette journée, sans la note." />
  ) : null;
  return (
    // Une journée lourde propose l'aide : le fond reste uni.
    <Screen backdrop={isHeavy(voice) ? undefined : 'formes'}>
      <Band top grow>
        <View
          style={{
            flexGrow: 1,
            justifyContent: 'center',
            marginHorizontal: -spacing.gutter,
            paddingVertical: spacing.lg,
          }}
        >
          {isHeavy(voice) ? (
            <MoonIllustration />
          ) : (
            <View style={{ marginBottom: -spacing.xxl }}>
              <SunIllustration />
            </View>
          )}
          <VoiceLine voice={voice} height={150} animated />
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
          {visibility}
          <TextLink align="center" label="Juste voir mon carnet" onPress={onOpenJournal} />
        </Band>
      ) : (
        <Band bottom style={{ gap: spacing.sm }}>
          {visibility}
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
