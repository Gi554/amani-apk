import { useEffect, useState } from 'react';
import { BackHandler, TextInput, View } from 'react-native';
import {
  AmaniText,
  Band,
  Button,
  Icon,
  Notice,
  Screen,
  Sheet,
  SwitchRow,
  TextLink,
  TopBar,
} from '../../components';
import { sizes, spacing, useTheme, useTopTheme } from '../../theme';
import { PAGE_MAX_LENGTH, PAGE_TITLE_MAX_LENGTH, type JournalPage } from './types';

export type PageValues = Pick<JournalPage, 'title' | 'content' | 'pinned'>;

export interface PageEditorScreenProps {
  /** Page à modifier. Sans valeur : nouvelle page. */
  page?: PageValues;
  onSave: (values: PageValues) => void;
  onBack: () => void;
  saving?: boolean;
  error?: string | null;
}

/** Une page blanche. Aucun conseil ne s'affiche pendant l'écriture. */
export function PageEditorScreen({
  page,
  onSave,
  onBack,
  saving = false,
  error,
}: PageEditorScreenProps) {
  const { colors, typography } = useTheme();
  const { colors: top } = useTopTheme();
  const [title, setTitle] = useState(page?.title ?? '');
  const [content, setContent] = useState(page?.content ?? '');
  const [pinned, setPinned] = useState(page?.pinned ?? false);
  const [leaving, setLeaving] = useState(false);
  const changed =
    title !== (page?.title ?? '') ||
    content !== (page?.content ?? '') ||
    pinned !== (page?.pinned ?? false);
  const empty = !content.trim();
  const leave = () => (changed ? setLeaving(true) : onBack());

  useEffect(() => {
    if (!changed) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setLeaving(true);
      return true;
    });
    return () => subscription.remove();
  }, [changed]);

  const save = () => {
    if (!empty && !saving) onSave({ title: title.trim(), content: content.trim(), pinned });
  };
  const input = {
    color: colors.ink,
    padding: 0,
    textAlignVertical: 'top',
  } as const;

  return (
    <Screen backdrop="formes">
      <Band top>
        <TopBar
          onBack={leave}
          right={<TextLink label="Garder" onPress={save} disabled={empty || saving} />}
        />
        {error ? <Notice message={error} /> : null}
        <TextInput
          accessibilityLabel="Titre, facultatif"
          placeholder="Titre"
          placeholderTextColor={top.inkMuted}
          selectionColor={top.accent}
          value={title}
          onChangeText={setTitle}
          maxLength={PAGE_TITLE_MAX_LENGTH}
          maxFontSizeMultiplier={1.4}
          multiline
          submitBehavior="blurAndSubmit"
          style={[
            input,
            {
              minHeight: sizes.touch,
              color: top.ink,
              fontFamily: typography.heading.fontFamily,
              fontSize: 31,
              lineHeight: 36,
            },
          ]}
        />
      </Band>
      <Band bottom grow>
        <TextInput
          accessibilityLabel="Votre page"
          placeholder="Écrire"
          placeholderTextColor={colors.inkMuted}
          selectionColor={colors.accent}
          value={content}
          onChangeText={setContent}
          maxLength={PAGE_MAX_LENGTH}
          multiline
          scrollEnabled={false}
          style={[input, typography.reading, { flexGrow: 1, minHeight: 280 }]}
        />
        <SwitchRow label="Épingler en haut de mes pages" value={pinned} onChange={setPinned} />
        <View style={{ flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xs }}>
          <Icon name="lock" size={20} />
          <AmaniText variant="caption" color="inkMuted" style={{ flex: 1 }}>
            Les spécialistes ne lisent pas cette page. Elle n’a pas de bouton de partage.
          </AmaniText>
        </View>
      </Band>
      <Sheet visible={leaving} title="Quitter sans garder ?" onClose={() => setLeaving(false)}>
        <AmaniText style={{ marginBottom: spacing.md }}>
          Ce que vous venez d’écrire sera perdu.
        </AmaniText>
        {empty ? null : (
          <Button
            label="Garder ma page"
            onPress={() => {
              setLeaving(false);
              save();
            }}
            style={{ marginBottom: spacing.sm }}
          />
        )}
        <Button label="Continuer d’écrire" variant="outline" onPress={() => setLeaving(false)} />
        <TextLink align="center" label="Quitter sans garder" onPress={onBack} />
      </Sheet>
    </Screen>
  );
}
