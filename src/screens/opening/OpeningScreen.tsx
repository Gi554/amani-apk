import { View } from 'react-native';
import { AmaniMarkIntro } from '../../animations';
import { AmaniText, Band, Screen } from '../../components';
import { spacing } from '../../theme';

export interface OpeningScreenProps {
  /** Le logo est complet. Sans animation, appelé dès l'affichage. */
  onFinish: () => void;
}

/** Ouverture au lancement à froid, sur le fond clair de l'app (sombre la nuit). */
export function OpeningScreen({ onFinish }: OpeningScreenProps) {
  return (
    <Screen>
      <Band top bottom grow>
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl }}
        >
          <AmaniMarkIntro onFinish={onFinish} />
          <AmaniText variant="title" importantForAccessibility="no">
            Amani
          </AmaniText>
        </View>
      </Band>
    </Screen>
  );
}
