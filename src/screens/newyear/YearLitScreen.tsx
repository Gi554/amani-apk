import { useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AmaniText, Band, Button, HangingLamp, SpeakerFace, TextLink } from '../../components';
import { festiveColors, spacing } from '../../theme';
import { BigTitle } from './BigTitle';
import { goals, type GoalKey } from './goals';
import { StepHeader } from './StepHeader';
import { StepPage } from './StepPage';
import { readyStrokes, strokePath, type Stroke } from './stroke';

export interface YearLitScreenProps {
  /** `null` si l'étape a été passée : un trait calme prend sa place. */
  stroke: Stroke | null;
  selected: readonly GoalKey[];
  /**
   * Vrai seulement quand le trait et les objectifs suivent vraiment la personne dans son compte.
   * Sinon, l'écran dit que rien n'est enregistré.
   */
  accountKeeps: boolean;
  onCreateAccount: () => void;
  onContinue: () => void;
  onHelp: () => void;
}

/** Étape 3 : le trait devient une voix, et chaque objectif une lampe allumée. */
export function YearLitScreen({
  stroke,
  selected,
  accountKeeps,
  onCreateAccount,
  onContinue,
  onHelp,
}: YearLitScreenProps) {
  const { width } = useWindowDimensions();
  const scene = Math.min(width, 520);
  const voice = { width: scene * 0.52, height: scene * 0.4 };
  const chosen = goals.filter(({ key }) => selected.includes(key));
  return (
    <StepPage
      color="night"
      actions={
        <>
          <Button label="Créer mon compte" onPress={onCreateAccount} />
          <TextLink label="Continuer sans compte" align="center" onPress={onContinue} />
        </>
      }
    >
      <Band
        color="night"
        top
        style={{ paddingBottom: 0, backgroundColor: festiveColors.tube }}
      >
        <StepHeader step={3} onHelp={onHelp} />
        <BigTitle>Votre année s’allume.</BigTitle>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel="Votre trait, dit par une personne qui sourit"
          style={{ width: scene, height: scene * 0.5, marginHorizontal: -spacing.gutter }}
        >
          <SpeakerFace width={scene} />
          <Svg
            width={voice.width}
            height={voice.height}
            style={{ position: 'absolute', right: spacing.sm, top: scene * 0.04 }}
          >
            <Path
              d={strokePath(stroke ?? readyStrokes.calm, voice.width, voice.height)}
              fill="none"
              stroke={festiveColors.gold}
              strokeWidth={9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      </Band>
      <Band color="night" grow style={{ paddingTop: 0 }}>
        {chosen.length > 0 ? (
          chosen.map(({ key, title, detail }) => (
            <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <HangingLamp />
              <View style={{ flex: 1, paddingVertical: spacing.xs }}>
                <AmaniText variant="heading">{title}</AmaniText>
                <AmaniText>{detail}</AmaniText>
              </View>
            </View>
          ))
        ) : (
          <AmaniText variant="heading" style={{ paddingVertical: spacing.lg }}>
            Rien à prévoir. On avance à votre rythme.
          </AmaniText>
        )}
        <View style={{ flexGrow: 1, justifyContent: 'flex-end', paddingTop: spacing.md }}>
          {accountKeeps ? (
            <>
              <AmaniText variant="bodyStrong">
                Un compte garde votre trait et vos objectifs.
              </AmaniText>
              <AmaniText>
                En décembre, on regardera ensemble le chemin parcouru. Sans compte, rien n’est
                enregistré.
              </AmaniText>
            </>
          ) : (
            <AmaniText>Votre trait et vos objectifs ne sont pas enregistrés.</AmaniText>
          )}
        </View>
      </Band>
    </StepPage>
  );
}
