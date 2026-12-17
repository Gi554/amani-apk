import { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, FlatList, TextInput, View } from 'react-native';
import {
  AmaniText,
  type AudioPlayback,
  Band,
  Button,
  capitalize,
  frenchDate,
  HelpButton,
  IconButton,
  LoadingMark,
  Notice,
  Screen,
  Sheet,
  TextLink,
  TopBar,
} from '../../components';
import { borders, radii, sizes, spacing, useTheme } from '../../theme';
import {
  AttachmentPreviewSheet,
  AttachmentSourceSheet,
  type AttachmentPicker,
} from './AttachmentSheets';
import { MessageBubble } from './MessageBubble';
import { quotaText } from './quotaText';
import { ReportSheet, type ReportReason } from './ReportSheet';
import type { ChatMessage, ChatQuota } from './types';
import { VoiceComposer, type VoiceRecording } from './VoiceComposer';

export interface ConversationScreenProps {
  name: string;
  /** Vrai : chaque message reçu montre son auteur. Faux : conversation à deux, sans nom répété. */
  group?: boolean;
  /** Du plus ancien au plus récent. */
  messages: readonly ChatMessage[];
  /** Vrai si le serveur a confirmé l'envoi. Sinon la saisie est conservée. */
  onSend: (text: string) => Promise<boolean>;
  onBack: () => void;
  onHelp: () => void;
  /** Absent : conversation sans limite, par exemple un groupe. */
  quota?: ChatQuota | null;
  onUnlock?: () => void;
  attachmentControl?: (sending: boolean) => React.ReactNode;
  /** Choix puis aperçu intégrés à l'écran. Remplace alors `attachmentControl`. */
  attachments?: AttachmentPicker;
  onOpenAttachment?: (id: string) => void;
  /** Écoute d'un message vocal dans sa bulle. Absent : il s'ouvre comme un fichier. */
  playbackOf?: (id: string) => AudioPlayback | undefined;
  /** Envoie le motif choisi. Vrai si le serveur a confirmé le signalement. */
  onReport?: (id: string, reason: ReportReason) => Promise<boolean>;
  loading?: boolean;
  /** Connexion temps réel perdue. */
  reconnecting?: boolean;
  /** Les messages déjà chargés restent affichés sous l'erreur. */
  error?: string | null;
  onRetry?: () => void;
  /** Raison pour laquelle l'envoi est suspendu. On peut continuer à écrire, pas à envoyer. */
  sendingPaused?: string | null;
  /** Texte non envoyé, retrouvé à l'ouverture. Lu une seule fois. */
  initialDraft?: string;
  /** Brouillon de cette conversation. Vide après un envoi confirmé. */
  onDraftChange?: (text: string) => void;
  /** Absent : pas de bouton micro. L'appelant efface l'enregistrement en quittant l'écran. */
  voice?: VoiceRecording;
}

const dayOf = (iso: string) =>
  capitalize(
    frenchDate(new Date(iso), { weekday: 'long', day: 'numeric', month: 'long' }),
  );

