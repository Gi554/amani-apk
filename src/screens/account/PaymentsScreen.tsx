import { useState } from 'react';
import {
  AmaniText,
  Band,
  Button,
  Divided,
  formatPrice,
  ListRow,
  LoadingMark,
  Notice,
  Screen,
  Sheet,
  SummaryList,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';

/** Ligne de `me/payments/`. */
export interface PaymentRecord {
  id: number;
  /** `CONSULTATION` ou `CHAT_UNLOCK`. */
  purpose: string;
  /** `PENDING`, `SUCCESS`, `FAILED`, `REFUNDED`, `CREDITED`. */
  status: string;
  reference: string;
  amount: string;
  currency: string | null;
  professionalName: string | null;
  /** Date ISO du paiement, ou de sa création. */
  date: string;
}

export interface PaymentsScreenProps {
  payments: readonly PaymentRecord[];
  onContact: (reference: string) => void;
  onBack: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const statuses: Partial<Record<string, string>> = {
  PENDING: 'En attente',
  SUCCESS: 'Payé',
  FAILED: 'Refusé',
  REFUNDED: 'Remboursé',
  CREDITED: 'Transformé en avoir',
};
const purposes: Partial<Record<string, string>> = {
  CONSULTATION: 'Séance',
  CHAT_UNLOCK: 'Messagerie',
};
const dayOf = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export function PaymentsScreen({
  payments,
  onContact,
  onBack,
  loading = false,
  error,
  onRetry,
}: PaymentsScreenProps) {
  const [openId, setOpenId] = useState<number | null>(null);
  const open = payments.find(({ id }) => id === openId);
  const status = (value: string) => statuses[value] ?? 'À vérifier';
  return (
    <Screen>
      <Band color="palm" top>
        <TopBar onBack={onBack} />
        <AmaniText variant="title" style={{ marginTop: spacing.xl }}>
          Paiements
        </AmaniText>
      </Band>
      <Band bottom grow>
        {loading ? <LoadingMark label="Chargement de vos paiements" /> : null}
        {error ? (
          <Notice
            message={error}
            action={onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined}
          />
        ) : null}
        {!loading && !error && payments.length === 0 ? (
          <AmaniText>Aucun paiement pour le moment.</AmaniText>
        ) : null}
        <Divided>
          {payments.map(({ id, amount, currency, date, status: state }) => (
            <ListRow
              key={id}
              title={formatPrice(amount, currency)}
              subtitle={`${dayOf(date)}. ${status(state)}`}
              onPress={() => setOpenId(id)}
            />
          ))}
        </Divided>
      </Band>
      <Sheet
        visible={open !== undefined}
        title={open ? formatPrice(open.amount, open.currency) : ''}
        onClose={() => setOpenId(null)}
      >
        {open ? (
          <>
            <SummaryList
              items={[
                { label: 'État', value: status(open.status) },
                { label: 'Date', value: dayOf(open.date) },
                { label: 'Objet', value: purposes[open.purpose] ?? 'Service' },
                ...(open.professionalName
                  ? [{ label: 'Avec', value: open.professionalName }]
                  : []),
                { label: 'Référence', value: open.reference },
              ]}
            />
            <Button
              label="Signaler un problème"
              variant="outline"
              style={{ marginTop: spacing.lg }}
              onPress={() => {
                setOpenId(null);
                onContact(open.reference);
              }}
            />
          </>
        ) : null}
      </Sheet>
    </Screen>
  );
}
