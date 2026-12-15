import { View } from 'react-native';
import { AmaniText, Button } from '../../components';
import { spacing } from '../../theme';
import type { EmergencyContact } from './types';

export interface EmergencyCallsProps {
  /** Vide si aucun numéro n'est vérifié pour ce pays : l'écran le dit, sans en inventer. */
  contacts: readonly EmergencyContact[];
  onCall: (number: string) => void;
}

export function EmergencyCalls({ contacts, onCall }: EmergencyCallsProps) {
  if (contacts.length === 0) {
    return (
      <AmaniText variant="bodyStrong">
        Appelez les services d’urgence de votre pays, ou demandez à une personne proche de le faire.
      </AmaniText>
    );
  }
  return (
    <View style={{ gap: spacing.sm }}>
      {contacts.map(({ label, number }) => (
        <View key={`${label}-${number}`}>
          <Button
            label={`Appeler le ${number}`}
            icon="phone"
            variant="help"
            accessibilityHint={label}
            onPress={() => onCall(number)}
          />
          <AmaniText
            variant="caption"
            align="center"
            importantForAccessibility="no"
            style={{ marginTop: spacing.xxs }}
          >
            {label}
          </AmaniText>
        </View>
      ))}
    </View>
  );
}
