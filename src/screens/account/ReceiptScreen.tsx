import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  CoinIllustration,
  formatRecordedPrice,
  Notice,
  Screen,
  SummaryList,
  SwitchRow,
  TextLink,
  TopBar,
  type SummaryItem,
} from '../../components';
import { borders, PaperSurface, spacing, useTheme } from '../../theme';
import { paymentLines, type PaymentRecord } from './paymentLabels';
import { TicketEdge } from './TicketEdge';

/** Ce que le fichier exporté doit contenir, mot pour mot. */
export interface ReceiptContent {
  title: string;
  amount: string;
  lines: readonly SummaryItem[];
  discreet: boolean;
}

export type ReceiptExport = 'saved' | 'cancelled' | 'failed';

export interface ReceiptScreenProps {
  payment: PaymentRecord;
  /** Crée le fichier à partir de ce contenu, puis laisse choisir où le ranger. */
  onExport: (receipt: ReceiptContent) => Promise<ReceiptExport>;
  onReportProblem: (reference: string) => void;
  onBack: () => void;
}

/** Discret à l'ouverture : un reçu circule souvent hors de l'app. */
export function ReceiptScreen({ payment, onExport, onReportProblem, onBack }: ReceiptScreenProps) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [discreet, setDiscreet] = useState(true);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const saving = state === 'saving';
  const receipt: ReceiptContent = {
    title: 'Reçu de paiement',
    amount: formatRecordedPrice(payment.amount, payment.currency),
    lines: paymentLines(payment, discreet),
    discreet,
  };

  const save = async () => {
    if (saving) return;
    setState('saving');
    const result = await onExport(receipt).catch(() => 'failed' as const);
    setState(result === 'cancelled' ? 'idle' : result);
  };

  return (
    <Screen>
      <Band color="mango" top grow>
        <TopBar onBack={onBack} />
        <View style={{ flexGrow: 1, justifyContent: 'center', paddingBottom: spacing.sm }}>
          <View style={{ zIndex: 1, marginBottom: -48 }}>
            <CoinIllustration />
          </View>
          <View
            style={{
              paddingHorizontal: spacing.lg,
              paddingTop: 60,
              paddingBottom: spacing.md,
              backgroundColor: colors.paper,
            }}
          >
            <PaperSurface>
              <AmaniText variant="heading" align="center">
                {receipt.title}
              </AmaniText>
              <AmaniText
                variant="figure"
                align="center"
                numberOfLines={1}
                adjustsFontSizeToFit
                maxFontSizeMultiplier={1}
                style={{ marginVertical: spacing.md }}
              >
                {receipt.amount}
              </AmaniText>
              <View
                style={{ height: borders.line, backgroundColor: colors.line, marginBottom: spacing.md }}
              />
              <SummaryList items={receipt.lines} />
            </PaperSurface>
          </View>
          <TicketEdge width={width - spacing.gutter * 2} color={colors.paper} />
        </View>
      </Band>
      <Band bottom>
        <SwitchRow
          label="Reçu discret"
          description={
            discreet
              ? 'Ni le service utilisé ni la personne consultée n’apparaissent'
              : 'Le service utilisé et la personne consultée peuvent apparaître'
          }
          value={discreet}
          onChange={(value) => {
            setDiscreet(value);
            setState('idle');
          }}
          disabled={saving}
        />
        {state === 'failed' ? (
          <Notice message="Le reçu n’a pas pu être enregistré. Vous pouvez réessayer." />
        ) : null}
        {state === 'saved' ? <Notice icon="check" message="Le reçu est enregistré." /> : null}
        <Button
          label="Enregistrer le reçu"
          icon="download"
          onPress={save}
          loading={saving}
          style={{ marginTop: spacing.xs }}
        />
        <AmaniText variant="caption" color="inkMuted" style={{ marginTop: spacing.sm }}>
          Une fois enregistré, ce fichier n’est plus protégé par le verrouillage d’Amani.
        </AmaniText>
        <TextLink
          align="center"
          label="Signaler un problème"
          onPress={() => onReportProblem(payment.reference)}
          disabled={saving}
        />
      </Band>
    </Screen>
  );
}
