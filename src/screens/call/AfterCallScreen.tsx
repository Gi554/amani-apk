import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  CupIllustration,
  Notice,
  Screen,
  TextLink,
  VoiceLine,
} from '../../components';
import { illustrationColors, radii, spacing } from '../../theme';

export interface AfterCallScreenProps {
  onWritePage: () => void;
  onHome: () => void;
  onFindProfessional: () => void;
  /** Par exemple une fin d'appel non confirmée par le serveur. */
  notice?: string | null;
}

export function AfterCallScreen({
  onWritePage,
  onHome,
  onFindProfessional,
  notice,
}: AfterCallScreenProps) {
  return (
    <Screen>
      <Band color="lavender" top grow>
        <View
          style={{ flexGrow: 1, justifyContent: 'center', marginHorizontal: -spacing.gutter }}
        >
          <View
            style={{
              width: 270,
              height: 270,
              alignSelf: 'center',
              justifyContent: 'center',
              borderRadius: radii.round,
              backgroundColor: illustrationColors.mango,
            }}
          >
            <CupIllustration width={190} />
          </View>
          <VoiceLine voice={{ mood: 3, energy: 2, anxiety: 1, sleep: 5 }} height={100} animated />
        </View>
        <AmaniText variant="title">Prenez une minute avant de repartir.</AmaniText>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        {notice ? <Notice message={notice} /> : null}
        <Button label="Écrire ce que je retiens" onPress={onWritePage} />
        <Button label="Revenir à aujourd’hui" variant="outline" onPress={onHome} />
        <AmaniText color="inkMuted" style={{ marginTop: spacing.xs }}>
          Vous avez le droit de changer de personne, sans vous justifier.
        </AmaniText>
        <TextLink label="Voir d’autres profils" onPress={onFindProfessional} />
      </Band>
    </Screen>
  );
}
