import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  DiaryIllustration,
  Screen,
  TabBar,
  type TabKey,
} from '../../components';
import { spacing } from '../../theme';

export interface JournalInvitationScreenProps {
  onCreateAccount: () => void;
  onLogin: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
}

/** Onglet Carnet sans compte : dit pourquoi il en faut un, au lieu d'ouvrir la connexion d'un coup. */
export function JournalInvitationScreen({
  onCreateAccount,
  onLogin,
  onSelectTab,
  onHelp,
}: JournalInvitationScreenProps) {
  const { height, width, fontScale } = useWindowDimensions();
  const narrow = height < 700 || width / fontScale < 340;
  return (
    <Screen footer={<TabBar active="journal" onSelect={onSelectTab} onHelp={onHelp} />}>
      <Band color="lavender" top>
        <View style={{ paddingVertical: spacing.lg }}>
          <DiaryIllustration width={narrow ? 170 : 230} />
        </View>
      </Band>
      <Band grow>
        <AmaniText variant="title">Un carnet à vous</AmaniText>
        <AmaniText style={{ marginTop: spacing.sm, marginBottom: spacing.lg }}>
          Notez vos journées et voyez ce qui change avec le temps. Il faut un compte pour retrouver
          vos pages.
        </AmaniText>
        <View style={{ gap: spacing.sm }}>
          <Button label="Créer mon compte" onPress={onCreateAccount} />
          <Button label="J’ai déjà un compte" variant="outline" onPress={onLogin} />
        </View>
      </Band>
    </Screen>
  );
}
