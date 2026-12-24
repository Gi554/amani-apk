import { View } from 'react-native';
import {
  AmaniMark,
  AmaniText,
  Band,
  ChoiceList,
  Divided,
  Screen,
  SwitchRow,
  TopBar,
} from '../../components';
import { brandColors, PaperSurface, radii, spacing, useTheme, type ThemePreference } from '../../theme';

/** Un réglage disponible sur ce téléphone. Absent : la ligne n'est pas affichée. */
export interface Setting {
  value: boolean;
  onChange: (value: boolean) => void;
}

export interface PrivacyScreenProps {
  /** Masque l'heure et la personne, à l'accueil et dans les notifications. */
  discreet: Setting;
  /** Empreinte ou code du téléphone. */
  lock?: Setting;
  /** Interdit les captures d'écran. */
  blockScreenshots?: Setting;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  onBack: () => void;
}

const themes: readonly { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Comme le téléphone' },
  { value: 'light', label: 'Jour' },
  { value: 'dark', label: 'Nuit' },
];

export function PrivacyScreen({
  discreet,
  lock,
  blockScreenshots,
  theme,
  onThemeChange,
  onBack,
}: PrivacyScreenProps) {
  const { colors, scheme, season } = useTheme();
  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar onBack={onBack} />
        <AmaniText variant="title" style={{ marginBottom: spacing.md }}>
          Un téléphone passe parfois de main en main.
        </AmaniText>
        <View
          accessible
          accessibilityLabel={`Exemple de notification : ${
            discreet.value
              ? 'Rappel. Vous avez un moment réservé.'
              : 'Amani. Séance aujourd’hui à 14 h 30.'
          }`}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
            padding: spacing.md,
            borderRadius: radii.sheet,
            backgroundColor: colors.paper,
          }}
        >
          <AmaniMark
            width={44}
            decorative
            color={season && scheme === 'light' ? brandColors.violet : undefined}
          />
          <PaperSurface>
            <View style={{ flex: 1 }}>
              <AmaniText variant="bodyStrong">{discreet.value ? 'Rappel' : 'Amani'}</AmaniText>
              <AmaniText>
                {discreet.value ? 'Vous avez un moment réservé.' : 'Séance aujourd’hui à 14 h 30.'}
              </AmaniText>
            </View>
          </PaperSurface>
        </View>
        <AmaniText variant="caption" style={{ marginTop: spacing.xs }}>
          Exemple de notification
        </AmaniText>
      </Band>
      <Band bottom>
        <Divided>
          <SwitchRow
            label="Tout rendre discret"
            description="Sur l’accueil et dans les notifications"
            {...discreet}
          />
          {lock ? (
            <SwitchRow
              label="Verrouiller l’application"
              description="Avec l’empreinte ou le code du téléphone. Le verrouillage masque aussi l’aperçu récent et bloque les captures."
              {...lock}
            />
          ) : null}
          {blockScreenshots ? (
            <SwitchRow label="Bloquer les captures d’écran" {...blockScreenshots} disabled={lock?.value} value={!!lock?.value || blockScreenshots.value} />
          ) : null}
        </Divided>
        <AmaniText variant="heading" style={{ marginTop: spacing.lg }}>
          Apparence
        </AmaniText>
        <ChoiceList
          accessibilityLabel="Apparence"
          options={themes}
          selected={theme}
          onSelect={onThemeChange}
        />
      </Band>
    </Screen>
  );
}
