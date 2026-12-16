import { useEffect, useState } from 'react';
import { AmaniText, TextLink } from '../../components';
import { sizes } from '../../theme';

export interface ResendCodeProps {
  onResend: () => void;
  /** Délai du serveur entre deux envois, en secondes. */
  cooldown?: number;
  disabled?: boolean;
}

/** Le premier code vient de partir : l'attente commence dès l'affichage. */
export function ResendCode({ onResend, cooldown = 60, disabled }: ResendCodeProps) {
  const [availableAt, setAvailableAt] = useState(() => Date.now() + cooldown * 1000);
  const [now, setNow] = useState(() => Date.now());
  const remaining = Math.max(0, Math.ceil((availableAt - now) / 1000));
  const waiting = remaining > 0;

  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [availableAt, waiting]);

  if (waiting) {
    return (
      <AmaniText
        align="center"
        style={{ minHeight: sizes.touch, textAlignVertical: 'center' }}
      >
        {`Nouveau code possible dans ${remaining} s`}
      </AmaniText>
    );
  }
  return (
    <TextLink
      align="center"
      disabled={disabled}
      label="Recevoir un nouveau code"
      onPress={() => {
        const start = Date.now();
        setNow(start);
        setAvailableAt(start + cooldown * 1000);
        onResend();
      }}
    />
  );
}
