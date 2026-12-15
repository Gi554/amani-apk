import { Pressable, View } from 'react-native';
import {
  AmaniMark,
  AmaniText,
  Band,
  Button,
  describeVoice,
  Divided,
  Icon,
  KnotIllustration,
  ListRow,
  Notice,
  Screen,
  TabBar,
  Thumb,
  TopBar,
  VoiceLine,
  type IconName,
  type TabKey,
  type Voice,
} from '../../components';
import { moodBands, radii, sizes, spacing, type BandColor } from '../../theme';
import { AppointmentBand, type NextAppointment } from './AppointmentBand';

export interface HomeSuggestion {
  id: string;
  title: string;
  subtitle: string;
  icon: IconName;
  color: BandColor;
}

export interface HomeScreenProps {
  /** Nom choisi : le pseudonyme s'il est actif. */
  displayName: string;
  /** Voix déjà déposée aujourd'hui, sinon `null`. */
  voice: Voice | null;
  appointment: NextAppointment | null;
  /** Masque l'heure et la personne. Vrai par défaut : un téléphone passe de main en main. */
  discreet?: boolean;
  /** Groupes ou lectures réels. La bande disparaît si la liste est vide. */
  suggestions?: readonly HomeSuggestion[];
  /** Une partie des informations n'a pas pu être chargée. */
  error?: string | null;
  onRetry?: () => void;
  onCheckIn: () => void;
  onOpenAppointment: () => void;
  onFindProfessional: () => void;
  onBreathe: () => void;
  onOpenSuggestion?: (id: string) => void;
  onOpenAccount: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
}

/** Trait d'invitation, quand la journée n'est pas encore dessinée. */
const invitation: Voice = { mood: 3, energy: 4, anxiety: 2, sleep: 4 };

export function HomeScreen({
  displayName,
  voice,
  appointment,
  discreet = true,
  suggestions = [],
  error,
  onRetry,
  onCheckIn,
  onOpenAppointment,
  onFindProfessional,
  onBreathe,
  onOpenSuggestion,
  onOpenAccount,
  onSelectTab,
  onHelp,
}: HomeScreenProps) {
  return (
    <Screen footer={<TabBar active="today" onSelect={onSelectTab} onHelp={onHelp} />}>
      <Band color={voice ? moodBands[voice.mood] : 'rose'} top>
        <TopBar
          left={<AmaniMark tone={voice ? 'original' : 'onRose'} />}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mon espace"
              onPress={onOpenAccount}
              style={({ pressed }) => ({
                width: sizes.touch,
                height: sizes.touch,
                borderRadius: radii.round,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Thumb size={sizes.touch} color="paper">
                <Icon name="person" />
              </Thumb>
            </Pressable>
          }
        />
        <AmaniText variant="title">
          {voice
            ? `Aujourd’hui : ${describeVoice(voice)}.`
            : `${displayName}, comment ça va, vraiment ?`}
        </AmaniText>
        <View style={{ marginHorizontal: -spacing.gutter, marginVertical: spacing.xs }}>
          <VoiceLine voice={voice ?? invitation} height={112} animated />
        </View>
        <Button
          label={voice ? 'Revoir ma voix du jour' : 'Dessiner ma voix du jour'}
          variant={voice ? 'outline' : 'primary'}
          onPress={onCheckIn}
        />
      </Band>
      {error ? (
        <Band>
          <Notice
            message={error}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        </Band>
      ) : null}
      {/* « Rien de prévu » serait faux si l'agenda n'a pas pu être lu. */}
      {error && !appointment ? null : (
        <AppointmentBand
          appointment={appointment}
          discreet={discreet}
          onOpen={onOpenAppointment}
          onFind={onFindProfessional}
        />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Deux minutes pour souffler"
        onPress={onBreathe}
      >
        {({ pressed }) => (
          <Band
            color="mango"
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.md,
              opacity: pressed ? 0.8 : 1,
            }}
          >
            <View style={{ flex: 1 }}>
              <AmaniText variant="heading">Deux minutes pour souffler</AmaniText>
              <AmaniText>Respirer, démêler, pincer une corde</AmaniText>
            </View>
            <KnotIllustration width={112} />
          </Band>
        )}
      </Pressable>
      <Band grow>
        {suggestions.length > 0 && onOpenSuggestion ? (
          <Divided>
            {suggestions.map(({ id, title, subtitle, icon, color }) => (
              <ListRow
                key={id}
                title={title}
                subtitle={subtitle}
                leading={
                  <Thumb color={color}>
                    <Icon name={icon} />
                  </Thumb>
                }
                onPress={() => onOpenSuggestion(id)}
              />
            ))}
          </Divided>
        ) : null}
      </Band>
    </Screen>
  );
}
