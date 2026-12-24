import { useState } from 'react';
import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Icon,
  Screen,
  SwitchRow,
  TextField,
  Thumb,
  TopBar,
} from '../../components';
import { radii, PaperSurface, spacing, useTheme } from '../../theme';
import { STEP_COUNT, type StepProps } from './types';

export function PseudonymStep({ draft, onChange, onNext, onBack }: StepProps) {
  const { colors } = useTheme();
  const [checked, setChecked] = useState(false);
  const { usePseudonym, pseudonym } = draft;
  const missing = usePseudonym && !pseudonym.trim();

  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar onBack={onBack} caption={`1 sur ${STEP_COUNT}`} />
        <AmaniText variant="title">Ici, vous choisissez votre nom.</AmaniText>
        <View
          accessible
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
            marginTop: spacing.md,
            padding: spacing.sm,
            borderRadius: radii.sheet,
            backgroundColor: colors.paper,
          }}
        >
          <PaperSurface>
            <Thumb>
              <Icon name="eye" />
            </Thumb>
            <View style={{ flex: 1 }}>
              <AmaniText variant="caption">Les spécialistes et les groupes verront</AmaniText>
              <AmaniText variant="label">
                {usePseudonym ? pseudonym.trim() || 'votre pseudonyme' : 'votre prénom et votre nom'}
              </AmaniText>
            </View>
          </PaperSurface>
        </View>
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
          onChange={(value) => onChange({ usePseudonym: value })}
        />
        {usePseudonym ? (
          <TextField
            label="Pseudonyme"
            value={pseudonym}
            onChangeText={(value) => onChange({ pseudonym: value })}
            hint="L’équipe Amani, elle, garde accès à votre identité."
            error={checked && missing ? 'Choisissez un pseudonyme, ou désactivez l’option.' : undefined}
            maxLength={30}
            autoComplete="off"
            autoCorrect={false}
            returnKeyType="done"
          />
        ) : null}
        <Button
          label="Continuer"
          onPress={() => {
            setChecked(true);
            if (!missing) onNext();
          }}
          style={{ marginTop: spacing.xs }}
        />
      </Band>
    </Screen>
  );
}
