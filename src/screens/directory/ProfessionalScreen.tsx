import { useState } from 'react';
import { Image, useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  formatPrice,
  HelpButton,
  Icon,
  isFree,
  LoadingMark,
  PageProblem,
  PersonBust,
  Screen,
  TextLink,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import { Sunrays } from './Sunrays';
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
  const details = [
    specialty || (spiritual ? 'Accompagnement spirituel' : 'Spécialiste'),
    languages.join(', '),
  ].filter(Boolean);

  return (
    <Screen>
      <Band color="lavender" top grow style={{ paddingBottom: 0 }}>
        {top}
        {photo ? (
          <Image
            source={{ uri: photo }}
            onError={() => setBrokenPhoto(photo)}
            accessible
            accessibilityLabel={`Photo de ${name}`}
            resizeMode="cover"
            style={{ width, height: width * 0.86, marginHorizontal: -spacing.gutter }}
          />
        ) : (
          <View
            style={{
              flexGrow: 1,
              minHeight: 300,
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
      <Band bottom>
        <AmaniText variant="title">{name}</AmaniText>
        <AmaniText color="inkMuted" style={{ marginTop: spacing.xxs, marginBottom: spacing.md }}>
          {details.join('. ')}
        </AmaniText>
        {bio ? (
          <AmaniText variant="reading" style={{ marginBottom: spacing.md }}>
            {bio}
          </AmaniText>
        ) : null}
        {spiritual ? (
          <AmaniText style={{ marginBottom: spacing.md }}>
            Un accompagnement spirituel ne remplace pas un suivi psychologique.
          </AmaniText>
        ) : null}
        {certifications.map((title) => (
          <View
            key={title}
            style={{ flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.xs }}
          >
            <Icon name="check" />
            <AmaniText style={{ flex: 1 }}>{title}</AmaniText>
          </View>
        ))}
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: spacing.md,
            marginTop: spacing.sm,
          }}
        >
          <View style={{ flexGrow: 1 }}>
            <AmaniText variant="label">
              {profile.price && !isFree(profile.price)
                ? formatPrice(profile.price, profile.currency)
                : 'Gratuit'}
            </AmaniText>
            <AmaniText variant="caption" color="inkMuted">
              la séance
            </AmaniText>
          </View>
          <Button label="Voir les créneaux" onPress={() => onBook(slug)} disabled={!available} />
        </View>
        {available ? null : (
          <AmaniText style={{ marginTop: spacing.sm }}>
            {name} ne prend pas de rendez-vous en ce moment.
          </AmaniText>
        )}
        {onMessage ? (
          <TextLink align="center" label="Lui écrire d’abord" onPress={() => onMessage(slug)} />
        ) : null}
      </Band>
    </Screen>
  );
}
