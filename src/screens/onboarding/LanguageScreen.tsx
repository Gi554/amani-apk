import { View } from 'react-native';
import {
  AmaniText,
  Band,
  BubblesIllustration,
  Button,
  ChoiceList,
  Screen,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

export interface LanguageOption {
  /** Code de langue, par exemple `fr`. */
  value: string;
  /** Nom de la langue dans sa propre orthographe, par exemple « Fɔ̀ngbè ». */
  label: string;
}

export interface LanguageScreenProps {
  /** Uniquement les langues réellement traduites dans l'app. */
  languages: readonly LanguageOption[];
  selected: string;
  onSelect: (value: string) => void;
  onContinue: () => void;
  onBack?: () => void;
}

export function LanguageScreen({
  languages,
  selected,
  onSelect,
  onContinue,
  onBack,
}: LanguageScreenProps) {
  return (
    <Screen backdrop="formes">
      <Band top bottom grow>
        <TopBar onBack={onBack} />
        <View style={{ marginVertical: spacing.lg }}>
          <BubblesIllustration />
        </View>
        <View>
          <AmaniText variant="title" style={{ marginBottom: spacing.md }}>
            Dans quelle langue on se parle ?
          </AmaniText>
          <ChoiceList
            accessibilityLabel="Langue de l’application"
            options={languages}
            selected={selected}
            onSelect={onSelect}
          />
          <Button label="Continuer" onPress={onContinue} style={{ marginTop: spacing.lg }} />
        </View>
      </Band>
    </Screen>
  );
}
