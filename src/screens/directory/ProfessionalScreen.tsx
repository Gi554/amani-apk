import { useState } from 'react';
import { Image, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
  AmaniText,
  Band,
  BubblesIllustration,
  HelpButton,
  Icon,
  LoadingMark,
  PageProblem,
  PersonBust,
  Screen,
  TextLink,
  Thumb,
  TopBar,
  type IconName,
} from '../../components';
import { radii, sizes, spacing, useTheme } from '../../theme';
import { BookingBar } from './BookingBar';
import { Sunrays } from './Sunrays';
import { enumerate, topics } from './topics';
import { isSpiritual, type DirectoryProfile } from './types';

export interface ProfessionalScreenProps {
  /** `null` pendant le chargement ou en cas d'erreur. */
  profile: DirectoryProfile | null;
  onBook: (slug: string) => void;
  /** Sans cette fonction, la messagerie n'est pas proposée. */
  onMessage?: (slug: string) => void;
  onBack: () => void;
  onHelp: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function ProfessionalScreen({
  profile,
  onBook,
  onMessage,
  onBack,
  onHelp,
  loading = false,
  error,
  onRetry,
}: ProfessionalScreenProps) {
  const { width } = useWindowDimensions();
  const [brokenPhoto, setBrokenPhoto] = useState<string | null>(null);
  const top = <TopBar onBack={onBack} right={<HelpButton onPress={onHelp} />} />;

  if (!profile) {
    return (
      <Screen>
        <Band color="lavender" top bottom grow>
          {top}
          <View style={{ flexGrow: 1, justifyContent: 'center' }}>
            {loading ? (
              <LoadingMark label="Chargement du profil" />
            ) : (
              <PageProblem
                message={error ?? 'Ce profil n’est plus disponible.'}
                onRetry={onRetry}
              />
            )}
          </View>
        </Band>
      </Screen>
    );
  }

  const { slug, name, specialty, role, languages, bio, certifications = [], available } = profile;
  const spiritual = isSpiritual(role);
  const photo = profile.photoUrl !== brokenPhoto ? profile.photoUrl : null;
  const subjects = topics(specialty);

  return (
    <Screen
      footer={
        <BookingBar
          price={profile.price}
          currency={profile.currency}
          available={available}
          onBook={() => onBook(slug)}
          onMessage={onMessage ? () => onMessage(slug) : undefined}
        />
      }
    >
      <Band color="lavender" top style={{ paddingBottom: 0 }}>
        {top}
        {photo ? (
          <Image
            source={{ uri: photo }}
            onError={() => setBrokenPhoto(photo)}
            accessible
            accessibilityLabel={`Photo de ${name}`}
            resizeMode="cover"
            style={{ width, height: width * 0.8, marginHorizontal: -spacing.gutter }}
          />
        ) : (
          <View
            style={{
              minHeight: 260,
              alignItems: 'center',
              justifyContent: 'flex-end',
              marginHorizontal: -spacing.gutter,
            }}
          >
            <Sunrays />
            <PersonBust name={name} uri={null} size={Math.min(290, width * 0.704)} />
          </View>
        )}
      </Band>
      <Band style={{ gap: spacing.md }}>
        <View>
          <AmaniText variant="title">{name}</AmaniText>
          <AmaniText variant="label">
            {spiritual ? 'Accompagnement spirituel' : 'Spécialiste'}
          </AmaniText>
        </View>
        {subjects.length ? (
          <View
            accessible
            accessibilityLabel={`Sujets : ${subjects.join(', ')}`}
            style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}
          >
            {subjects.map((subject) => (
              <Tag key={subject} label={subject} />
            ))}
          </View>
        ) : null}
        {bio ? <Speech text={bio} /> : null}
        {languages.length ? (
          <Fact icon="talk" title={`Parle ${enumerate(languages)}`} />
        ) : null}
        {certifications.map((title) => (
          <Fact key={title} icon="check" title={title} />
        ))}
        {spiritual ? (
          <Fact
            icon="heart"
            title="Un accompagnement spirituel ne remplace pas un suivi psychologique"
          />
        ) : null}
      </Band>
      {onMessage && available ? (
        <Band grow>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <AmaniText variant="heading">Une question avant ?</AmaniText>
              <TextLink label="Lui écrire d’abord" onPress={() => onMessage(slug)} />
            </View>
            <BubblesIllustration width={124} />
          </View>
        </Band>
      ) : null}
    </Screen>
  );
}

function Tag({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        borderRadius: radii.chip,
        backgroundColor: colors.lavender,
      }}
    >
      <AmaniText variant="bodyStrong">{label}</AmaniText>
    </View>
  );
}

/** Ses propres mots, dans une bulle qui part du portrait. */
function Speech({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        marginTop: spacing.sm,
        padding: spacing.md,
        borderRadius: radii.bubble,
        backgroundColor: colors.lavender,
      }}
    >
      <Svg
        width={36}
        height={20}
        viewBox="0 0 36 20"
        accessible={false}
        style={{ position: 'absolute', left: spacing.xl, top: -17 }}
      >
        <Path d="M2 20L10 2Q12 -1 15 2L34 20Z" fill={colors.lavender} />
      </Svg>
      <AmaniText variant="reading">{text}</AmaniText>
    </View>
  );
}

function Fact({ icon, title }: { icon: IconName; title: string }) {
  return (
    <View accessible style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <Thumb size={sizes.touch}>
        <Icon name={icon} />
      </Thumb>
      <AmaniText variant="bodyStrong" style={{ flex: 1 }}>
        {title}
      </AmaniText>
    </View>
  );
}
