import { radii, sizes, useTheme } from '../../theme';
import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/iconPaths';
import { PressableScale } from './PressableScale';

export interface IconButtonProps {
  icon: IconName;
  /** Obligatoire : seul texte connu du lecteur d'écran. */
  label: string;
  onPress: () => void;
  /** Fond plein, par exemple pour envoyer un message. */
  solid?: boolean;
  /** Pour un bouton à deux états, comme un favori. */
  selected?: boolean;
  disabled?: boolean;
}

export function IconButton({
  icon,
  label,
  onPress,
  solid = false,
  selected,
  disabled = false,
}: IconButtonProps) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      style={{
        width: sizes.touch,
        height: sizes.touch,
        borderRadius: radii.round,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: solid ? colors.action : 'transparent',
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <Icon name={icon} color={solid ? colors.onAction : colors.ink} filled={selected} />
    </PressableScale>
  );
}
