import { Notice } from '../../components';

/** Ce que le téléphone refuse à l'application. */
export type BlockedMedia = 'microphone' | 'camera' | 'both';

const messages: Record<BlockedMedia, string> = {
  microphone: 'Votre téléphone bloque le micro pour cette application. On ne peut pas vous entendre.',
  camera: 'Votre téléphone bloque la caméra pour cette application. Vous pouvez continuer sans image.',
  both: 'Votre téléphone bloque le micro et la caméra pour cette application. On ne peut ni vous entendre ni vous voir.',
};

export interface PermissionNoticeProps {
  blocked: BlockedMedia;
  /** Ouvre les réglages du téléphone. Absent : pas de bouton. */
  onOpenSettings?: () => void;
}

/** Refuser une autorisation ne ferme jamais l'appel : le message dit ce qui reste possible. */
export function PermissionNotice({ blocked, onOpenSettings }: PermissionNoticeProps) {
  return (
    <Notice
      message={messages[blocked]}
      action={
        onOpenSettings ? { label: 'Ouvrir les réglages', onPress: onOpenSettings } : undefined
      }
    />
  );
}
