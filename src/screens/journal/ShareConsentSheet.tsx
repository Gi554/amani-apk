import { View } from 'react-native';
import { AmaniText, Button, Sheet, TextLink } from '../../components';
import { spacing } from '../../theme';

export interface ShareConsentSheetProps {
  visible: boolean;
  onShare: () => void;
  onClose: () => void;
}

/** Dit exactement ce qui devient visible, et pour qui. Fermer la feuille vaut un refus. */
export function ShareConsentSheet({ visible, onShare, onClose }: ShareConsentSheetProps) {
  return (
    <Sheet visible={visible} title="Partager cette journée ?" onClose={onClose}>
      <View style={{ gap: spacing.sm, marginBottom: spacing.md }}>
        <View>
          <AmaniText variant="bodyStrong">Ce qui sera visible</AmaniText>
          <AmaniText>
            L’humeur, l’énergie, la tension, le sommeil, vos émotions et d’où ça vient.
          </AmaniText>
        </View>
        <View>
          <AmaniText variant="bodyStrong">Ce qui reste à vous</AmaniText>
          <AmaniText>Votre note. Elle n’est jamais partagée.</AmaniText>
        </View>
        <View>
          <AmaniText variant="bodyStrong">Qui pourra voir</AmaniText>
          <AmaniText>
            Tous les spécialistes et bénévoles ayant un lien autorisé avec vous, y compris ceux qui
            vous accompagneront plus tard.
          </AmaniText>
        </View>
        <AmaniText>Vous pourrez retirer ce partage à tout moment.</AmaniText>
      </View>
      <Button label="Partager" onPress={onShare} />
      <TextLink align="center" label="Garder pour moi" onPress={onClose} />
    </Sheet>
  );
}
