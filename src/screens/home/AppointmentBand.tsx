import { Pressable, View } from 'react-native';
import { AmaniText, Band, PersonPhoto, StoolIllustration } from '../../components';
import { spacing, useTheme } from '../../theme';

export interface NextAppointment {
  /** Jour affiché, par exemple « Jeudi 17 décembre ». */
  day: string;
  /** Jour sans la date, seul visible en mode discret, par exemple « Jeudi ». */
  weekday: string;
  /** Par exemple « 14 h 30 ». */
  /** Heure mise en forme par `frenchTime`. */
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
  const { scheme } = useTheme();
  const hidden = appointment !== null && discreet;
  const name = appointment?.professionalName;
  const title = !appointment
    ? 'Rien de prévu'
    : hidden
      ? 'Un moment vous est réservé'
      : appointment.time;
  const subtitle = !appointment
    ? 'Trouver quelqu’un à qui parler'
    : hidden
      ? `${appointment.weekday}. Détails masqués`
      : appointment.details;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        hidden || !appointment
          ? `${title}. ${subtitle}`
          : [appointment.day, title, name ? `avec ${name}` : null, subtitle]
              .filter(Boolean)
              .join(', ')
      }
      onPress={appointment ? onOpen : onFind}
    >
      {({ pressed }) => (
        <Band
          color={scheme === 'dark' ? 'lavender' : 'paper'}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            minHeight: 190,
            opacity: pressed ? 0.8 : 1,
          }}
        >
          <View style={{ flex: 1 }}>
            {appointment && !hidden ? <AmaniText>{appointment.day}</AmaniText> : null}
            <AmaniText variant="heading">{title}</AmaniText>
            {!hidden && name ? <AmaniText>avec {name}</AmaniText> : null}
            <AmaniText style={{ marginTop: spacing.xxs }}>{subtitle}</AmaniText>
          </View>
          {appointment && !hidden && name ? (
            <PersonPhoto name={name} uri={appointment.photoUrl ?? null} size={120} />
          ) : (
            <StoolIllustration width={132} />
          )}
        </Band>
      )}
    </Pressable>
  );
}
