import { View } from 'react-native';
import { AmaniText, Band, Button, PersonScene, Screen } from '../../components';
import { spacing } from '../../theme';
import { moment } from './format';

export interface BookingDoneScreenProps {
  professionalName: string;
  photoUrl: string | null;
  date: string | null;
  /** Le spécialiste a déjà confirmé. */
  confirmed: boolean;
  /** Séance réglée, ou gratuite. */
  settled: boolean;
  onAgenda: () => void;
  onHome: () => void;
}

export function BookingDoneScreen({
  professionalName,
  photoUrl,
  date,
  confirmed,
  settled,
  onAgenda,
  onHome,
}: BookingDoneScreenProps) {
  return (
    <Screen>
      <Band color="lavender" top grow>
        <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }}>
          <PersonScene name={professionalName} uri={photoUrl} width={330} motion="waiting" />
        </View>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        <AmaniText variant="title">
          {confirmed ? 'C’est confirmé.' : `${professionalName} a reçu votre demande.`}
        </AmaniText>
        <AmaniText>
          {[
            date ? `${moment(date)}.` : null,
            confirmed ? null : 'Sa réponse arrivera dans votre agenda.',
          ]
            .filter(Boolean)
            .join(' ')}
        </AmaniText>
        {settled ? null : (
          <AmaniText>Il reste à régler la séance. Vous pouvez le faire depuis l’agenda.</AmaniText>
        )}
        <Button label="Voir mon agenda" onPress={onAgenda} style={{ marginTop: spacing.xs }} />
        <Button label="Retour à aujourd’hui" variant="outline" onPress={onHome} />
      </Band>
    </Screen>
  );
}
