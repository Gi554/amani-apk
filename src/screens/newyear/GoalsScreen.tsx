import { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { AmaniText, Band, Button, Divided, Icon, LampRow, TextLink } from '../../components';
import { borders, radii, spacing, useTheme } from '../../theme';
import { BigTitle } from './BigTitle';
import { goals, MAX_GOALS, toggleGoal, type GoalKey } from './goals';
import { StepHeader } from './StepHeader';
import { StepPage } from './StepPage';

export interface GoalsScreenProps {
  initial?: readonly GoalKey[];
  /** Un à trois objectifs, dans l'ordre choisi. Rien n'est enregistré par l'écran. */
  onDone: (selected: readonly GoalKey[]) => void;
  onSkip: () => void;
  onHelp: () => void;
}

const CHECK = 40;

/** Étape 2 : jusqu'à trois objectifs. Chaque choix allume une lampe. Facultatif. */
export function GoalsScreen({ initial = [], onDone, onSkip, onHelp }: GoalsScreenProps) {
  const [selected, setSelected] = useState<readonly GoalKey[]>(initial);
  const { width } = useWindowDimensions();
  const full = selected.length === MAX_GOALS;
  return (
    <StepPage
      color="paper"
      actions={
        <>
          <Button
            label="Allumer mon année"
            disabled={selected.length === 0}
            onPress={() => onDone(selected)}
          />
          <TextLink label="Passer" align="center" onPress={onSkip} />
        </>
      }
    >
      <Band color="night" top style={{ paddingBottom: spacing.md }}>
        <StepHeader step={2} onHelp={onHelp} />
        <View style={{ marginHorizontal: -spacing.gutter, marginTop: -spacing.sm }}>
          <LampRow width={width} lit={selected.length} />
        </View>
        <BigTitle>Qu’est-ce qui vous ferait du bien en 2027 ?</BigTitle>
        <AmaniText accessibilityLiveRegion="polite" style={{ marginTop: spacing.xs }}>
          {full
            ? 'Trois, c’est déjà bien. Retirez-en un pour changer.'
            : 'Jusqu’à trois, à changer quand vous voulez.'}
        </AmaniText>
      </Band>
      <Band grow style={{ paddingTop: spacing.xs, paddingBottom: spacing.xs }}>
        <Divided>
          {goals.map(({ key, title, detail }) => {
            const checked = selected.includes(key);
            return (
              <GoalRow
                key={key}
                title={title}
                detail={detail}
                checked={checked}
                disabled={full && !checked}
                onPress={() => setSelected((current) => toggleGoal(current, key))}
              />
            );
          })}
        </Divided>
      </Band>
    </StepPage>
  );
}

interface GoalRowProps {
  title: string;
  detail: string;
  checked: boolean;
  disabled: boolean;
  onPress: () => void;
}

function GoalRow({ title, detail, checked, disabled, onPress }: GoalRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={`${title}. ${detail}`}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 66,
        paddingVertical: spacing.xs,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View style={{ flex: 1 }}>
        <AmaniText variant="bodyStrong">{title}</AmaniText>
        <AmaniText>{detail}</AmaniText>
      </View>
      <View
        style={{
          width: CHECK,
          height: CHECK,
          borderRadius: radii.round,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: checked ? 0 : borders.control,
          borderColor: colors.inkMuted,
          backgroundColor: checked ? colors.tabSelected : 'transparent',
          opacity: disabled ? 0.4 : 1,
        }}
      >
        {checked ? <Icon name="check" color={colors.onTabSelected} /> : null}
      </View>
    </Pressable>
  );
}
