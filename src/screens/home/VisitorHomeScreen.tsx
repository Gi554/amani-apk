import { useWindowDimensions, View } from 'react-native';
import {
  AmaniMark,
  AmaniText,
  Band,
  Button,
  Icon,
  ListRow,
  Screen,
  TabBar,
  TextLink,
  Thumb,
  TopBar,
  VoiceLine,
  type TabKey,
  type Voice,
} from '../../components';
import { isNewYear, spacing, useTheme } from '../../theme';
import { AppointmentBand } from './AppointmentBand';
import { greeting, isEvening } from './greeting';
import { Horizon } from './Horizon';

export interface VisitorHomeScreenProps {
  /** Ouvre l'exercice de respiration, sans compte. */
  onBreathe: () => void;
  /** Ouvre l'annuaire, sans compte. */
  onFindProfessional: () => void;
  /** Reprend les questions du début, si la personne le souhaite. */
  onAnswerQuestions: () => void;
  onCreateAccount: () => void;
  onLogin: () => void;
  onSelectTab: (tab: TabKey) => void;
  onHelp: () => void;
  /** Heure du téléphone, pour saluer. À ne fournir que dans un aperçu. */
  now?: Date;
}

/** Trait calme : aucune voix n'a été dessinée, et rien n'est enregistré. */
const calm: Voice = { mood: 3, energy: 3, anxiety: 2, sleep: 4 };
const VOICE_HEIGHT = 112;

/** « Aujourd'hui » sans compte. Tout ce qui est proposé ici s'ouvre vraiment. */
export function VisitorHomeScreen({
  onBreathe,
  onFindProfessional,
  onAnswerQuestions,
  onCreateAccount,
  onLogin,
  onSelectTab,
  onHelp,
  now = new Date(),
}: VisitorHomeScreenProps) {
  const { height, width, fontScale } = useWindowDimensions();
  const compact = height < 800 || width / fontScale < 340;
  const { festive } = useTheme();
  return (
    <Screen footer={<TabBar active="today" onSelect={onSelectTab} onHelp={onHelp} />}>
      <Band color="lavender" top style={{ paddingBottom: 0 }}>
        <TopBar left={<AmaniMark />} right={<TextLink label="Me connecter" onPress={onLogin} />} />
        <AmaniText variant="title">{greeting(now, '', festive && isNewYear(now))}</AmaniText>
        <AmaniText variant="heading" style={{ marginBottom: spacing.md }}>
          On commence par souffler ?
        </AmaniText>
        <Horizon evening={isEvening(now)} size={compact ? 170 : 220} compact={compact || festive} />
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
          <VoiceLine voice={calm} height={VOICE_HEIGHT} animated />
        </View>
        <Button label="Respirer deux minutes" onPress={onBreathe} />
        <AmaniText align="center" color="inkMuted" style={{ marginTop: spacing.xs }}>
          Sans compte, et rien n’est enregistré.
        </AmaniText>
        {/* Visible sans faire défiler : on ne doit pas avoir à deviner où est l'aide. */}
        <View style={{ marginTop: spacing.md }}>
          <Button label="J’ai besoin d’aide maintenant" variant="help" onPress={onHelp} />
        </View>
      </Band>
      <AppointmentBand
        appointment={null}
        discreet
        onOpen={onFindProfessional}
        onFind={onFindProfessional}
      />
      <Band>
        <ListRow
          title="Dire ce qui pèse"
          subtitle="Quelques questions pour choisir une personne. Vos réponses ne sont pas enregistrées."
          leading={
            <Thumb>
              <Icon name="heart" />
            </Thumb>
          }
          onPress={onAnswerQuestions}
        />
      </Band>
      <Band grow>
        <AmaniText variant="heading">Quand vous voudrez</AmaniText>
        <AmaniText style={{ marginTop: spacing.xxs, marginBottom: spacing.md }}>
          Un compte sert à écrire à quelqu’un, à réserver un moment et à tenir votre carnet.
        </AmaniText>
        <Button label="Créer mon compte" variant="outline" onPress={onCreateAccount} />
      </Band>
    </Screen>
  );
}
