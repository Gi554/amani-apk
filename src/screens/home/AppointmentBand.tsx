import type { ReactNode } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import {
  AmaniText,
  Band,
  ClockIllustration,
  PeopleIllustration,
  PersonBust,
} from '../../components';
import { radii, spacing, useTheme } from '../../theme';

export interface NextAppointment {
  /** Jour affiché, par exemple « Jeudi 17 décembre ». */
  day: string;
  /** Jour sans la date, seul visible en mode discret, par exemple « Jeudi ». */
  weekday: string;
  /** Heure mise en forme par `frenchTime`, par exemple « 14 h 30 ». */
  time: string;
  /** Par exemple « Vidéo, 45 minutes ». */
  details: string;
  professionalName?: string;
  photoUrl?: string | null;
}

export interface AppointmentBandProps {
  appointment: NextAppointment | null;
  discreet: boolean;
  onOpen: () => void;
  onFind: () => void;
}

export function AppointmentBand({ appointment, discreet, onOpen, onFind }: AppointmentBandProps) {
  const { width, fontScale } = useWindowDimensions();
  /** Petit écran ou texte agrandi : le dessin se réduit et laisse la place aux mots. */
  const narrow = width / fontScale < 340;

  if (!appointment) {
    const title = 'Envie de parler ?';
    const subtitle = 'Des gens formés pour écouter, à votre rythme.';
    return (
      <PressableBand label={`${title} ${subtitle}`} onPress={onFind}>
        <AmaniText variant="heading">{title}</AmaniText>
        <AmaniText style={{ marginTop: spacing.xxs }}>{subtitle}</AmaniText>
        <View
          style={{
            flexDirection: narrow ? 'column' : 'row',
            justifyContent: 'space-between',
            alignItems: narrow ? 'flex-start' : 'center',
            gap: spacing.sm,
            marginTop: spacing.sm,
          }}
        >
          <Cue label="Trouver quelqu’un" />
          <View style={{ alignSelf: 'flex-end' }}>
            <PeopleIllustration width={176} />
          </View>
        </View>
      </PressableBand>
    );
  }

  const { day, weekday, time, details, professionalName: name, photoUrl = null } = appointment;
  const person = discreet ? undefined : name;
  return (
    <PressableBand
      // Un portrait dessiné peut être habillé en mangue : il se perdrait sur une bande mangue.
      color={person ? 'lavender' : 'mango'}
      label={
        discreet
          ? `Un moment vous est réservé. ${weekday}. Détails masqués`
          : [day, time, name ? `avec ${name}` : null, details].filter(Boolean).join(', ')
      }
      onPress={onOpen}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
        <View style={{ flex: 1, paddingBottom: spacing.lg }}>
          {discreet ? null : <AmaniText>{day}</AmaniText>}
          <AmaniText variant="heading">{discreet ? 'Un moment vous est réservé' : time}</AmaniText>
          {person ? <AmaniText>avec {person}</AmaniText> : null}
          <AmaniText style={{ marginTop: spacing.xxs, marginBottom: spacing.md }}>
            {discreet ? `${weekday}. Détails masqués` : details}
          </AmaniText>
          <Cue label="Voir l’agenda" />
        </View>
        {person ? (
          <View
            style={{
              overflow: 'hidden',
              borderTopLeftRadius: radii.round,
              borderTopRightRadius: radii.round,
            }}
          >
            <PersonBust name={person} uri={photoUrl} size={narrow ? 112 : 156} />
          </View>
        ) : (
          <View style={{ alignSelf: 'center', paddingBottom: spacing.lg }}>
            <ClockIllustration width={narrow ? 96 : 124} time={null} />
          </View>
        )}
      </View>
    </PressableBand>
  );
}

interface PressableBandProps {
  color?: 'mango' | 'lavender';
  label: string;
  onPress: () => void;
  children: ReactNode;
}

function PressableBand({ color = 'mango', label, onPress, children }: PressableBandProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      {({ pressed }) => (
        <Band color={color} style={{ paddingBottom: 0, opacity: pressed ? 0.8 : 1 }}>
          {children}
        </Band>
      )}
    </Pressable>
  );
}

/** Toute la bande se touche : ceci n'est qu'un repère, pas un second bouton. */
function Cue({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        borderRadius: radii.round,
        backgroundColor: colors.action,
      }}
    >
      <AmaniText variant="label" color="onAction">
        {label}
      </AmaniText>
    </View>
  );
}
