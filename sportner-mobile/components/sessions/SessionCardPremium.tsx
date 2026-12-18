import type { ReactNode } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import {
  CalendarDays,
  CircleCheck,
  Clock,
  Heart,
  MapPin,
  Repeat,
  Signal,
  Trees,
  type LucideIcon,
} from '@/components/icons';
import { AvatarStack } from '@/components/sessions/AvatarStack';
import { FillGauge } from '@/components/sessions/FillGauge';
import { PriceTag } from '@/components/sessions/PriceTag';
import { SessionBadge, type SessionBadgeVariant } from '@/components/sessions/SessionBadge';
import { SessionCover } from '@/components/sessions/SessionCover';
import { getSportIcon } from '@/components/sessions/sportIcons';
import { brand } from '@/constants/brand';
import { ICON_STROKE_WIDTH, iconColor, iconSize } from '@/constants/icons';
import { SIMULATED_USER_POSITION } from '@/lib/location';
import {
  fillRatio,
  formatDistanceKm,
  formatRecurrence,
  formatSessionDay,
  formatSessionLevel,
  formatSessionTimeRange,
  formatSpotsLeftLong,
  getSessionBookingInfo,
  isFull,
  isLastSpot,
  participantCount,
  sessionDistanceKm,
  type SessionBookingState,
} from '@/lib/sessions';
import type { Session } from '@/types/session';

type SessionCardPremiumProps = {
  session: Session;
  /** Pour les tests : date de référence de « Aujourd’hui » / « Demain ». */
  now?: Date;
};

const BOOKING_BADGES: Record<
  SessionBookingState,
  { variant: SessionBadgeVariant; icon: LucideIcon }
> = {
  booked: { variant: 'positive', icon: CircleCheck },
  free_venue: { variant: 'muted', icon: Trees },
  unconfirmed: { variant: 'muted', icon: Clock },
};

// Actions pas encore développées : message clair, aucune inscription simulée.
function comingSoon(message: string) {
  Alert.alert('Bientôt disponible', message);
}

/**
 * Carte de session de l'onglet Sessions (Découvrir). Toutes les valeurs
 * (places, prix, remplissage, réservation) sont calculées depuis le modèle
 * Session. L'ancienne SessionCard reste utilisée par l'onglet Carte.
 */
export function SessionCardPremium({ session, now }: SessionCardPremiumProps) {
  const full = isFull(session);
  const lastSpot = isLastSpot(session);
  const distanceKm = sessionDistanceKm(session, SIMULATED_USER_POSITION);
  const booking = getSessionBookingInfo(session);
  const bookingBadge = BOOKING_BADGES[booking.state];
  const recurrence = formatRecurrence(session);
  const SportIcon = getSportIcon(session.sport);
  const levelLabel =
    session.level === 'all' ? 'Tous niveaux' : `Niveau ${formatSessionLevel(session.level)}`;

  return (
    <View style={styles.shadow}>
      <View style={styles.card}>
        <SessionCover session={session}>
          <View style={styles.coverTop}>
            <SessionBadge label={session.sport} variant="light" icon={SportIcon} />
            <TouchableOpacity
              style={styles.favorite}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Ajouter aux favoris"
              hitSlop={8}
              onPress={() => comingSoon('Les sessions favorites arrivent prochainement.')}
            >
              <Heart size={iconSize.sm} strokeWidth={ICON_STROKE_WIDTH} color={iconColor.default} />
            </TouchableOpacity>
          </View>
          {full || lastSpot ? (
            <View style={styles.coverBottom}>
              {full ? (
                <SessionBadge label="Complet" variant="dark" />
              ) : (
                <SessionBadge label="Dernière place" variant="accent" />
              )}
            </View>
          ) : null}
        </SessionCover>

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={2}>
              {session.title}
            </Text>
            <PriceTag amountCents={session.pricePerPlayer.amountCents} />
          </View>

          <View style={styles.meta}>
            <MetaLine icon={CalendarDays}>
              {formatSessionDay(session, now)} · {formatSessionTimeRange(session)}
            </MetaLine>
            <MetaLine icon={MapPin}>
              {session.venue.name}
              {distanceKm != null ? ` · ${formatDistanceKm(distanceKm)} km` : ''}
            </MetaLine>
          </View>

          <View style={styles.badges}>
            <SessionBadge label={levelLabel} icon={Signal} />
            <SessionBadge
              label={booking.label}
              variant={bookingBadge.variant}
              icon={bookingBadge.icon}
            />
            {recurrence ? <SessionBadge label={recurrence} icon={Repeat} /> : null}
          </View>

          <View style={styles.participants}>
            <View style={styles.participantsRow}>
              <AvatarStack members={session.participants} />
              <Text style={styles.participantsText} numberOfLines={1}>
                {participantCount(session)}/{session.capacity} participants
              </Text>
            </View>
            <View style={styles.gaugeRow}>
              <View style={styles.gauge}>
                <FillGauge ratio={fillRatio(session)} />
              </View>
              <Text
                style={[styles.spots, (full || lastSpot) && styles.spotsStrong]}
                numberOfLines={1}
              >
                {formatSpotsLeftLong(session)}
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              activeOpacity={0.8}
              onPress={() => comingSoon('La fiche détaillée des sessions arrive prochainement.')}
            >
              <Text style={styles.secondaryButtonText}>Voir la session</Text>
            </TouchableOpacity>
            {full ? (
              <TouchableOpacity
                style={[styles.button, styles.waitlistButton]}
                activeOpacity={0.85}
                onPress={() => comingSoon('L’inscription en liste d’attente arrive prochainement.')}
              >
                <Text style={styles.waitlistButtonText}>Liste d’attente</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.button, styles.primaryButton]}
                activeOpacity={0.85}
                onPress={() =>
                  comingSoon('La demande pour rejoindre une session arrive avec le backend.')
                }
              >
                <Text style={styles.primaryButtonText}>Rejoindre</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

type MetaLineProps = {
  icon: LucideIcon;
  children: ReactNode;
};

function MetaLine({ icon: Icon, children }: MetaLineProps) {
  return (
    <View style={styles.metaLine}>
      <Icon size={iconSize.xs} strokeWidth={ICON_STROKE_WIDTH} color={iconColor.muted} />
      <Text style={styles.metaText} numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Ombre sur un conteneur séparé : `overflow: hidden` (coins de la photo) la couperait sur iOS.
  shadow: {
    borderRadius: 22,
    backgroundColor: brand.surface,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  card: {
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: brand.surface,
  },
  coverTop: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  favorite: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
  },
  coverBottom: {
    position: 'absolute',
    left: 12,
    bottom: 12,
  },
  body: {
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  title: {
    flex: 1,
    color: brand.text,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 22,
  },
  meta: {
    gap: 6,
    marginTop: 8,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    flex: 1,
    color: brand.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  participants: {
    gap: 10,
    marginTop: 14,
  },
  participantsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  participantsText: {
    color: brand.text,
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },
  gaugeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  gauge: {
    flex: 1,
  },
  spots: {
    color: brand.textMuted,
    fontSize: 12.5,
    fontWeight: '700',
  },
  spotsStrong: {
    color: brand.text,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  button: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButton: {
    backgroundColor: brand.surfaceMuted,
  },
  secondaryButtonText: {
    color: brand.text,
    fontSize: 13.5,
    fontWeight: '800',
  },
  primaryButton: {
    backgroundColor: brand.accent,
  },
  primaryButtonText: {
    color: brand.black,
    fontSize: 13.5,
    fontWeight: '800',
  },
  waitlistButton: {
    backgroundColor: brand.black,
  },
  waitlistButtonText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
});
