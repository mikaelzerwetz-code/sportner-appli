import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { brand } from '@/constants/brand';
import { SIMULATED_USER_POSITION } from '@/lib/location';
import {
  formatBookingLabel,
  formatDistanceKm,
  formatPrice,
  formatRecurrence,
  formatSessionDay,
  formatSessionLevel,
  formatSessionTime,
  formatSpotsLeft,
  participantCount,
  sessionDistanceKm,
} from '@/lib/sessions';
import type { Session } from '@/types/session';

type SessionCardProps = {
  session: Session;
};

/**
 * Carte de session (onglet Sessions de Découvrir et aperçu de la Carte).
 * Les textes sont calculés à partir du modèle Session ; la refonte
 * graphique viendra à l'étape suivante.
 */
export function SessionCard({ session }: SessionCardProps) {
  const distanceKm = sessionDistanceKm(session, SIMULATED_USER_POSITION);
  const whereParts = [
    formatSessionDay(session),
    formatSessionTime(session),
    session.venue.name,
    distanceKm != null ? `${formatDistanceKm(distanceKm)} km` : null,
  ];
  const levelLabel =
    session.level === 'all' ? 'Tous niveaux' : `Niveau ${formatSessionLevel(session.level)}`;
  const priceParts = [
    formatPrice(session.pricePerPlayer.amountCents),
    formatBookingLabel(session),
    formatRecurrence(session),
  ];

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{session.title}</Text>
      <Text style={styles.time}>{whereParts.filter(Boolean).join(' · ')}</Text>
      <Text style={styles.level}>
        {levelLabel} · {participantCount(session)}/{session.capacity} participants ·{' '}
        {formatSpotsLeft(session)}
      </Text>
      <Text style={styles.level}>{priceParts.filter(Boolean).join(' · ')}</Text>

      <TouchableOpacity
        style={styles.button}
        activeOpacity={0.85}
        onPress={() =>
          Alert.alert(
            'Bientôt disponible',
            'La demande pour rejoindre une session arrive avec le backend.',
          )
        }
      >
        <Text style={styles.buttonText}>Rejoindre</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: brand.surface,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  title: {
    color: brand.text,
    fontSize: 15,
    fontWeight: '800',
  },
  time: {
    color: brand.textMuted,
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 5,
  },
  level: {
    color: brand.textMuted,
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 3,
  },
  button: {
    backgroundColor: brand.accent,
    borderRadius: 14,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: brand.black,
    fontSize: 13.5,
    fontWeight: '800',
  },
});
