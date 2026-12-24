import { useWindowDimensions } from 'react-native';
import { AmaniText, Band, Button, Screen, TextLink } from '../../components';
import { spacing } from '../../theme';
import { SessionTicket } from './SessionTicket';

export interface SessionReservedScreenProps {
  /** Mois épuisé, avec son article : « de janvier ». */
  month: string;
  /** Jour où la séance pourra être prise, par exemple « 1er février ». */
  availableFrom: string;
  /** `true` une fois le rappel accepté. */
  reminderSet?: boolean;
  onRemind: () => void;
  onOpenGroups: () => void;
  /** « Je ne peux pas attendre » ouvre l'aide, gratuite et sans condition. */
  onHelp: () => void;
}

/** Le budget du mois est épuisé : la séance gagnée est gardée, rien n'est perdu. */
export function SessionReservedScreen({
  month,
  availableFrom,
  reminderSet = false,
  onRemind,
  onOpenGroups,
  onHelp,
}: SessionReservedScreenProps) {
  const { width } = useWindowDimensions();
  return (
    <Screen>
      <Band color="lavender" top grow style={{ justifyContent: 'center' }}>
        <SessionTicket width={Math.min(width - spacing.xxl, 340)} />
        <AmaniText variant="title" style={{ marginTop: spacing.lg }}>
          Votre séance spirituelle est réservée.
        </AmaniText>
        <AmaniText variant="heading">
          {`Vous pourrez la prendre dès le ${availableFrom}.`}
        </AmaniText>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        <AmaniText>
          {`Les séances offertes ${month} sont toutes parties. La vôtre passera en premier.`}
        </AmaniText>
        {reminderSet ? (
          <AmaniText variant="bodyStrong" accessibilityLiveRegion="polite">
            {`C’est noté, on vous prévient le ${availableFrom}.`}
          </AmaniText>
        ) : (
          <Button label={`Me prévenir le ${availableFrom}`} onPress={onRemind} />
        )}
        <Button label="Voir les groupes gratuits" variant="outline" onPress={onOpenGroups} />
        <TextLink label="Je ne peux pas attendre" align="center" onPress={onHelp} />
      </Band>
    </Screen>
  );
}
