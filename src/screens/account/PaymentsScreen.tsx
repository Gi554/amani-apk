import { useState } from 'react';
import { View } from 'react-native';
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
import {
  hasReceipt,
  paymentDay,
  paymentLines,
  statusLabel,
  type PaymentRecord,
} from './paymentLabels';

export type { PaymentRecord };

export interface PaymentsScreenProps {
  payments: readonly PaymentRecord[];
  onContact: (reference: string) => void;
  /** Absent : le reçu n'est pas proposé. */
  onOpenReceipt?: (id: number) => void;
  onBack: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function PaymentsScreen({
  payments,
  onContact,
  onOpenReceipt,
  onBack,
  loading = false,
  error,
  onRetry,
}: PaymentsScreenProps) {
  const [openId, setOpenId] = useState<number | null>(null);
  const open = payments.find(({ id }) => id === openId);
  return (
    <Screen>
      <Band color="lavender" top>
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
              subtitle={`${paymentDay(date)}. ${statusLabel(state)}`}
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
            <SummaryList items={paymentLines(open)} />
            <View style={{ height: spacing.lg }} />
            {onOpenReceipt && hasReceipt(open) ? (
              <Button
                label="Voir le reçu"
                style={{ marginBottom: spacing.sm }}
                onPress={() => {
                  setOpenId(null);
                  onOpenReceipt(open.id);
                }}
              />
            ) : null}
            <Button
              label="Signaler un problème"
              variant="outline"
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
