import { useState, type ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  AnonymousPortrait,
  avatarCharacters,
  avatarColors,
  Band,
  Button,
  ChipGroup,
  Icon,
  Notice,
  PressableScale,
  Screen,
  surpriseAvatar,
  TextLink,
  TopBar,
  type AvatarCharacter,
  type AvatarChoice,
  type AvatarColor,
  type AvatarExtra,
} from '../../components';
import { borders, brandColors, radii, sizes, spacing, useTheme } from '../../theme';

const characterNames: Record<AvatarCharacter, string> = {
  amani: 'Amani',
  sun: 'Soleil',
  moon: 'Lune',
  cloud: 'Nuage',
  star: 'Étoile',
  mango: 'Mangue',
  cat: 'Chat',
  bird: 'Oiseau',
  afro: 'Personne à la coupe afro',
  short: 'Personne aux cheveux courts',
  twists: 'Personne aux cheveux bouclés',
  scarf: 'Personne au foulard noué',
};
const colorNames: Record<AvatarColor, string> = {
  lilac: 'Lilas',
  violet: 'Violet',
  orchid: 'Lavande',
  mango: 'Mangue',
  ink: 'Nuit',
};
const extras: readonly { value: AvatarExtra; label: string }[] = [
  { value: 'none', label: 'Rien' },
  { value: 'glasses', label: 'Lunettes' },
  { value: 'headphones', label: 'Casque' },
  { value: 'flower', label: 'Fleur' },
];

const COLUMNS = 4;
const RING = 4;

export interface AvatarScreenProps {
  initial: AvatarChoice;
  onSave: (avatar: AvatarChoice) => void;
  onBack: () => void;
  saving?: boolean;
  error?: string | null;
}

/** Composer son personnage : qui, sur quel fond, avec quel petit plus. Jamais de photo. */
export function AvatarScreen({
  initial,
  onSave,
  onBack,
  saving = false,
  error,
}: AvatarScreenProps) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [avatar, setAvatar] = useState(initial);
  const patch = (next: Partial<AvatarChoice>) => setAvatar((current) => ({ ...current, ...next }));
  const tile = Math.min(
    96,
    Math.floor((width - spacing.gutter * 2 - spacing.sm * (COLUMNS - 1)) / COLUMNS),
  );

  return (
    <Screen
      footer={
        <Band bottom style={{ paddingTop: spacing.sm, paddingBottom: spacing.sm }}>
          {error ? <Notice message={error} /> : null}
          <Button label="C’est moi" onPress={() => onSave(avatar)} loading={saving} />
        </Band>
      }
    >
      <Band color="lavender" top>
        <TopBar
          onBack={onBack}
          right={
            <TextLink label="Au hasard" onPress={() => setAvatar((now) => surpriseAvatar(now))} />
          }
        />
        <View style={{ alignItems: 'center', gap: spacing.md }}>
          <View style={{ padding: 6, borderRadius: radii.round, backgroundColor: colors.paper }}>
            <AnonymousPortrait size={172} avatar={avatar} />
          </View>
          <View>
            <AmaniText variant="title" align="center">
              Qui êtes-vous aujourd’hui ?
            </AmaniText>
            <AmaniText align="center">Un dessin, jamais votre photo.</AmaniText>
          </View>
        </View>
      </Band>
      <Band>
        <AmaniText variant="heading" style={{ marginBottom: spacing.sm }}>
          Personnage
        </AmaniText>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Personnage"
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}
        >
          {avatarCharacters.map((character) => (
            <Choice
              key={character}
              label={characterNames[character]}
              checked={character === avatar.character}
              size={tile}
              onPress={() => patch({ character })}
            >
              <AnonymousPortrait size={tile - RING * 2 - 4} avatar={{ ...avatar, character }} />
            </Choice>
          ))}
        </View>
      </Band>
      <Band>
        <AmaniText variant="heading" style={{ marginBottom: spacing.sm }}>
          Couleur du fond
        </AmaniText>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Couleur du fond"
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}
        >
          {avatarColors.map((color) => (
            <Choice
              key={color}
              label={colorNames[color]}
              checked={color === avatar.color}
              size={56}
              onPress={() => patch({ color })}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: radii.round,
                  borderWidth: borders.line,
                  borderColor: colors.line,
                  backgroundColor: brandColors[color],
                }}
              >
                {color === avatar.color ? (
                  <Icon
                    name="check"
                    size={sizes.icon - 4}
                    color={
                      color === 'violet' || color === 'ink' ? brandColors.white : brandColors.ink
                    }
                  />
                ) : null}
              </View>
            </Choice>
          ))}
        </View>
      </Band>
      <Band grow>
        <AmaniText variant="heading" style={{ marginBottom: spacing.sm }}>
          Un petit plus
        </AmaniText>
        <ChipGroup
          accessibilityLabel="Un petit plus"
          options={extras}
          selected={[avatar.extra]}
          onToggle={(extra) => patch({ extra })}
        />
      </Band>
    </Screen>
  );
}

interface ChoiceProps {
  label: string;
  checked: boolean;
  size: number;
  onPress: () => void;
  children: ReactNode;
}

function Choice({ label, checked, size, onPress, children }: ChoiceProps) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radii.round,
        borderWidth: RING,
        borderColor: checked ? colors.action : 'transparent',
      }}
    >
      {children}
    </PressableScale>
  );
}
