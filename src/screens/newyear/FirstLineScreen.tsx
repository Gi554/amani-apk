import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { AmaniText, Band, Button, TextLink } from '../../components';
import { spacing } from '../../theme';
import { BigTitle } from './BigTitle';
import { StepHeader } from './StepHeader';
import { StepPage } from './StepPage';
import { isStroke, type Stroke } from './stroke';
import { StrokePad } from './StrokePad';

export interface FirstLineScreenProps {
  /** Trait déjà dessiné, pour revenir en arrière sans le perdre. */
  initial?: Stroke;
  /** Points en part de la surface, de 0 à 1. Rien n'est enregistré par l'écran. */
  onDone: (stroke: Stroke) => void;
  onSkip: () => void;
  onHelp: () => void;
}

const MAX_WIDTH = 520;

/** Étape 1 : la personne dessine son début d'année d'un trait. Facultatif. */
export function FirstLineScreen({ initial = [], onDone, onSkip, onHelp }: FirstLineScreenProps) {
  const [stroke, setStroke] = useState<Stroke>(initial);
  const { width, height } = useWindowDimensions();
  const pad = Math.min(width - spacing.gutter * 2, MAX_WIDTH);
  return (
    <StepPage
      color="night"
      actions={
        <>
          <Button
            label="C’est mon trait"
            disabled={!isStroke(stroke)}
            onPress={() => onDone(stroke)}
          />
          <TextLink label="Passer" align="center" onPress={onSkip} />
        </>
      }
    >
      <Band color="night" top grow style={{ paddingBottom: spacing.sm }}>
        <StepHeader step={1} onHelp={onHelp} />
        <BigTitle>Comment commence votre année ?</BigTitle>
        <AmaniText variant="heading" style={{ marginTop: spacing.sm }}>
          Dessinez-la d’un trait, avec le doigt.
        </AmaniText>
        <View style={{ flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.md }}>
          <View style={{ alignSelf: 'center' }}>
            <StrokePad
              stroke={stroke}
              onChange={setStroke}
              width={pad}
              height={Math.min(pad * 0.8, Math.max(200, height * 0.36))}
            />
          </View>
        </View>
        <AmaniText accessibilityLiveRegion="polite">
          {isStroke(stroke)
            ? 'Il vous ressemble ? Reposez le doigt pour en faire un autre.'
            : 'Haut, bas, calme ou agité : il n’y a pas de mauvais trait.'}
        </AmaniText>
      </Band>
    </StepPage>
  );
}
