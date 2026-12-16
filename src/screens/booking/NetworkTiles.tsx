import { View } from 'react-native';
import { AmaniText, Icon, PressableScale } from '../../components';
import { borders, radii, sizes, spacing, useTheme } from '../../theme';
import type { PaymentNetwork } from './types';

const networks: readonly { value: PaymentNetwork; name: string; service?: string }[] = [
  { value: 'mtn', name: 'MTN', service: 'MoMo' },
  { value: 'moov', name: 'Moov', service: 'Money' },
  { value: 'celtiis_bj', name: 'Celtiis' },
];

export interface NetworkTilesProps {
  selected: PaymentNetwork;
  onSelect: (network: PaymentNetwork) => void;
}

/** Trois grandes tuiles à toucher. Pas de logo : ils appartiennent aux opérateurs. */
export function NetworkTiles({ selected, onSelect }: NetworkTilesProps) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Moyen de paiement"
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}
    >
      {networks.map(({ value, name, service }) => {
        const checked = value === selected;
        return (
          <PressableScale
            key={value}
            onPress={() => onSelect(value)}
            accessibilityRole="radio"
            accessibilityLabel={[name, service].filter(Boolean).join(' ')}
            accessibilityState={{ checked }}
            containerStyle={{ flexGrow: 1, flexBasis: 96 }}
            style={{
              alignItems: 'center',
              gap: spacing.xxs,
              paddingVertical: spacing.md,
              paddingHorizontal: spacing.xs,
              borderRadius: radii.bubble,
              backgroundColor: checked ? colors.action : colors.lavender,
            }}
          >
            <View
              style={{
                width: sizes.icon,
                height: sizes.icon,
                borderRadius: radii.round,
                borderWidth: borders.control,
                borderColor: checked ? colors.onAction : colors.ink,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {checked ? <Icon name="check" size={16} color={colors.onAction} /> : null}
            </View>
            <AmaniText variant="label" color={checked ? 'onAction' : 'ink'}>
              {name}
            </AmaniText>
            {/* Une ligne vide garde les trois noms à la même hauteur. */}
            <AmaniText color={checked ? 'onAction' : 'ink'}>{service ?? '\u00a0'}</AmaniText>
          </PressableScale>
        );
      })}
    </View>
  );
}
