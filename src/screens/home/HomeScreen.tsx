import { Pressable, useWindowDimensions, View } from 'react-native';
import {
  AmaniMark,
  AmaniText,
  AnonymousPortrait,
  Band,
  Button,
  CupIllustration,
  describeVoice,
  Divided,
  Icon,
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
import { isNewYear, radii, sizes, spacing, useTheme, type BandColor } from '../../theme';
import { ChallengesBand } from '../challenges/ChallengesBand';
import { AppointmentBand, type NextAppointment } from './AppointmentBand';
import { greeting, isEvening } from './greeting';
import { Horizon } from './Horizon';

export interface HomeSuggestion {
  id: string;
  title: string;
  subtitle: string;
  icon: IconName;
  /** Sans effet depuis la V6 : toutes les vignettes sont lavande. */
  color?: BandColor;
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
  /** Défis de l'édition 2027. Sans cette valeur, rien ne s'affiche. */
  challenges?: { balance: number; sessionPrice: number | null; onOpen: () => void } | null;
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
  /** Heure du téléphone, pour saluer. À ne fournir que dans un aperçu. */
  now?: Date;
}

/** Trait d'invitation, quand la journée n'est pas encore dessinée. */
const invitation: Voice = { mood: 3, energy: 4, anxiety: 2, sleep: 4 };
const VOICE_HEIGHT = 112;

export function HomeScreen({
  displayName,
  voice,
  appointment,
  discreet = true,
  suggestions = [],
  challenges = null,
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
  now = new Date(),
}: HomeScreenProps) {
  const { height, width, fontScale } = useWindowDimensions();
  /** Petit écran ou texte agrandi : l'astre se réduit pour laisser le bouton visible. */
  const compact = height < 800 || width / fontScale < 340;
  const { festive } = useTheme();
  const heavy = voice !== null && voice.mood <= 2;
  return (
    <Screen footer={<TabBar active="today" onSelect={onSelectTab} onHelp={onHelp} />}>
      <Band color="lavender" top style={{ paddingBottom: 0 }}>
        <TopBar
          left={<AmaniMark />}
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
              <AnonymousPortrait size={sizes.touch} />
            </Pressable>
          }
        />
        <AmaniText variant="title">{greeting(now, displayName, festive && isNewYear(now))}</AmaniText>
        <AmaniText variant="heading" style={{ marginBottom: spacing.md }}>
          {voice ? `Aujourd’hui : ${describeVoice(voice)}.` : 'Comment ça va, vraiment ?'}
        </AmaniText>
        <Horizon evening={isEvening(now)} size={compact ? 210 : 290} compact={compact} />
      </Band>
      <Band>
        {/* Le trait est posé à cheval sur les deux bandes : il fait l'horizon. */}
        <View
          style={{
            marginHorizontal: -spacing.gutter,
            marginTop: -spacing.lg - VOICE_HEIGHT / 2,
            marginBottom: -spacing.sm,
          }}
        >
          <VoiceLine voice={voice ?? invitation} height={VOICE_HEIGHT} animated />
        </View>
        {heavy ? (
          <AmaniText align="center" style={{ marginBottom: spacing.md }}>
            Merci de l’avoir posé ici. Vous pouvez aussi en parler.
          </AmaniText>
        ) : null}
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
      {/* Après une journée lourde, on ne propose pas de jouer. */}
      {challenges && !heavy ? <ChallengesBand {...challenges} /> : null}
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
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.md,
              opacity: pressed ? 0.8 : 1,
            }}
          >
            <View style={{ flex: 1 }}>
              <AmaniText variant="heading">Deux minutes pour souffler</AmaniText>
              <AmaniText style={{ marginTop: spacing.xxs }}>
                Respirer, démêler, pincer une corde
              </AmaniText>
            </View>
            <CupIllustration width={124} />
          </Band>
        )}
      </Pressable>
      <Band grow>
        {suggestions.length > 0 && onOpenSuggestion ? (
          <Divided>
            {suggestions.map(({ id, title, subtitle, icon }) => (
              <ListRow
                key={id}
                title={title}
                subtitle={subtitle}
                leading={
                  <Thumb>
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
