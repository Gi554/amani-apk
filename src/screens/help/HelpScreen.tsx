import { View } from 'react-native';
import { AmaniText, Band, Button, Notice, Screen, TextLink, TopBar } from '../../components';
import { spacing } from '../../theme';
import { EmergencyCalls } from './EmergencyCalls';
import { HandsIllustration } from './HandsIllustration';
import type { EmergencyContact } from './types';

export interface HelpScreenProps {
  contacts: readonly EmergencyContact[];
  onCall: (number: string) => void;
  /**
   * Ouvre le décompte avant l'alerte. À ne fournir que si une alerte réelle peut partir :
   * personne connectée et serveur de production. Sans elle, l'alerte n'est pas proposée.
   */
  onAlert?: () => void;
  /** Le décompte s'est arrêté parce que l'application a quitté l'écran : aucune alerte n'est partie. */
  interrupted?: boolean;
  onGrounding: () => void;
  onBack: () => void;
}

/** Le rouge ne sert qu'à l'appel. L'écran reste doux : tout en rouge, il ajouterait de la panique. */
export function HelpScreen({
  contacts,
  onCall,
  onAlert,
  interrupted = false,
  onGrounding,
  onBack,
}: HelpScreenProps) {
  return (
    <Screen plain animated={false}>
      <Band color="lavender" top grow style={{ paddingBottom: 0 }}>
        <TopBar onBack={onBack} />
        <AmaniText variant="title" style={{ marginTop: 'auto' }}>
          On va chercher de l’aide.
        </AmaniText>
        <View style={{ marginHorizontal: -spacing.gutter }}>
          <HandsIllustration />
        </View>
      </Band>
      <Band bottom>
        {interrupted && onAlert ? (
          <Notice message="Le décompte s’est arrêté quand vous avez quitté l’écran. Aucune alerte n’est partie." />
        ) : null}
        <AmaniText variant="label" style={{ marginBottom: spacing.xs }}>
          En danger immédiat
        </AmaniText>
        <EmergencyCalls contacts={contacts} onCall={onCall} />
        {onAlert ? (
          <>
            <AmaniText variant="label" style={{ marginTop: spacing.lg }}>
              Besoin d’une personne d’Amani
            </AmaniText>
            <AmaniText style={{ marginTop: spacing.xxs, marginBottom: spacing.sm }}>
              Nous prévenons une personne disponible. Elle peut vous écrire ou vous appeler.
            </AmaniText>
            <Button label="Prévenir quelqu’un" onPress={onAlert} />
          </>
        ) : null}
        <TextLink align="center" label="Rester avec moi en attendant" onPress={onGrounding} />
      </Band>
    </Screen>
  );
}
