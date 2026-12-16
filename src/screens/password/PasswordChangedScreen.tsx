import { View } from 'react-native';
import { AmaniText, Band, Button, KnotIllustration, Screen } from '../../components';
import { spacing } from '../../theme';

export interface PasswordChangedScreenProps {
  /** Le serveur n'ouvre pas de session : la personne se connecte avec son nouveau mot de passe. */
  onLogin: () => void;
}

export function PasswordChangedScreen({ onLogin }: PasswordChangedScreenProps) {
  return (
    <Screen>
      <Band color="lavender" top bottom grow>
        <View
          style={{ flexGrow: 1, justifyContent: 'center', marginHorizontal: -spacing.gutter }}
        >
          <KnotIllustration untied />
        </View>
        <AmaniText variant="title">C’est dénoué.</AmaniText>
        <AmaniText style={{ marginTop: spacing.sm, marginBottom: spacing.lg }}>
          Votre nouveau mot de passe est enregistré.
        </AmaniText>
        <Button label="Me connecter" onPress={onLogin} />
      </Band>
    </Screen>
  );
}
