import { useState } from 'react';
import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Notice,
  Screen,
  SwitchRow,
  TextField,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

export interface IdentityValues {
  usePseudonym: boolean;
  pseudonym: string;
  firstName: string;
  lastName: string;
}

export interface IdentityScreenProps {
  initial: IdentityValues;
  onSave: (values: IdentityValues) => void;
  onBack: () => void;
  saving?: boolean;
  error?: string | null;
}

export function IdentityScreen({
  initial,
  onSave,
  onBack,
  saving = false,
  error,
}: IdentityScreenProps) {
  const [values, setValues] = useState(initial);
  const [checked, setChecked] = useState(false);
  const patch = (next: Partial<IdentityValues>) =>
    setValues((current) => ({ ...current, ...next }));
  const { usePseudonym, pseudonym, firstName, lastName } = values;
  const missingPseudonym = usePseudonym && !pseudonym.trim();
  const shortFirst = firstName.trim().length < 2;
  const shortLast = lastName.trim().length < 2;
  const revealing = initial.usePseudonym && !usePseudonym;

  return (
    <Screen>
      <Band color="mango" top grow>
        <TopBar onBack={onBack} />
        <AmaniText variant="title" style={{ marginTop: 'auto' }}>
          Votre nom, vu par les autres
        </AmaniText>
      </Band>
      <Band bottom>
        <SwitchRow
          label="Utiliser un pseudonyme"
          description={
            usePseudonym
              ? 'Votre vrai nom reste caché aux spécialistes et aux groupes'
              : 'Votre vrai nom sera visible'
          }
          value={usePseudonym}
          onChange={(value) => patch({ usePseudonym: value })}
        />
        {revealing ? (
          <Notice message="Les personnes avec qui vous échangez déjà verront votre vrai nom." />
        ) : null}
        {usePseudonym ? (
          <TextField
            label="Pseudonyme"
            value={pseudonym}
            onChangeText={(value) => patch({ pseudonym: value })}
            error={checked && missingPseudonym ? 'Choisissez un pseudonyme.' : undefined}
            maxLength={30}
            autoCorrect={false}
            autoComplete="off"
          />
        ) : null}
        <TextField
          label="Prénom"
          value={firstName}
          onChangeText={(value) => patch({ firstName: value })}
          error={checked && shortFirst ? 'Deux lettres au moins.' : undefined}
          maxLength={100}
          autoComplete="given-name"
          autoCapitalize="words"
        />
        <TextField
          label="Nom"
          value={lastName}
          onChangeText={(value) => patch({ lastName: value })}
          error={checked && shortLast ? 'Deux lettres au moins.' : undefined}
          maxLength={100}
          autoComplete="family-name"
          autoCapitalize="words"
        />
        {error ? <Notice message={error} /> : null}
        <View style={{ marginTop: spacing.xs }}>
          <Button
            label="Enregistrer"
            loading={saving}
            onPress={() => {
              setChecked(true);
              if (missingPseudonym || shortFirst || shortLast) return;
              onSave({
                usePseudonym,
                pseudonym: pseudonym.trim(),
                firstName: firstName.trim(),
                lastName: lastName.trim(),
              });
            }}
          />
        </View>
      </Band>
    </Screen>
  );
}
