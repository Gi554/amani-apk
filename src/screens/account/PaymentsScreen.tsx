import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Divided,
  formatRecordedPrice,
  Icon,
  ListRow,
  LoadingMark,
  Notice,
  PurseIllustration,
  Screen,
  Sheet,
  SummaryList,
  Thumb,
  TopBar,
} from '../../components';
import { spacing } from '../../theme';
import {
  hasReceipt,
  isUnsettled,
  paymentDay,
  paymentLines,
  statusIcon,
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
  const { width, fontScale } = useWindowDimensions();
  /** Petit écran ou texte agrandi : le dessin passe au-dessus du titre. */
  const narrow = width / fontScale < 380;
  const [openId, setOpenId] = useState<number | null>(null);
  const open = payments.find(({ id }) => id === openId);
  return (
    <Screen>
      <Band color="mango" top style={{ paddingBottom: spacing.md }}>
        <TopBar onBack={onBack} />
        <View
          style={
            narrow
              ? { flexDirection: 'column-reverse' }
              : { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }
          }
        >
          <View style={{ flex: narrow ? undefined : 1, paddingBottom: spacing.xs }}>
            <AmaniText variant="title">Vos paiements</AmaniText>
            <AmaniText>Et vos reçus, bien rangés</AmaniText>
          </View>
          <PurseIllustration width={148} />
        </View>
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
          <>
            <AmaniText variant="heading">Rien à ranger pour l’instant</AmaniText>
            <AmaniText style={{ marginTop: spacing.xs }}>
              Vos paiements et leurs reçus apparaîtront ici.
            </AmaniText>
          </>
        ) : null}
        <Divided>
          {payments.map(({ id, amount, currency, date, status: state }) => (
            <ListRow
              key={id}
              title={formatRecordedPrice(amount, currency)}
              subtitle={`${paymentDay(date)}. ${statusLabel(state)}`}
              leading={
                <Thumb color={state === 'PENDING' ? 'mango' : 'lavender'}>
                  <Icon name={statusIcon(state)} />
                </Thumb>
              }
              onPress={() => setOpenId(id)}
            />
          ))}
        </Divided>
      </Band>
      <Sheet
        visible={open !== undefined}
        title={open ? formatRecordedPrice(open.amount, open.currency) : ''}
        onClose={() => setOpenId(null)}
      >
        {open ? (
          <>
            <SummaryList items={paymentLines(open)} />
            <View style={{ height: spacing.lg }} />
            {isUnsettled(open.status) ? (
              <Notice message="Ce paiement n’est pas confirmé. Ne payez pas une deuxième fois." />
            ) : null}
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
