import { useState } from 'react';
import { FlatList, Image, ScrollView, useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  ChipGroup,
  LoadingMark,
  Notice,
  PageProblem,
  Screen,
  TextLink,
  TopBar,
} from '../../components';
import { radii, spacing, typography, useTheme } from '../../theme';
import type { ReaderBlock } from './readerBlocks';

/** Page d'un document déjà convertie en image, par exemple depuis un PDF. */
export interface ReaderPage {
  uri: string;
  width: number;
  height: number;
}

export type ReaderContent =
  | { kind: 'article'; blocks: readonly ReaderBlock[] }
  | { kind: 'pages'; pages: readonly ReaderPage[] };

export interface ReaderScreenProps {
  title: string;
  /** `null` pendant l'ouverture, ou après un échec. */
  content: ReaderContent | null;
  onBack: () => void;
  onWritePage: () => void;
  /** Ouvre le fichier dans une autre application, si la lecture ici ne suffit pas. */
  onOpenOutside?: () => void;
  error?: string | null;
  onRetry?: () => void;
}

const textSizes = [
  { value: '1', label: 'Normal' },
  { value: '1.2', label: 'Grand' },
  { value: '1.45', label: 'Très grand' },
] as const;
const zooms = [
  { value: '1', label: 'Page entière' },
  { value: '1.8', label: 'Agrandir' },
] as const;

const scaled = ({ fontSize, lineHeight }: { fontSize: number; lineHeight: number }, scale: number) => ({
  fontSize: fontSize * scale,
  lineHeight: lineHeight * scale,
});

/** Lit un article ou les pages d'un document sans quitter Amani. */
export function ReaderScreen({
  title,
  content,
  onBack,
  onWritePage,
  onOpenOutside,
  error,
  onRetry,
}: ReaderScreenProps) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [textSize, setTextSize] = useState<(typeof textSizes)[number]['value']>('1');
  const [zoom, setZoom] = useState<(typeof zooms)[number]['value']>('1');

  const outside = onOpenOutside ? (
    <TextLink align="center" label="Ouvrir dans une autre application" onPress={onOpenOutside} />
  ) : null;
  const retry = onRetry ? { label: 'Réessayer', onPress: onRetry } : undefined;
  const empty =
    content !== null &&
    (content.kind === 'article' ? content.blocks.length === 0 : content.pages.length === 0);

  if (content === null || empty) {
    const stopped = Boolean(error) || empty;
    return (
      <Screen>
        <Band color="lavender" top bottom grow>
          <TopBar onBack={onBack} />
          <AmaniText variant="title">{title}</AmaniText>
          <View style={{ flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.lg }}>
            {stopped ? (
              <PageProblem
                message={error ?? 'Ce document n’a rien à lire ici.'}
                onRetry={onRetry}
              />
            ) : (
              <LoadingMark label="Ouverture du document" />
            )}
          </View>
          {stopped ? outside : null}
        </Band>
      </Screen>
    );
  }

  const head = (
    <Band color="lavender" top>
      <TopBar onBack={onBack} />
      <AmaniText variant="title" style={{ marginBottom: spacing.md }}>
        {title}
      </AmaniText>
      {content.kind === 'article' ? (
        <ChipGroup
          accessibilityLabel="Taille du texte"
          options={textSizes}
          selected={[textSize]}
          onToggle={setTextSize}
        />
      ) : (
        <ChipGroup
          accessibilityLabel="Taille des pages"
          options={zooms}
          selected={[zoom]}
          onToggle={setZoom}
        />
      )}
    </Band>
  );
  // Ce qui est déjà ouvert reste à l'écran si la suite du document échoue.
  const warning = error ? (
    <Band>
      <Notice message={error} action={retry} />
    </Band>
  ) : null;
  const end = (
    <Band bottom style={{ gap: spacing.sm }}>
      <Button label="Écrire une page" variant="outline" onPress={onWritePage} />
      {outside}
    </Band>
  );

  if (content.kind === 'article') {
    const scale = Number(textSize);
    return (
      <Screen>
        {head}
        {warning}
        <Band grow style={{ gap: spacing.md }}>
          {content.blocks.map(({ kind, text }, index) =>
            kind === 'heading' ? (
              <AmaniText
                key={index}
                variant="heading"
                style={{ ...scaled(typography.heading, scale), marginTop: spacing.sm }}
              >
                {text}
              </AmaniText>
            ) : (
              <View key={index} style={{ flexDirection: 'row', gap: spacing.sm }}>
                {kind === 'item' ? (
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: radii.round,
                      marginTop: 11 * scale,
                      backgroundColor: colors.ink,
                    }}
                  />
                ) : null}
                <AmaniText variant="reading" style={{ flex: 1, ...scaled(typography.reading, scale) }}>
                  {text}
                </AmaniText>
              </View>
            ),
          )}
        </Band>
        {end}
      </Screen>
    );
  }

  const { pages } = content;
  const pageWidth = width * Number(zoom);
  return (
    <Screen scroll={false}>
      <FlatList
        data={pages}
        extraData={pageWidth}
        keyExtractor={(_, index) => String(index)}
        initialNumToRender={2}
        windowSize={5}
        style={{ flex: 1 }}
        ListHeaderComponent={
          <View>
            {head}
            {warning}
          </View>
        }
        ListFooterComponent={end}
        renderItem={({ item, index }) => (
          <View style={{ paddingTop: spacing.sm }}>
            <AmaniText variant="caption" align="center" style={{ marginBottom: spacing.xxs }}>
              {`Page ${index + 1} sur ${pages.length}`}
            </AmaniText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Image
                source={{ uri: item.uri }}
                accessibilityLabel={`Page ${index + 1}, en image`}
                style={{
                  width: pageWidth,
                  height: pageWidth * (item.height / Math.max(1, item.width)),
                }}
              />
            </ScrollView>
          </View>
        )}
      />
    </Screen>
  );
}
