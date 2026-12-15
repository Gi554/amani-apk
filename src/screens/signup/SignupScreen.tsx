import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { ContactStep } from './ContactStep';
import { IdentityStep } from './IdentityStep';
import { PseudonymStep } from './PseudonymStep';
import type { SignupDraft, SignupErrorReason, SignupValues } from './types';

export interface SignupScreenProps {
  /** Appelé une fois les trois étapes remplies. La quatrième est l'écran du code. */
  onSubmit: (values: SignupValues) => void;
  /** Quitte l'inscription depuis la première étape. */
  onExit: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  submitting?: boolean;
  error?: SignupErrorReason | null;
}

const emptyDraft: SignupDraft = {
  usePseudonym: true,
  pseudonym: '',
  firstName: '',
  lastName: '',
  gender: null,
  email: '',
  phone: '',
  password: '',
};

/** Garde la saisie en mémoire entre les étapes. Rien n'est enregistré sur le téléphone. */
export function SignupScreen({
  onSubmit,
  onExit,
  onOpenTerms,
  onOpenPrivacy,
  submitting = false,
  error = null,
}: SignupScreenProps) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(emptyDraft);

  useEffect(() => {
    if (step === 0) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!submitting) setStep(step - 1);
      return true;
    });
    return () => subscription.remove();
  }, [step, submitting]);

  const common = {
    draft,
    onChange: (patch: Partial<SignupDraft>) => setDraft((current) => ({ ...current, ...patch })),
    onBack: () => {
      if (submitting) return;
      if (step === 0) onExit();
      else setStep(step - 1);
    },
  };

  if (step === 0) return <PseudonymStep {...common} onNext={() => setStep(1)} />;
  if (step === 1) return <IdentityStep {...common} onNext={() => setStep(2)} />;
  return (
    <ContactStep
      {...common}
      submitting={submitting}
      error={error}
      onOpenTerms={onOpenTerms}
      onOpenPrivacy={onOpenPrivacy}
      onNext={() => {
        const { gender } = draft;
        if (gender) onSubmit({ ...draft, gender });
      }}
    />
  );
}
