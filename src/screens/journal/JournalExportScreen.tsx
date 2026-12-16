import { useState } from 'react';
import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  ChipGroup,
  Divided,
  Notice,
  Screen,
  SwitchRow,
  TextField,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

export type JournalExportPeriod = 'month' | 'quarter' | 'all';

export interface JournalExportValues {
  /** Trente jours, trois mois, ou tout. */
  period: JournalExportPeriod;
  /** Mesures, émotions et contexte de chaque jour, sans les notes. */
  includeDays: boolean;
  /** Notes du jour et pages écrites. */
  includeTexts: boolean;
  /** Protège le PDF. Ne pas l'enregistrer ni l'envoyer ailleurs. */
  password: string;
}

export interface JournalExportScreenProps {
  onExport: (values: JournalExportValues) => void;
  onBack: () => void;
  exporting?: boolean;
  error?: string | null;
}

const MIN_PASSWORD = 10;

const periods: readonly { value: JournalExportPeriod; label: string }[] = [
  { value: 'month', label: '30 jours' },
  { value: 'quarter', label: '3 mois' },
  { value: 'all', label: 'Tout' },
];

/** Les textes sont exclus au départ : ce sont eux qui en disent le plus. */
export function JournalExportScreen({
  onExport,
  onBack,
  exporting = false,
  error,
}: JournalExportScreenProps) {
  const [period, setPeriod] = useState<JournalExportPeriod>('month');
  const [includeDays, setIncludeDays] = useState(true);
  const [includeTexts, setIncludeTexts] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [checked, setChecked] = useState(false);
  const nothing = !includeDays && !includeTexts;
  const short = password.trim().length < MIN_PASSWORD;
  const different = password !== confirmation;

  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar onBack={onBack} />
        <AmaniText variant="title" style={{ marginTop: spacing.xl }}>
          Emporter mon carnet
        </AmaniText>
        <AmaniText variant="reading" style={{ marginTop: spacing.xs }}>
          Un PDF protégé par un mot de passe que vous choisissez.
        </AmaniText>
      </Band>
      <Band bottom grow>
        <ChipGroup
          accessibilityLabel="Période à emporter"
          options={periods}
          selected={[period]}
          onToggle={value=>{if(!exporting)setPeriod(value);}}
        />
        <View style={{ marginVertical: spacing.sm }}>
          <Divided>
            <SwitchRow
              label="Les voix du jour"
              description="Humeur, énergie, tension, sommeil et mots choisis"
              value={includeDays}
              onChange={setIncludeDays}
              disabled={exporting}
            />
            <SwitchRow
              label="Mes textes"
              description="Notes du jour et pages écrites"
              value={includeTexts}
              onChange={setIncludeTexts}
              disabled={exporting}
            />
          </Divided>
        </View>
        {checked && nothing ? <Notice message="Choisissez au moins un contenu." /> : null}
        <TextField
          password
          label="Mot de passe du PDF"
          hint="Dix caractères au moins. Amani ne le garde pas et ne pourra pas le retrouver."
          value={password}
          onChangeText={value=>{if(!exporting)setPassword(value);}}
          error={checked && short ? 'Dix caractères au moins.' : undefined}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
        />
        <TextField
          password
          label="Le même mot de passe"
          value={confirmation}
          onChangeText={value=>{if(!exporting)setConfirmation(value);}}
          error={
            checked && !short && different ? 'Les deux mots de passe sont différents.' : undefined
          }
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
        />
        {error ? <Notice message={error} /> : null}
        <View style={{ marginTop: spacing.xs }}>
          <Button
            label="Créer le PDF"
            loading={exporting}
            onPress={() => {
              setChecked(true);
              if (nothing || short || different || exporting) return;
              onExport({ period, includeDays, includeTexts, password });
              setChecked(false);setPassword('');setConfirmation('');
            }}
          />
        </View>
      </Band>
    </Screen>
  );
}
