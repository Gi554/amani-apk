import { Pressable, View } from 'react-native';
import { AmaniText, Icon, type IconName } from '../../components';
import { radii, sizes, spacing, useTheme } from '../../theme';
import type { ChatMessage } from './types';

const attachments: Partial<Record<string, { icon: IconName; label: string; action: string }>> = {
  AUDIO: { icon: 'play', label: 'Message vocal', action: 'Écouter' },
  IMAGE: { icon: 'eye', label: 'Image', action: 'Voir' },
  VIDEO: { icon: 'video', label: 'Vidéo', action: 'Voir' },
  FILE: { icon: 'download', label: 'Document', action: 'Ouvrir' },
  CALL: { icon: 'phone', label: 'Appel', action: '' },
};

export const timeOf = (iso: string): string => {
  const date = new Date(iso);
  return `${date.getHours()} h ${String(date.getMinutes()).padStart(2, '0')}`;
};

export interface MessageBubbleProps {
  message: ChatMessage;
  /** Utilisé si le message n'indique pas son auteur. */
  authorName: string;
  /** Par défaut, le nom n'apparaît que s'il est fourni avec le message. */
  showAuthor?: boolean;
  onOpen?: (id: string) => void;
  /** Appui long sur un message reçu. */
  onReport?: (id: string) => void;
}

export function MessageBubble({
  message,
  authorName,
  showAuthor = Boolean(message.authorName),
  onOpen,
  onReport,
}: MessageBubbleProps) {
  const { colors } = useTheme();
  const { id, type, content, mine, date, read } = message;
  const author = message.authorName || authorName;
  const attachment = type === 'TEXT' ? undefined : attachments[type];
  const text = type === 'TEXT' || !attachment ? content || 'Message non pris en charge' : null;
  const open = attachment?.action && onOpen ? () => onOpen(id) : undefined;
  const report = !mine && onReport ? () => onReport(id) : undefined;
  const status = mine ? (read ? ', lu' : ', envoyé') : '';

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
        <AmaniText variant="captionStrong" style={{ marginBottom: 2, marginLeft: spacing.xs }}>
          {author}
        </AmaniText>
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: mine ? 'flex-end' : 'flex-start',
          gap: spacing.xs,
          minHeight: sizes.touch,
          paddingVertical: spacing.sm,
          paddingHorizontal: spacing.md,
          borderRadius: radii.bubble,
          borderBottomLeftRadius: mine ? radii.bubble : 6,
          borderBottomRightRadius: mine ? 6 : radii.bubble,
          backgroundColor: mine ? colors.sky : colors.linen,
        }}
      >
        {attachment ? <Icon name={attachment.icon} /> : null}
        <AmaniText variant={text === null ? 'bodyStrong' : 'body'} style={{ flexShrink: 1 }}>
          {text ?? attachment?.label}
        </AmaniText>
      </View>
      <AmaniText
        variant="caption"
        color="inkMuted"
        align={mine ? 'right' : 'left'}
        style={{ marginTop: 2, marginHorizontal: spacing.xs }}
      >
        {`${timeOf(date)}${status}`}
      </AmaniText>
    </Pressable>
  );
}
