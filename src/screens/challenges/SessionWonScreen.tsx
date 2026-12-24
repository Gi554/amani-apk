import { useWindowDimensions } from 'react-native';
import { AmaniText, Band, Button, Screen } from '../../components';
import { spacing } from '../../theme';
import { NOT_THERAPY } from './notTherapy';
import { SessionTicket } from './SessionTicket';

export interface SessionWonScreenProps {
  minutes: number;
  /** Dernier jour pour la prendre, par exemple « 31 mars ». */
  usableUntil: string;
  onChooseReferent: () => void;
  onKeep: () => void;
}

export function SessionWonScreen({
  minutes,
  usableUntil,
  onChooseReferent,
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
          {`Vous l’avez gagnée, ${minutes} minutes avec un référent spirituel.`}
        </AmaniText>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        <AmaniText>{NOT_THERAPY}</AmaniText>
        <Button label="Choisir un référent spirituel" onPress={onChooseReferent} />
        <Button label="La garder pour plus tard" variant="outline" onPress={onKeep} />
        <AmaniText align="center" color="inkMuted">
          {`Elle vous attend jusqu’au ${usableUntil}.`}
        </AmaniText>
      </Band>
    </Screen>
  );
}
