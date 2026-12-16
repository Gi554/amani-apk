import { useState } from 'react';
import { View } from 'react-native';
import {
  AmaniText,
  audioClock,
  AudioTrack,
  Button,
  Notice,
  PlayButton,
  spokenClock,
  TextLink,
  type AudioPlayback,
} from '../../components';
import { radii, spacing, useTheme } from '../../theme';

/** Enregistrement piloté par l'appelant, qui tient le micro et le fichier. */
export interface VoiceRecording {
  /** `ready` : enregistrement terminé, à écouter avant de l'envoyer. */
  status: 'idle' | 'recording' | 'ready';
  /** Envoi en cours : l'écran ne propose plus d'effacer ni de quitter. */
  sending?: boolean;
  /** Durée enregistrée, en secondes. */
  seconds: number;
  /** Volumes récents entre 0 et 1, du plus ancien au plus récent. Absent : aucun dessin. */
  levels?: readonly number[];
  /** L'appelant arrête l'enregistrement à cette durée. */
  maxSeconds: number;
  /** Demande l'autorisation du micro si besoin, puis enregistre. */
  onStart: () => void;
  onStop: () => void;
  /** Efface aussi le fichier du téléphone. */
  onDiscard: () => void;
  /** Vrai si le serveur a confirmé : l'appelant repasse alors à `idle`. Sinon il garde le fichier. */
  onSend: () => Promise<boolean>;
  /** Réécoute avant l'envoi. Absente : pas de bouton de lecture. */
  playback?: AudioPlayback;
  /** Par exemple un micro refusé. */
  error?: string | null;
}

export interface VoiceComposerProps {
  recording: VoiceRecording;
  sendingPaused?: boolean;
}

const BARS = 32;
const BAR_HEIGHT = 44;
/** Prévenir avant l'arrêt automatique. */
const WARNING_SECONDS = 30;

/** Remplace la zone de saisie. Rien ne part sans un appui sur « Envoyer ». */
export function VoiceComposer({ recording, sendingPaused = false }: VoiceComposerProps) {
  const { colors } = useTheme();
  const [state, setState] = useState<'idle' | 'sending' | 'failed'>('idle');
  const { status, seconds, levels, maxSeconds, playback, error } = recording;
  const sending = state === 'sending' || recording.sending === true;

  const send = async () => {
    if (sending || sendingPaused) return;
    if (playback?.status === 'playing') playback.onToggle();
    setState('sending');
    setState((await recording.onSend().catch(() => false)) ? 'idle' : 'failed');
  };

  if (status === 'recording') {
    const recent = levels?.slice(-BARS) ?? [];
    const bars = levels
      ? [...Array.from({ length: BARS - recent.length }, () => 0), ...recent]
      : [];
    return (
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <AmaniText
            variant="heading"
            accessibilityRole="timer"
            accessibilityLabel={`Durée enregistrée, ${spokenClock(seconds)}`}
          >
            {audioClock(seconds)}
          </AmaniText>
          <View
            importantForAccessibility="no-hide-descendants"
            style={{
              flex: 1,
              height: BAR_HEIGHT,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {bars.map((level, index) => (
              <View
                key={index}
                style={{
                  width: 4,
                  height: Math.max(4, Math.min(1, level) * BAR_HEIGHT),
                  borderRadius: radii.round,
                  backgroundColor: colors.accent,
                }}
              />
            ))}
          </View>
        </View>
        <AmaniText accessibilityLiveRegion="polite">
          {maxSeconds - seconds <= WARNING_SECONDS
            ? 'L’enregistrement va bientôt s’arrêter.'
            : 'Le micro est ouvert.'}
        </AmaniText>
        {error ? <Notice message={error} /> : null}
        <Button label="Arrêter" onPress={recording.onStop} />
        <TextLink align="center" label="Effacer" onPress={recording.onDiscard} />
      </View>
    );
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        {playback ? (
          <PlayButton
            status={playback.status}
            subject="votre message vocal"
            onPress={playback.onToggle}
            disabled={sending}
          />
        ) : null}
        <View style={{ flex: 1 }}>
          <AudioTrack
            seed={seconds}
            position={playback?.position ?? 0}
            duration={playback?.duration ?? seconds}
            onSeek={sending ? undefined : playback?.onSeek}
          />
        </View>
        <AmaniText variant="captionStrong" accessibilityLabel={`Durée, ${spokenClock(seconds)}`}>
          {audioClock(seconds)}
        </AmaniText>
      </View>
      <AmaniText>Une voix peut être reconnue, même derrière un pseudonyme.</AmaniText>
      {playback?.error ? <Notice message={playback.error} /> : null}
      {error ? <Notice message={error} /> : null}
      {state === 'failed' ? (
        <Notice message="L’envoi n’est pas confirmé. Regardez la conversation avant de réessayer." />
      ) : null}
      <Button
        label="Envoyer"
        icon="send"
        onPress={send}
        loading={sending}
        disabled={sendingPaused}
      />
      <TextLink align="center" label="Effacer" onPress={recording.onDiscard} disabled={sending} />
    </View>
  );
}
