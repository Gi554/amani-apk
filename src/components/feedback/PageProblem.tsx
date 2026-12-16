import { View } from 'react-native';
import { spacing } from '../../theme';
import { Button } from '../actions/Button';
import { CansIllustration } from '../illustrations/friends/CansIllustration';
import { AmaniText } from '../text/AmaniText';

export interface PageProblemProps {
  message: string;
  onRetry?: () => void;
}

/** Page entière impossible à afficher. Dans une page déjà remplie, utiliser `Notice`. */
export function PageProblem({ message, onRetry }: PageProblemProps) {
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.lg }}
    >
      <CansIllustration />
      <AmaniText variant="reading" align="center">
        {message}
      </AmaniText>
      {onRetry ? (
        <Button label="Réessayer" onPress={onRetry} style={{ alignSelf: 'stretch' }} />
      ) : null}
    </View>
  );
}
