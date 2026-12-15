import { useState } from 'react';
import { Image, View } from 'react-native';
import {
  AmaniText,
  Button,
  Divided,
  Icon,
  ListRow,
  Notice,
  Sheet,
  TextLink,
  Thumb,
  type IconName,
} from '../../components';
import { radii, spacing, useTheme, type BandColor } from '../../theme';

export type AttachmentSource = 'photo' | 'camera' | 'document';

/** Fichier choisi, pas encore envoyé. */
export interface PendingAttachment {
  /** Change à chaque choix, par exemple l'adresse locale du fichier. */
  id: string;
  /** Type du serveur. */
  kind: 'IMAGE' | 'AUDIO' | 'VIDEO' | 'FILE';
  name: string;
  /** En octets. */
  size: number;
  /** Adresse locale de l'image. Absente : le nom suffit. */
  previewUri?: string | null;
  /** Raison lisible pour laquelle ce fichier serait refusé. L'envoi est alors bloqué. */
  problem?: string | null;
}

const KB = 1024;
/** « 850 Ko », « 1,2 Mo » */
export const fileSize = (bytes: number): string =>
  bytes < KB * KB
    ? `${Math.max(1, Math.round(bytes / KB))} Ko`
    : `${(bytes / KB / KB).toFixed(1).replace('.0', '').replace('.', ',')} Mo`;

/** Choix et envoi d'un fichier, pilotés par l'appelant. */
export interface AttachmentPicker {
  /** Uniquement les choix disponibles sur ce téléphone. */
  sources: readonly AttachmentSource[];
  onPick: (source: AttachmentSource) => void;
  /** Fichier choisi, montré avant l'envoi. */
  pending: PendingAttachment | null;
  /** Vrai si le serveur a confirmé : l'appelant remet alors `pending` à `null`. */
  onSend: () => Promise<boolean>;
  /** Efface aussi la copie temporaire. */
  onDiscard: () => void;
  /** Par exemple l'accès aux photos refusé. */
  error?: string | null;
}

const looks: Record<
  AttachmentSource,
  { title: string; subtitle: string; icon: IconName; color: BandColor }
> = {
  photo: { title: 'Photo ou vidéo', subtitle: 'Déjà sur ce téléphone', icon: 'image', color: 'sky' },
  camera: { title: 'Prendre une photo', subtitle: 'Avec l’appareil photo', icon: 'camera', color: 'rose' },
  document: { title: 'Document', subtitle: 'Déjà sur ce téléphone', icon: 'journal', color: 'palm' },
};

export interface AttachmentSourceSheetProps {
  sources: readonly AttachmentSource[];
  onPick: (source: AttachmentSource) => void;
  onClose: () => void;
}

export function AttachmentSourceSheet({ sources, onPick, onClose }: AttachmentSourceSheetProps) {
  return (
    <Sheet visible title="Joindre un fichier" onClose={onClose}>
      <Divided>
        {sources.map((source) => {
          const { title, subtitle, icon, color } = looks[source];
          return (
            <ListRow
              key={source}
              title={title}
              subtitle={subtitle}
              leading={
                <Thumb color={color}>
                  <Icon name={icon} />
                </Thumb>
              }
              onPress={() => {
                onClose();
                onPick(source);
              }}
            />
          );
        })}
      </Divided>
      <TextLink align="center" label="Annuler" onPress={onClose} />
    </Sheet>
  );
}

const questions = {
  IMAGE: 'Envoyer cette image ?',
  AUDIO: 'Envoyer ce son ?',
  VIDEO: 'Envoyer cette vidéo ?',
  FILE: 'Envoyer ce document ?',
} as const;
const icons = { IMAGE: 'image', AUDIO: 'play', VIDEO: 'video', FILE: 'journal' } as const;

export interface AttachmentPreviewSheetProps {
  attachment: PendingAttachment;
  /** Personne ou groupe qui recevra le fichier. */
  recipient: string;
  group?: boolean;
  sendingPaused?: boolean;
  onSend: () => Promise<boolean>;
  onDiscard: () => void;
}

/** À monter quand un fichier est choisi. Rien n'est parti avant « Envoyer ». */
export function AttachmentPreviewSheet({
  attachment,
  recipient,
  group = false,
  sendingPaused = false,
  onSend,
  onDiscard,
}: AttachmentPreviewSheetProps) {
  const { colors } = useTheme();
  const [state, setState] = useState<'idle' | 'sending' | 'failed'>('idle');
  const [unreadable, setUnreadable] = useState(false);
  const sending = state === 'sending';
  const { kind, name, size, previewUri, problem } = attachment;
  const discard = () => {
    if (!sending) onDiscard();
  };
  const send = async () => {
    if (sending || problem || sendingPaused) return;
    setState('sending');
    setState((await onSend().catch(() => false)) ? 'idle' : 'failed');
  };

  return (
    <Sheet
      visible
      title={problem ? 'Ce fichier ne peut pas partir' : questions[kind]}
      onClose={discard}
    >
      {kind === 'IMAGE' && previewUri && !unreadable ? (
        <Image
          source={{ uri: previewUri }}
          accessibilityLabel="Aperçu de l’image choisie"
          resizeMode="contain"
          onError={() => setUnreadable(true)}
          style={{
            width: '100%',
            height: 220,
            borderRadius: radii.field,
            backgroundColor: colors.linen,
            marginBottom: spacing.sm,
          }}
        />
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          marginBottom: spacing.md,
        }}
      >
        <Icon name={icons[kind]} />
        <View style={{ flex: 1 }}>
          <AmaniText variant="bodyStrong" numberOfLines={2}>
            {name}
          </AmaniText>
          <AmaniText variant="caption">{fileSize(size)}</AmaniText>
        </View>
      </View>
      {problem ? (
        <Notice message={problem} />
      ) : (
        <AmaniText style={{ marginBottom: spacing.md }}>
          {`${
            group ? `Chaque membre du groupe « ${recipient} »` : recipient
          } pourra l’ouvrir et en garder une copie. Le nom du fichier ne sera pas transmis, mais ses informations cachées, comme la date ou le lieu d’une photo, le seront.`}
        </AmaniText>
      )}
      {sendingPaused && !sending && !problem ? (
        <Notice message="L’envoi est suspendu pour le moment. Votre fichier reste ici." />
      ) : null}
      {state === 'failed' ? (
        <Notice message="L’envoi n’est pas confirmé. Regardez la conversation avant de réessayer." />
      ) : null}
      {problem ? (
        <Button label="Fermer" onPress={discard} />
      ) : (
        <>
          <Button
            label="Envoyer"
            icon="send"
            onPress={send}
            loading={sending}
            disabled={sendingPaused}
          />
          <TextLink align="center" label="Ne pas envoyer" onPress={discard} disabled={sending} />
        </>
      )}
    </Sheet>
  );
}
