import { View } from 'react-native';
import { AmaniMarkIntro } from '../../animations';
import { AmaniText, Band, Screen } from '../../components';
import { spacing } from '../../theme';

export interface OpeningScreenProps {
  /** Le logo est complet. Sans animation, appelé dès l'affichage. */
  onFinish: () => void;
}

/** Ouverture au lancement à froid. Le fond rose prolonge l'écran natif d'Android. */
export function OpeningScreen({ onFinish }: OpeningScreenProps) {
  return (
    <Screen>
      <Band color="rose" top bottom grow>
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl }}
        >
          <AmaniMarkIntro tone="onRose" onFinish={onFinish} />
          <AmaniText variant="title" importantForAccessibility="no">
            Amani
          </AmaniText>
        </View>
      </Band>
    </Screen>
  );
}
