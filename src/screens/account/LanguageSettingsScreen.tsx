import { AmaniText, Band, ChoiceList, Notice, Screen, TopBar } from '../../components';
import { spacing } from '../../theme';

export interface AppLanguage {
  /** Code de langue, par exemple `fr`. */
  value: string;
  /** Nom de la langue dans sa propre orthographe, par exemple « Fɔ̀ngbè ». */
  label: string;
}

export interface LanguageSettingsScreenProps {
  /** Uniquement les langues réellement traduites dans l'app. */
  languages: readonly AppLanguage[];
  selected: string;
  onSelect: (value: string) => void;
  onBack: () => void;
  /** Par exemple un choix qui n'a pas pu être gardé. */
  error?: string | null;
}

/** Le choix s'applique tout de suite, sans bouton à valider. */
export function LanguageSettingsScreen({
  languages,
  selected,
  onSelect,
  onBack,
  error,
}: LanguageSettingsScreenProps) {
  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar onBack={onBack} />
        <AmaniText variant="title" style={{ marginTop: spacing.xl }}>
          Dans quelle langue on se parle ?
        </AmaniText>
      </Band>
      <Band bottom grow>
        {error ? <Notice message={error} /> : null}
        <ChoiceList
          accessibilityLabel="Langue de l’application"
          options={languages}
          selected={selected}
          onSelect={(value) => {
            if (value !== selected) onSelect(value);
          }}
        />
        {languages.length === 1 ? (
          <AmaniText style={{ marginTop: spacing.md }}>
            C’est la seule langue disponible pour le moment.
          </AmaniText>
        ) : null}
        <AmaniText style={{ marginTop: spacing.md }}>
          Les langues parlées par chaque spécialiste sont écrites sur son profil.
        </AmaniText>
      </Band>
    </Screen>
  );
}
