import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  CansIllustration,
  HelpButton,
  Screen,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

export interface CallInterruptedScreenProps {
  professionalName: string;
  /** Absent si la salle ne peut plus être ouverte. */
  onRejoin?: () => void;
  /** Ferme l'appel sur le serveur aussi. Absent s'il est déjà fermé. */
  onEndForBoth?: () => void;
  onClose: () => void;
  onHelp: () => void;
  busy?: boolean;
  /** La personne n'avait pas encore répondu : il n'y a pas eu de conversation à couper. */
  unanswered?: boolean;
}

/** La communication est perdue. À n'afficher qu'une fois micro et caméra vraiment coupés. */
export function CallInterruptedScreen({
  professionalName,
  onRejoin,
  onEndForBoth,
  onClose,
  onHelp,
  busy = false,
  unanswered = false,
}: CallInterruptedScreenProps) {
  const short = useWindowDimensions().height < 800;
  return (
    <Screen darkTop animated={false}>
      <Band color="night" tone="call" top bottom grow>
        <TopBar right={<HelpButton onPress={onHelp} />} />
        <View style={{ flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.xl }}>
          <View style={{ marginBottom: short ? spacing.md : spacing.xl }}>
            <CansIllustration width={short ? 180 : 290} />
          </View>
          <AmaniText variant="title" accessibilityLiveRegion="assertive">
            {unanswered ? 'L’attente s’est interrompue.' : 'L’appel s’est coupé.'}
          </AmaniText>
          <AmaniText variant="reading" style={{ marginTop: spacing.sm }}>
            {unanswered
              ? `${professionalName} n’a pas encore répondu. Votre rendez-vous n’est pas annulé : vous pouvez revenir dans la salle depuis votre agenda. Votre micro et votre caméra sont coupés.`
              : `La connexion avec ${professionalName} est perdue. Vous n’avez rien fait de mal. Votre micro et votre caméra sont coupés.`}
          </AmaniText>
        </View>
        <View style={{ gap: spacing.sm }}>
          {onRejoin ? (
            <Button label="Revenir dans la salle" onPress={onRejoin} loading={busy} />
          ) : null}
          <Button
            label="Quitter"
            variant={onRejoin ? 'outline' : 'primary'}
            onPress={onClose}
            disabled={busy}
          />
          {onEndForBoth ? (
            <TextLink
              align="center"
              label="Terminer l’appel pour les deux"
              onPress={onEndForBoth}
              disabled={busy}
            />
          ) : null}
        </View>
      </Band>
    </Screen>
  );
}
