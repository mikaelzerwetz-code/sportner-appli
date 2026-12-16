import type { QuickFiltersValue } from '@/components/discover/QuickFilters';
import { diffInDays } from '@/lib/timeIntent';
import type { Coach, DiscoverWhenIntent } from '@/types/discover';
import type { NearbyPlayer, SessionTimeframe } from '@/types/home';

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

/** Même principe que matchesWhenIntent, appliqué aux sessions (qui ont une timeframe explicite). */
export function whenIntentToSessionTimeframe(
  intent: DiscoverWhenIntent,
  customDate: Date | null,
  now: Date = new Date(),
): SessionTimeframe {
  if (intent === 'today') return 'today';
  if (intent === 'tomorrow') return 'tomorrow';

  if (intent === 'custom' && customDate) {
    const diff = diffInDays(now, customDate);
    if (diff <= 0) return 'today';
    if (diff === 1) return 'tomorrow';
  }

  return 'today';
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
