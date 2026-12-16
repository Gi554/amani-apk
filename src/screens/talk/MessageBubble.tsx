import { Fragment } from 'react';
import { Pressable, View } from 'react-native';
import {
  AmaniText,
  audioClock,
  AudioTrack,
  frenchTime,
  Icon,
  Notice,
  PlayButton,
  spokenClock,
  type AudioPlayback,
  type IconName,
} from '../../components';
import { ActionSurface, radii, sizes, spacing, useTheme } from '../../theme';
import type { ChatMessage } from './types';

const attachments: Partial<Record<string, { icon: IconName; label: string; action: string }>> = {
  AUDIO: { icon: 'play', label: 'Message vocal', action: 'Écouter' },
  IMAGE: { icon: 'eye', label: 'Image', action: 'Voir' },
  VIDEO: { icon: 'video', label: 'Vidéo', action: 'Voir' },
  FILE: { icon: 'download', label: 'Document', action: 'Ouvrir' },
  CALL: { icon: 'phone', label: 'Appel', action: '' },
};

export const timeOf = (iso: string): string => frenchTime(new Date(iso));

export interface MessageBubbleProps {
  message: ChatMessage;
  /** Utilisé si le message n'indique pas son auteur. */
  authorName: string;
  /** Par défaut, le nom n'apparaît que s'il est fourni avec le message. */
  showAuthor?: boolean;
  onOpen?: (id: string) => void;
  /** Appui long sur un message reçu. */
  onReport?: (id: string) => void;
  /** Pour un message vocal : l'écoute se fait dans la bulle. */
  playback?: AudioPlayback;
}

export function MessageBubble({
  message,
  authorName,
  showAuthor = Boolean(message.authorName),
  onOpen,
  onReport,
  playback,
}: MessageBubbleProps) {
  const { colors } = useTheme();
  const { id, type, content, mine, date, read } = message;
  const author = message.authorName || authorName;
  const attachment = type === 'TEXT' ? undefined : attachments[type];
  const text = type === 'TEXT' || !attachment ? content || 'Message non pris en charge' : null;
  const open = attachment?.action && onOpen ? () => onOpen(id) : undefined;
  const report = !mine && onReport ? () => onReport(id) : undefined;
  const status = mine ? (read ? ', lu' : ', envoyé') : '';

  const shape = {
    minHeight: sizes.touch,
    paddingHorizontal: spacing.md,
    borderRadius: radii.bubble,
    borderBottomLeftRadius: mine ? radii.bubble : 6,
    borderBottomRightRadius: mine ? 6 : radii.bubble,
    backgroundColor: mine ? colors.action : colors.lavender,
  };

  // Auteur et heure sont hors de la bulle, sur les motifs : un aplat les garde lisibles.
  const plainLabel = {
    paddingHorizontal: spacing.xs,
    borderRadius: radii.field,
    backgroundColor: colors.paper,
  };

  // Sur la bulle violette, textes, icônes et lecteur passent en clair.
  const Surface = mine ? ActionSurface : Fragment;

  if (playback) {
    const { status: listening, position, duration, onToggle, onSeek, error } = playback;
    const started = listening === 'playing' || position > 0;
    const clock = started ? position : duration;
    return (
      <Pressable
        accessible={false}
        onLongPress={report}
        style={{
          alignSelf: mine ? 'flex-end' : 'flex-start',
          width: '84%',
          marginBottom: spacing.sm,
        }}
      >
        {showAuthor && !mine ? (
          <AmaniText variant="captionStrong" style={[plainLabel, { marginBottom: 2, alignSelf: 'flex-start' }]}>
            {author}
          </AmaniText>
        ) : null}
        <Surface>
          <View style={{ ...shape, paddingVertical: spacing.xs }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <PlayButton
                status={listening}
                subject={`le message vocal. ${mine ? 'Vous' : author}, ${timeOf(date)}${status}`}
                onPress={onToggle}
                onLongPress={report}
                accessibilityActions={
                  report ? [{ name: 'report', label: 'Signaler ce message' }] : undefined
                }
                onAccessibilityAction={report}
              />
              <View style={{ flex: 1 }}>
                <AudioTrack
                  seed={id}
                  position={position}
                  duration={duration}
                  onSeek={onSeek}
                  onLongPress={report}
                />
              </View>
              {clock === null ? null : (
                <AmaniText variant="captionStrong" accessibilityLabel={spokenClock(clock)}>
                  {audioClock(clock)}
                </AmaniText>
              )}
            </View>
            {error ? <Notice message={error} /> : null}
          </View>
        </Surface>
        <AmaniText
          variant="caption"
          color="inkMuted"
          align={mine ? 'right' : 'left'}
          importantForAccessibility="no"
          style={[plainLabel, { marginTop: 2, alignSelf: mine ? 'flex-end' : 'flex-start' }]}
        >
          {`${timeOf(date)}${status}`}
        </AmaniText>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessible
      accessibilityRole={open ? 'button' : undefined}
      accessibilityLabel={`${mine ? 'Vous' : author}, ${timeOf(date)}${status}. ${
        text ?? `${attachment?.label}${open ? `. ${attachment?.action}` : ''}`
      }`}
      accessibilityActions={report ? [{ name: 'report', label: 'Signaler ce message' }] : undefined}
      onAccessibilityAction={report}
      onPress={open}
      onLongPress={report}
      style={{
        alignSelf: mine ? 'flex-end' : 'flex-start',
        maxWidth: '84%',
        marginBottom: spacing.sm,
      }}
    >
      {showAuthor && !mine ? (
        <AmaniText variant="captionStrong" style={[plainLabel, { marginBottom: 2, alignSelf: 'flex-start' }]}>
          {author}
        </AmaniText>
      ) : null}
      <Surface>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: mine ? 'flex-end' : 'flex-start',
            gap: spacing.xs,
            paddingVertical: spacing.sm,
            ...shape,
          }}
        >
          {attachment ? <Icon name={attachment.icon} /> : null}
          <AmaniText variant={text === null ? 'bodyStrong' : 'body'} style={{ flexShrink: 1 }}>
            {text ?? attachment?.label}
          </AmaniText>
        </View>
      </Surface>
      <AmaniText
        variant="caption"
        color="inkMuted"
        align={mine ? 'right' : 'left'}
        style={[plainLabel, { marginTop: 2, alignSelf: mine ? 'flex-end' : 'flex-start' }]}
      >
        {`${timeOf(date)}${status}`}
      </AmaniText>
    </Pressable>
  );
}
