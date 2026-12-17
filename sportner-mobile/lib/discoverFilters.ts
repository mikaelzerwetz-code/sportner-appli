import type { QuickFiltersValue } from '@/components/discover/QuickFilters';
import { SIMULATED_USER_POSITION } from '@/lib/location';
import {
  isCourtBooked,
  isFree,
  isRecurring,
  levelMatches,
  sessionDistanceKm,
  spotsLeft,
} from '@/lib/sessions';
import { diffInDays, isSameDay } from '@/lib/timeIntent';
import type { Coach, DiscoverWhenIntent, SessionAdvancedFilters } from '@/types/discover';
import type { NearbyPlayer } from '@/types/home';
import type { GeoPoint, Session } from '@/types/session';

/**
 * Correspondance fictive intention <-> texte de disponibilité des joueurs
 * (pas de vraie base de disponibilité datée). Pour une date personnalisée,
 * on retombe sur la règle "aujourd'hui"/"demain" quand la date tombe pile
 * dessus, et on ne filtre pas au-delà (comme pour les autres intentions
 * non gérées explicitement) plutôt que de vider la liste sans raison réelle.
 */
export function matchesWhenIntent(
  availability: string,
  intent: DiscoverWhenIntent,
  customDate: Date | null,
  now: Date = new Date(),
): boolean {
  const text = availability.toLowerCase();
  const matchesToday = text.includes('ce soir') || text.includes('maintenant');
  const matchesTomorrow = text.includes('demain');

  if (intent === 'today') return matchesToday;
  if (intent === 'tomorrow') return matchesTomorrow;

  if (intent === 'custom' && customDate) {
    const diff = diffInDays(now, customDate);
    if (diff <= 0) return matchesToday;
    if (diff === 1) return matchesTomorrow;
  }

  return true;
}

/**
 * Filtrage centralisé et cumulatif des sportifs : toutes les conditions
 * actives (sport, quand, distance, niveau, âge, genre, pratique, profil
 * vérifié, recherche libre) sont appliquées dans le même `.filter()`, un
 * profil doit toutes les satisfaire pour apparaître. Pas de système de
 * filtrage parallèle.
 *
 * `normalizedQuery` doit déjà être en minuscules et sans espaces autour.
 * `now` n'est passé explicitement que par les tests.
 */
export function filterPlayers(
  players: NearbyPlayer[],
  filters: QuickFiltersValue,
  normalizedQuery: string,
  customDate: Date | null,
  now: Date = new Date(),
): NearbyPlayer[] {
  return players.filter((player) => {
    if (filters.sport && player.sport !== filters.sport) return false;
    if (filters.distance != null && player.distanceKm > filters.distance) return false;
    if (
      filters.levelRange &&
      (player.level < filters.levelRange.min || player.level > filters.levelRange.max)
    ) {
      return false;
    }
    if (filters.ageRange) {
      if (player.age < filters.ageRange.min) return false;
      // max === 70 signifie "70 ans et +" : pas de plafond réel dans ce cas.
      if (filters.ageRange.max < 70 && player.age > filters.ageRange.max) return false;
    }
    if (filters.gender && player.gender !== filters.gender) return false;
    if (filters.practiceIntent && player.practiceIntent !== filters.practiceIntent) return false;
    if (filters.verifiedOnly && !player.isVerified) return false;
    if (
      filters.timeIntent &&
      !matchesWhenIntent(player.availability, filters.timeIntent, customDate, now)
    ) {
      return false;
    }
    if (
      normalizedQuery &&
      !`${player.name} ${player.sport}`.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });
}

/**
 * « Quand ? » appliqué aux sessions, qui ont une vraie date : aujourd'hui,
 * demain, ou exactement le jour choisi dans le calendrier (aucun repli sur
 * « aujourd'hui » pour une date lointaine).
 */
export function matchesSessionWhen(
  session: Session,
  intent: DiscoverWhenIntent,
  customDate: Date | null,
  now: Date = new Date(),
): boolean {
  const start = new Date(session.startsAt);
  if (intent === 'today') return diffInDays(now, start) === 0;
  if (intent === 'tomorrow') return diffInDays(now, start) === 1;
  // 'custom' sans date choisie : pas de critère.
  return customDate ? isSameDay(start, customDate) : true;
}

/** Critères de la fenêtre « Filtres » des sessions, tous cumulatifs. */
export function matchesSessionAdvancedFilters(
  session: Session,
  filters: SessionAdvancedFilters,
): boolean {
  const { price } = filters;
  if (price?.kind === 'free' && !isFree(session)) return false;
  if (price?.kind === 'paid' && isFree(session)) return false;
  if (price?.kind === 'max' && session.pricePerPlayer.amountCents > price.maxCents) return false;
  if (filters.spotsAvailableOnly && spotsLeft(session) === 0) return false;
  if (filters.practiceIntent && session.practiceIntent !== filters.practiceIntent) return false;
  if (filters.courtBookedOnly && !isCourtBooked(session)) return false;
  if (filters.recurringOnly && !isRecurring(session)) return false;
  return true;
}

/** Nombre de critères actifs de la fenêtre « Filtres » des sessions (prix = 1 critère). */
export function countSessionAdvancedFilters(filters: SessionAdvancedFilters): number {
  return (
    (filters.price ? 1 : 0) +
    (filters.spotsAvailableOnly ? 1 : 0) +
    (filters.practiceIntent ? 1 : 0) +
    (filters.courtBookedOnly ? 1 : 0) +
    (filters.recurringOnly ? 1 : 0)
  );
}

/**
 * Filtrage centralisé et cumulatif des sessions : sport, quand, distance,
 * niveau, critères de la fenêtre « Filtres » des sessions et recherche
 * libre. Les critères propres aux sportifs (âge, genre, pratique
 * recherchée, profils vérifiés) sont ignorés ici.
 *
 * Seules les sessions programmées et pas encore commencées sont gardées,
 * triées par date. Une session sans coordonnées est exclue dès qu'un
 * rayon est choisi (sa distance est inconnue). `from` est la position
 * SIMULÉE de l'utilisateur tant que la géolocalisation n'est pas branchée.
 */
export function filterSessions(
  sessions: Session[],
  filters: QuickFiltersValue,
  normalizedQuery: string,
  customDate: Date | null,
  now: Date = new Date(),
  from: GeoPoint = SIMULATED_USER_POSITION,
): Session[] {
  return sessions
    .filter((session) => {
      if (session.status !== 'scheduled') return false;
      if (new Date(session.startsAt).getTime() <= now.getTime()) return false;
      if (filters.sport && session.sport !== filters.sport) return false;
      if (filters.distance != null) {
        const distance = sessionDistanceKm(session, from);
        if (distance == null || distance > filters.distance) return false;
      }
      if (filters.levelRange && !levelMatches(session.level, filters.levelRange)) return false;
      if (filters.timeIntent && !matchesSessionWhen(session, filters.timeIntent, customDate, now)) {
        return false;
      }
      if (!matchesSessionAdvancedFilters(session, filters.session)) return false;
      if (
        normalizedQuery &&
        !`${session.title} ${session.sport} ${session.venue.name} ${session.venue.city}`
          .toLowerCase()
          .includes(normalizedQuery)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
}

/** Filtrage des coachs (onglet Coachs) : sport et recherche libre, cumulatifs. */
export function filterCoaches(
  coaches: Coach[],
  sport: string | null,
  normalizedQuery: string,
): Coach[] {
  return coaches.filter((coach) => {
    if (sport && coach.sport !== sport) return false;
    if (
      normalizedQuery &&
      !`${coach.name} ${coach.sport} ${coach.specialty}`.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });
}
