import { Pressable, View } from 'react-native';
import {
  AmaniText,
  Band,
  LoadingMark,
  Notice,
  PersonPhoto,
  Screen,
  TextLink,
  TopBar,
} from '../../components';
import { spacing, type BandColor } from '../../theme';

export interface MatchedProfessional {
  id: string;
  name: string;
  /** Par exemple « Anxiété, vie familiale ». */
  specialty: string;
  /** Par exemple « Français, fon ». */
  languages?: string;
  photoUrl: string | null;
}

export interface MatchesScreenProps {
  /** Trois personnes au plus, déjà classées par l'appelant. */
  professionals: readonly MatchedProfessional[];
  onOpen: (id: string) => void;
  onContinue: () => void;
  onBack?: () => void;
  /** Vrai seulement si les réponses ont servi à choisir ces personnes. Sinon l'écran le dit. */
  matched?: boolean;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const bands: readonly BandColor[] = ['rose', 'orchid', 'mango'];

const heading = (loading: boolean, count: number) => {
  if (loading) return 'On cherche qui peut vous écouter';
  if (count === 0) return 'Personne à proposer pour l’instant';
  if (count === 1) return 'Une personne pour commencer';
  return `${count === 2 ? 'Deux' : 'Trois'} personnes pour commencer`;
};

export function MatchesScreen({
  professionals,
  onOpen,
  onContinue,
  onBack,
  matched = false,
  loading = false,
  error,
  onRetry,
}: MatchesScreenProps) {
  const shown = professionals.slice(0, 3);
  const empty = !loading && shown.length === 0;
  return (
    <Screen>
      <Band color="lilac" top grow style={{ justifyContent: 'space-between' }}>
        <TopBar onBack={onBack} />
        {loading ? <LoadingMark label="Recherche en cours" /> : null}
        <AmaniText variant="title">
          {error ? 'La liste n’a pas pu s’ouvrir' : heading(loading, shown.length)}
        </AmaniText>
      </Band>
      {shown.map((person, index) => (
        <Pressable
          key={person.id}
          accessibilityRole="button"
          accessibilityLabel={[person.name, person.specialty, person.languages]
            .filter(Boolean)
            .join(', ')}
          accessibilityHint="Ouvre le profil"
          onPress={() => onOpen(person.id)}
        >
          {({ pressed }) => (
            <Band
              color={bands[index]}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                minHeight: 150,
                opacity: pressed ? 0.8 : 1,
              }}
            >
              <View style={{ flex: 1 }}>
                <AmaniText variant="heading">{person.name}</AmaniText>
                <AmaniText>{person.specialty}</AmaniText>
                {person.languages ? <AmaniText>{person.languages}</AmaniText> : null}
              </View>
              <PersonPhoto name={person.name} uri={person.photoUrl} size={104} />
            </Band>
          )}
        </Pressable>
      ))}
      <Band bottom>
        {error ? (
          <Notice
            message={error}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        ) : empty ? (
          <AmaniText style={{ marginBottom: spacing.xs }}>
            L’annuaire reste ouvert à tout moment.
          </AmaniText>
        ) : !loading && matched ? (
          <AmaniText style={{ marginBottom: spacing.xs }}>
            Les profils qui mentionnent vos sujets ou le type de soutien choisi passent en premier.
            Ce tri se fait sur votre téléphone.
          </AmaniText>
        ) : !loading && !matched ? (
          <AmaniText style={{ marginBottom: spacing.xs }}>
            Ces personnes reçoivent en ce moment. Vos réponses n’ont pas servi à les choisir.
          </AmaniText>
        ) : null}
        <TextLink
          align="center"
          label={shown.length > 0 ? 'Continuer sans choisir' : 'Aller à l’accueil'}
          onPress={onContinue}
        />
      </Band>
    </Screen>
  );
}
