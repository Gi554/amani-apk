import { AmaniText, Button, Sheet, TextLink } from '../../components';
import { spacing } from '../../theme';

export interface EndCallSheetProps {
  visible: boolean;
  /** Vrai si raccrocher clôture aussi le rendez-vous. */
  closesAppointment?: boolean;
  onEnd: () => void;
  onClose: () => void;
}

export function EndCallSheet({
  visible,
  closesAppointment = false,
  onEnd,
  onClose,
}: EndCallSheetProps) {
  return (
    <Sheet visible={visible} title="Terminer cet appel ?" onClose={onClose}>
      <AmaniText style={{ marginBottom: spacing.md }}>
        {closesAppointment
          ? 'Le rendez-vous sera clôturé, pas seulement l’appel.'
          : 'La communication sera coupée pour vous deux.'}
      </AmaniText>
      <Button label="Rester dans l’appel" onPress={onClose} />
      <Button
        label="Terminer"
        variant="outline"
        onPress={onEnd}
        style={{ marginTop: spacing.sm }}
      />
    </Sheet>
  );
}

export interface OpenCameraSheetProps {
  visible: boolean;
  onOpen: () => void;
  onClose: () => void;
}

/** À montrer avant chaque ouverture de la caméra, jamais avant sa coupure. */
export function OpenCameraSheet({ visible, onOpen, onClose }: OpenCameraSheetProps) {
  return (
    <Sheet visible={visible} title="Ouvrir la caméra ?" onClose={onClose}>
      <AmaniText style={{ marginBottom: spacing.md }}>
        Votre visage et ce qui vous entoure seront visibles pendant l’appel, même si vous utilisez
        un pseudonyme.
      </AmaniText>
      <Button label="Ouvrir la caméra" icon="video" onPress={onOpen} />
      <TextLink align="center" label="Rester sans image" onPress={onClose} />
    </Sheet>
  );
}
