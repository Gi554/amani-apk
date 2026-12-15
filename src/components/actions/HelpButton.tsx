import { radii, sizes, spacing, useTheme } from '../../theme';
import { AmaniText } from '../text/AmaniText';
import { PressableScale } from './PressableScale';

export interface HelpButtonProps {
  onPress: () => void;
}

/** Accès à l'aide sur les écrans sans barre d'onglets. */
export function HelpButton({ onPress }: HelpButtonProps) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel="Aide"
      accessibilityHint="Ouvre les numéros d’urgence et l’alerte"
      style={{
        minHeight: sizes.touch,
        justifyContent: 'center',
        paddingHorizontal: spacing.md,
        borderRadius: radii.round,
        backgroundColor: colors.help,
      }}
    >
      <AmaniText variant="bodyStrong" color="onHelp">
        Aide
      </AmaniText>
    </PressableScale>
  );
}
