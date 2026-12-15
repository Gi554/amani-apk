import { useRef, useState, type ComponentRef } from 'react';
import { View, type TextInput } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  ChipGroup,
  Icon,
  Screen,
  TextField,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import { STEP_COUNT, type SignupGender, type StepProps } from './types';

const genders: readonly { value: SignupGender; label: string }[] = [
  { value: 'FEMALE', label: 'Femme' },
  { value: 'MALE', label: 'Homme' },
];

const tooShort = (value: string) => value.trim().length < 2;

export function IdentityStep({ draft, onChange, onNext, onBack }: StepProps) {
  const [checked, setChecked] = useState(false);
  const lastNameInput = useRef<ComponentRef<typeof TextInput>>(null);
  const { firstName, lastName, gender, usePseudonym } = draft;

  return (
    <Screen>
      <Band color="lilac" top grow>
        <TopBar onBack={onBack} caption={`2 sur ${STEP_COUNT}`} />
        <View style={{ flexGrow: 1, minHeight: spacing.lg }} />
        <AmaniText variant="title">Votre identité, pour l’équipe Amani</AmaniText>
        <AmaniText style={{ marginTop: spacing.sm }}>
          {usePseudonym
            ? `Les spécialistes verront « ${draft.pseudonym.trim()} », pas ce nom.`
            : 'Les spécialistes verront ce nom. Vous pourrez prendre un pseudonyme plus tard.'}
        </AmaniText>
      </Band>
      <Band bottom>
        <TextField
          label="Prénom"
          value={firstName}
          onChangeText={(value) => onChange({ firstName: value })}
          error={checked && tooShort(firstName) ? 'Deux lettres au moins.' : undefined}
          maxLength={100}
          autoComplete="given-name"
          autoCapitalize="words"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => lastNameInput.current?.focus()}
        />
        <TextField
          ref={lastNameInput}
          label="Nom"
          value={lastName}
          onChangeText={(value) => onChange({ lastName: value })}
          error={checked && tooShort(lastName) ? 'Deux lettres au moins.' : undefined}
          maxLength={100}
          autoComplete="family-name"
          autoCapitalize="words"
          returnKeyType="done"
        />
        <AmaniText variant="bodyStrong" style={{ marginBottom: spacing.xs }}>
          Vous êtes
        </AmaniText>
        <ChipGroup
          accessibilityLabel="Vous êtes"
          options={genders}
          selected={gender ? [gender] : []}
          onToggle={(value) => onChange({ gender: value })}
        />
        {checked && !gender ? (
          <View
            accessibilityLiveRegion="polite"
            style={{ flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xs }}
          >
            <Icon name="alert" size={20} />
            <AmaniText variant="captionStrong">Choisissez une réponse.</AmaniText>
          </View>
        ) : (
          <AmaniText variant="caption" color="inkMuted" style={{ marginTop: spacing.xs }}>
            Sert à choisir l’image affichée à la place de votre photo.
          </AmaniText>
        )}
        <Button
          label="Continuer"
          onPress={() => {
            setChecked(true);
            if (!tooShort(firstName) && !tooShort(lastName) && gender) onNext();
          }}
          style={{ marginTop: spacing.lg }}
        />
      </Band>
    </Screen>
  );
}