export function ConversationScreen({
  name,
  group,
  messages,
  onSend,
  onBack,
  onHelp,
  quota,
  onUnlock,
  attachmentControl,
  attachments,
  onOpenAttachment,
  playbackOf,
  onReport,
  loading = false,
  reconnecting = false,
  error,
  onRetry,
  sendingPaused,
  initialDraft = '',
  onDraftChange,
  voice,
}: ConversationScreenProps) {
  const { colors, typography } = useTheme();
  const [draft, setDraft] = useState(initialDraft);
  const keepDraft = useRef(onDraftChange);
  keepDraft.current = onDraftChange;
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const choose = () => {
    const [only, ...others] = attachments?.sources ?? [];
    if (only && others.length === 0) attachments?.onPick(only);
    else setChoosing(true);
  };
  const [reported, setReported] = useState<string | null>(null);
  // La liste est inversée : elle s'ouvre sur le dernier message sans défilement à calculer.
  const newestFirst = useMemo(() => [...messages].reverse(), [messages]);
  const limited = quota && !quota.unlocked ? quota : null;
  const exhausted = limited !== null && limited.remaining <= 0;
  const retry = onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined;
  const empty = messages.length === 0;
  const voiceActive = voice !== undefined && voice.status !== 'idle';
  const voiceSending = voice?.sending === true;
  const [leaving, setLeaving] = useState(false);
  const leave = () => (voiceActive ? setLeaving(true) : onBack());

  useEffect(() => {
    if (!voiceActive) {
      setLeaving(false);
      return;
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setLeaving(true);
      return true;
    });
    return () => subscription.remove();
  }, [voiceActive]);

  // L'envoi vient de finir : la question posée ne vaut plus, le résultat s'affiche dessous.
  useEffect(() => setLeaving(false), [voiceSending]);

  useEffect(() => {
    keepDraft.current?.(draft);
  }, [draft]);

  const send = async () => {
    const text = draft.trim();
    if (!text || sending || sendingPaused) return;
    setSending(true);
    setFailed(false);
    const sent = await onSend(text).catch(() => false);
    setSending(false);
    if (sent) setDraft((current) => (current.trim() === text ? '' : current));
    else setFailed(true);
  };

  // Sur les motifs, un texte hors bulle garde un aplat derrière lui.
  const plainLabel = {
    paddingHorizontal: spacing.xs,
    borderRadius: radii.field,
    backgroundColor: colors.paper,
  };

  return (
    <Screen
      scroll={false}
      backdrop="quotidien"
      footer={
        <Band bottom style={{ paddingTop: spacing.xs }}>
          {sendingPaused && error ? (
            // L'erreur et « Réessayer » sont déjà en haut : garder la place pour les messages.
            <AmaniText variant="caption" style={{ marginBottom: spacing.xs }}>
              {sendingPaused}
            </AmaniText>
          ) : sendingPaused ? (
            <Notice message={sendingPaused} action={retry} />
          ) : failed ? (
            // Sans réponse du serveur, le message est peut-être arrivé : ne pas affirmer le contraire.
            <Notice
              message={
                exhausted
                  ? 'L’envoi n’est pas confirmé.'
                  : 'L’envoi n’est pas confirmé. Votre texte est toujours ici.'
              }
            />
          ) : null}
          {attachments?.error ? <Notice message={attachments.error} /> : null}
          {limited ? (
            <AmaniText
              variant="caption"
              color="inkMuted"
              accessibilityLiveRegion="polite"
              style={{ marginBottom: spacing.xs }}
            >
              {quotaText(limited)}
            </AmaniText>
          ) : null}
          {!exhausted && !voiceActive ? attachmentControl?.(sending) : null}
          {voice && voiceActive ? (
            <VoiceComposer recording={voice} sendingPaused={Boolean(sendingPaused) || exhausted} />
          ) : voice?.error ? (
            <Notice message={voice.error} />
          ) : null}
          {exhausted ? (
            <>
              {draft.trim() ? (
                <AmaniText style={{ marginBottom: spacing.sm }}>
                  Votre texte reste dans cette conversation.
                </AmaniText>
              ) : null}
              {onUnlock ? <Button label="Voir comment continuer" onPress={onUnlock} /> : null}
              {/* Une limite de messages ne doit jamais ressembler à une porte fermée. */}
              <TextLink align="center" label="Besoin d’aide maintenant" onPress={onHelp} />
            </>
          ) : voiceActive ? null : (
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs }}>
              {attachments && attachments.sources.length > 0 ? (
                <IconButton
                  icon="attach"
                  label="Joindre un fichier"
                  disabled={sending || Boolean(sendingPaused)}
                  onPress={choose}
                />
              ) : null}
              <TextInput
                accessibilityLabel={group ? `Message au groupe ${name}` : `Message à ${name}`}
                placeholder="Votre message"
                placeholderTextColor={colors.inkMuted}
                selectionColor={colors.accent}
                value={draft}
                onChangeText={setDraft}
                multiline
                style={{
                  flex: 1,
                  minHeight: sizes.touch + 4,
                  maxHeight: 140,
                  borderWidth: borders.control,
                  borderColor: colors.ink,
                  borderRadius: radii.chip,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  color: colors.ink,
                  fontFamily: typography.body.fontFamily,
                  fontSize: typography.body.fontSize,
                }}
              />
              {voice && !draft.trim() && !sending ? (
                <IconButton
                  icon="mic"
                  label="Enregistrer un message vocal"
                  solid
                  disabled={Boolean(sendingPaused)}
                  onPress={voice.onStart}
                />
              ) : (
                <IconButton
                  icon="send"
                  label={sending ? 'Envoi en cours' : 'Envoyer'}
                  solid
                  disabled={!draft.trim() || sending || Boolean(sendingPaused)}
                  onPress={send}
                />
              )}
            </View>
          )}
        </Band>
      }
    >
      <Band top style={{ paddingBottom: spacing.xs }}>
        <TopBar onBack={leave} right={<HelpButton onPress={onHelp} />} />
        <AmaniText variant="heading" numberOfLines={1}>
          {name}
        </AmaniText>
      </Band>
      {reconnecting && !error ? (
        <Band style={{ paddingTop: spacing.xs, paddingBottom: spacing.xs }}>
          <AmaniText variant="caption" accessibilityLiveRegion="polite">
            Reconnexion en cours. Les nouveaux messages arriveront ensuite.
          </AmaniText>
        </Band>
      ) : null}
      {error && !empty ? (
        <Band style={{ paddingTop: spacing.xs, paddingBottom: spacing.xs }}>
          <Notice message={error} action={retry} />
        </Band>
      ) : null}
      {empty && (loading || error) ? (
        <Band grow>
          {loading ? (
            <LoadingMark label="Chargement des messages" />
          ) : (
            <Notice message={error ?? ''} action={retry} />
          )}
        </Band>
      ) : (
        <FlatList
          inverted
          data={newestFirst}
          keyExtractor={({ id }) => id}
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: spacing.gutter, paddingVertical: spacing.sm }}
          ListFooterComponent={
            <AmaniText
              variant="caption"
              color="inkMuted"
              align="center"
              style={{
                marginVertical: spacing.sm,
                padding: spacing.xs,
                borderRadius: radii.field,
                backgroundColor: colors.lavender,
              }}
            >
              Les réponses peuvent prendre du temps. Ce n’est pas un service d’urgence.
            </AmaniText>
          }
          renderItem={({ item, index }) => {
            const older = newestFirst[index + 1];
            const firstOfDay = !older || dayOf(older.date) !== dayOf(item.date);
            return (
              <View>
                {firstOfDay ? (
                  <AmaniText
                    variant="captionStrong"
                    align="center"
                    style={[plainLabel, { alignSelf: 'center', marginVertical: spacing.sm }]}
                  >
                    {dayOf(item.date)}
                  </AmaniText>
                ) : null}
                <MessageBubble
                  message={item}
                  authorName={group ? 'Une personne du groupe' : name}
                  showAuthor={group}
                  onOpen={onOpenAttachment}
                  playback={item.type === 'AUDIO' ? playbackOf?.(item.id) : undefined}
                  onReport={onReport ? setReported : undefined}
                />
              </View>
            );
          }}
        />
      )}
      {attachments && choosing ? (
        <AttachmentSourceSheet
          sources={attachments.sources}
          onPick={attachments.onPick}
          onClose={() => setChoosing(false)}
        />
      ) : null}
      {attachments?.pending ? (
        <AttachmentPreviewSheet
          key={attachments.pending.id}
          attachment={attachments.pending}
          recipient={name}
          group={group}
          sendingPaused={Boolean(sendingPaused) || exhausted}
          onSend={attachments.onSend}
          onDiscard={attachments.onDiscard}
        />
      ) : null}
      {reported !== null && onReport ? (
        <ReportSheet
          key={reported}
          onSend={(reason) => onReport(reported, reason)}
          onHelp={onHelp}
          onClose={() => setReported(null)}
        />
      ) : null}
      <Sheet
        visible={leaving}
        title={voiceSending ? 'Envoi en cours' : 'Quitter sans envoyer ?'}
        onClose={() => setLeaving(false)}
      >
        <AmaniText style={{ marginBottom: spacing.md }}>
          {voiceSending
            ? 'Votre message vocal est peut-être déjà arrivé. Vous pourrez quitter dès que l’envoi sera terminé.'
            : 'Votre message vocal sera effacé de ce téléphone.'}
        </AmaniText>
        <Button label="Rester ici" onPress={() => setLeaving(false)} />
        {voiceSending ? null : (
          <TextLink
            align="center"
            label="Effacer et quitter"
            onPress={() => {
              voice?.onDiscard();
              onBack();
            }}
          />
        )}
      </Sheet>
    </Screen>
  );
}
