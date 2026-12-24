import { useState } from 'react';
import { View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  HelpButton,
  Icon,
  LoadingMark,
  Notice,
  PageProblem,
  Screen,
  Sheet,
  Thumb,
  TextLink,
  TopBar,
  type IconName,
} from '../../components';
import { radii, spacing, useTheme, useTopTheme } from '../../theme';
import { CircleIllustration } from './CircleIllustration';
import type { SupportGroup } from './types';

const rules: readonly { icon: IconName; text: string }[] = [
  { icon: 'lock', text: 'Ce qui est dit ici reste ici.' },
  { icon: 'heart', text: 'Vous pouvez venir et ne rien dire.' },
  { icon: 'breathe', text: 'Vous partez quand vous voulez.' },
];

export interface GroupScreenProps {
  group: SupportGroup | null;
  /** Nom visible par les autres membres. */
  displayName: string;
  usesPseudonym: boolean;
  /** Ouvre la conversation du groupe. */
  onEnter: () => void;
  /** Pour activer un pseudonyme avant d'entrer. */
  onChangeName: () => void;
  /** Départ déjà confirmé par la personne. */
  onLeave?: () => void;
  onBack: () => void;
  /** Ouvre l'aide urgente. */
  onHelp?: () => void;
  busy?: boolean;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function GroupScreen({
  group,
  displayName,
  usesPseudonym,
  onEnter,
  onChangeName,
  onLeave,
  onBack,
  onHelp,
  busy = false,
  loading = false,
  error,
  onRetry,
}: GroupScreenProps) {
  const { colors } = useTheme();
  const { colors: top } = useTopTheme();
  const [leaving, setLeaving] = useState(false);
  const topBar = (
    <TopBar onBack={onBack} right={onHelp ? <HelpButton onPress={onHelp} /> : undefined} />
  );

  if (!group) {
    return (
      <Screen>
        <Band color="lavender" top bottom grow>
          {topBar}
          <View style={{ flexGrow: 1, justifyContent: 'center' }}>
            {loading ? (
              <LoadingMark label="Chargement du groupe" />
            ) : (
              <PageProblem
                message={error ?? 'Ce groupe n’est plus ouvert, ou vous n’en faites plus partie.'}
                onRetry={onRetry}
              />
            )}
          </View>
        </Band>
      </Screen>
    );
  }

  const { title, schedule, languages, members, capacity, live } = group;
  return (
    <Screen>
      <Band color="lavender" top grow>
        {topBar}
        <View
          style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: spacing.md }}
        >
          <CircleIllustration width={280} />
        </View>
        <AmaniText variant="title">{title}</AmaniText>
        <AmaniText variant="reading">
          {[schedule, languages, `${members} sur ${capacity} personnes`]
            .filter(Boolean)
            .join('. ')}
        </AmaniText>
        {live ? (
          <View
            style={{
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.xs,
              marginTop: spacing.sm,
              paddingVertical: spacing.xs,
              paddingHorizontal: spacing.md,
              borderRadius: radii.round,
              backgroundColor: top.accent,
            }}
          >
            <Icon name="talk" color={top.onAccent} />
            <AmaniText variant="bodyStrong" color="onAccent" style={{ flexShrink: 1 }}>La séance est ouverte</AmaniText>
          </View>
        ) : null}
      </Band>
      <Band bottom>
        <AmaniText variant="heading" style={{ marginBottom: spacing.xs }}>
          Les règles du cercle
        </AmaniText>
        {rules.map(({ icon, text }) => (
          <View
            key={text}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
              marginBottom: spacing.xs,
            }}
          >
            <Thumb size={44}>
              <Icon name={icon} color={colors.accent} />
            </Thumb>
            <AmaniText variant="reading" style={{ flex: 1 }}>
              {text}
            </AmaniText>
          </View>
        ))}
        <View
          style={{
            flexDirection: 'row',
            gap: spacing.sm,
            marginTop: spacing.sm,
            marginBottom: spacing.sm,
          }}
        >
          <Icon name={usesPseudonym ? 'lock' : 'alert'} />
          <View style={{ flex: 1 }}>
            <AmaniText>
              {usesPseudonym
                ? `Les autres vous verront sous le nom « ${displayName} ».`
                : `Votre vrai nom sera visible : « ${displayName} ».`}
            </AmaniText>
            {usesPseudonym ? null : (
              <TextLink label="Choisir un pseudonyme avant d’entrer" onPress={onChangeName} />
            )}
          </View>
        </View>
        {error ? <Notice message={error} /> : null}
        <Button label="Entrer dans le groupe" onPress={onEnter} disabled={busy} />
        {onLeave ? (
          <TextLink
            align="center"
            label="Quitter le groupe"
            onPress={() => setLeaving(true)}
            disabled={busy}
          />
        ) : null}
      </Band>
      <Sheet visible={leaving} title="Quitter ce groupe ?" onClose={() => setLeaving(false)}>
        <AmaniText style={{ marginBottom: spacing.md }}>
          Vous n’avez pas à vous justifier. Pour revenir, il faudra une nouvelle invitation.
        </AmaniText>
        <Button
          label="Quitter"
          onPress={() => {
            setLeaving(false);
            onLeave?.();
          }}
        />
        <TextLink align="center" label="Rester" onPress={() => setLeaving(false)} />
      </Sheet>
    </Screen>
  );
}
