import { useWindowDimensions } from 'react-native';
import { AmaniText, Band, Button, Screen } from '../../components';
import { spacing } from '../../theme';
import { SessionTicket } from './SessionTicket';

export interface SessionWonScreenProps {
  minutes: number;
  /** Dernier jour pour la prendre, par exemple « 31 mars ». */
  usableUntil: string;
  onChooseProfessional: () => void;
  onKeep: () => void;
}

export function SessionWonScreen({
  minutes,
  usableUntil,
  onChooseProfessional,
  onKeep,
}: SessionWonScreenProps) {
  const { width } = useWindowDimensions();
  return (
    <Screen>
      <Band color="mango" top grow style={{ justifyContent: 'center' }}>
        <SessionTicket width={Math.min(width - spacing.xxl, 340)} />
        <AmaniText variant="title" style={{ marginTop: spacing.lg }}>
          Votre séance est offerte.
        </AmaniText>
        <AmaniText variant="heading">
          {`Vous l’avez gagnée, ${minutes} minutes rien qu’à vous.`}
        </AmaniText>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        <Button label="Choisir quelqu’un" onPress={onChooseProfessional} />
        <Button label="La garder pour plus tard" variant="outline" onPress={onKeep} />
        <AmaniText align="center" color="inkMuted">
          {`Elle vous attend jusqu’au ${usableUntil}.`}
        </AmaniText>
      </Band>
    </Screen>
  );
}
