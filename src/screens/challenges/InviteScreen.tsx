import { useWindowDimensions, View } from 'react-native';
import { AmaniText, Band, Button, HelpButton, Icon, Screen, TopBar, type IconName } from '../../components';
import { spacing } from '../../theme';
import { cowries } from './cowries';
import { inviteMessage } from './invite';
import { InviteIllustration } from './InviteIllustration';

export interface InviteScreenProps {
  /** Code personnel, donné par le serveur. Ne doit contenir ni nom ni pseudonyme. */
  code: string;
  /** Page de téléchargement officielle. */
  link?: string;
  /** Gain de chacune des deux personnes. */
  reward: number;
  /** Invitations déjà récompensées, et maximum pendant les défis. */
  joined: number;
  max: number;
  /** Ouvre le partage du téléphone avec ce message. */
  onShare: (message: string) => void;
  onBack: () => void;
  onHelp: () => void;
}

/** Parrainage : on invite avec un code, sans jamais savoir qui l'a utilisé. */
export function InviteScreen({
  code,
  link,
  reward,
  joined,
  max,
  onShare,
  onBack,
  onHelp,
}: InviteScreenProps) {
  const { width } = useWindowDimensions();
  const full = joined >= max;
  return (
    <Screen>
      <Band color="lavender" top>
        <TopBar onBack={onBack} right={<HelpButton onPress={onHelp} />} />
        <View style={{ alignItems: 'center' }}>
          <InviteIllustration width={Math.min(width - spacing.xxl, 300)} />
        </View>
        <AmaniText variant="title" style={{ marginTop: spacing.sm }}>
          Invitez quelqu’un
        </AmaniText>
        <AmaniText variant="heading">{`${cowries(reward)} pour vous, et autant pour l’autre.`}</AmaniText>
      </Band>
      <Band style={{ gap: spacing.xs }}>
        <AmaniText variant="bodyStrong">Votre code</AmaniText>
        <AmaniText variant="figure" selectable maxFontSizeMultiplier={1.1}>
          {code}
        </AmaniText>
        {full ? (
          <AmaniText>Vos invitations sont complètes. Merci d’avoir partagé Amani.</AmaniText>
        ) : (
          <Button label="Partager mon code" onPress={() => onShare(inviteMessage(code, link))} />
        )}
        <AmaniText variant="bodyStrong" style={{ marginTop: spacing.xs }}>
          {joined === 0
            ? `Jusqu’à ${max} personnes`
            : `${joined} sur ${max} ${joined > 1 ? 'nous ont rejoints' : 'nous a rejoints'}`}
        </AmaniText>
      </Band>
      <Band color="mango" bottom grow style={{ gap: spacing.md }}>
        <Line
          icon="check"
          text="Les cauris arrivent quand la personne a créé son compte et relevé un premier défi."
        />
        <Line icon="eyeOff" text="Vous ne saurez jamais qui a utilisé votre code, seulement combien." />
        <Line
          icon="lock"
          text="La personne invitée saura que vous connaissez Amani, rien d’autre. À vous de choisir à qui l’envoyer."
        />
      </Band>
    </Screen>
  );
}

function Line({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <Icon name={icon} />
      <AmaniText style={{ flex: 1 }}>{text}</AmaniText>
    </View>
  );
}
