import { useWindowDimensions, View } from 'react-native';
import { AmaniText, Band, Button, Screen, TextLink } from '../../components';
import { spacing } from '../../theme';
import { CowrieIllustration } from './Cowrie';
import { cowries, sessionProgress, share } from './cowries';
import { Meter } from './Meter';
import type { SessionOffer } from './types';

export interface ChallengeDoneScreenProps {
  /** Gain confirmé par le serveur. */
  reward: number;
  /** Solde après le gain. */
  balance: number;
  /** Par exemple « Deux minutes rien que pour vous. » */
  message: string;
  session: SessionOffer | null;
  /** `null` quand tout est fait pour aujourd'hui. */
  next: { title: string; onOpen: () => void } | null;
  onClose: () => void;
}

export function ChallengeDoneScreen({
  reward,
  balance,
  message,
  session,
  next,
  onClose,
}: ChallengeDoneScreenProps) {
  const { width } = useWindowDimensions();
  return (
    <Screen>
      <Band color="lavender" top grow style={{ justifyContent: 'center' }}>
        <View style={{ alignItems: 'center' }}>
          <CowrieIllustration width={Math.min(width - spacing.xxl, 330)} />
        </View>
        <View accessibilityLiveRegion="polite" style={{ marginTop: spacing.lg }}>
          <AmaniText variant="title" align="center">{`+${cowries(reward)} !`}</AmaniText>
          <AmaniText variant="heading" align="center">
            {message}
          </AmaniText>
        </View>
      </Band>
      <Band bottom style={{ gap: spacing.sm }}>
        {session ? (
          <>
            <AmaniText variant="bodyStrong">{sessionProgress(balance, session.price)}</AmaniText>
            <Meter value={share(balance, session.price)} label="Vers votre séance offerte" />
          </>
        ) : null}
        {next ? (
          <>
            <Button label={next.title} onPress={next.onOpen} style={{ marginTop: spacing.xxs }} />
            <TextLink label="C’est bon pour aujourd’hui" align="center" onPress={onClose} />
          </>
        ) : (
          <Button label="C’est bon pour aujourd’hui" onPress={onClose} />
        )}
      </Band>
    </Screen>
  );
}
