import { describe, expect, it } from '@jest/globals';

import {
  EMPTY_QUICK_FILTERS,
  EMPTY_SESSION_FILTERS,
  type QuickFiltersValue,
} from '@/components/discover/QuickFilters';
import { countSessionAdvancedFilters, filterSessions } from '@/lib/discoverFilters';
import { buildDemoSessions } from '@/lib/sessionsMockData';
import type { SessionAdvancedFilters } from '@/types/discover';
import type { Session } from '@/types/session';

// Lundi 15 juin 2026, midi : samedi = 20 juin, dimanche = 21 juin.
const NOW = new Date(2026, 5, 15, 12, 0, 0);
const SESSIONS = buildDemoSessions(NOW);

function run(
  partial: Partial<Omit<QuickFiltersValue, 'session'>> & {
    session?: Partial<SessionAdvancedFilters>;
  } = {},
  query = '',
  sessions: Session[] = SESSIONS,
  now: Date = NOW,
): string[] {
  const filters: QuickFiltersValue = {
    ...EMPTY_QUICK_FILTERS,
    ...partial,
    session: { ...EMPTY_SESSION_FILTERS, ...partial.session },
  };
  const customDate = filters.customDate ? new Date(filters.customDate) : null;
  return filterSessions(sessions, filters, query, customDate, now).map((s) => s.id);
}

describe('filterSessions', () => {
  it('sans filtre : toutes les sessions, triées par date', () => {
    expect(run()).toEqual([
      'fitness-cross-training',
      'padel-bocage',
      'five-marseille-8e',
      'tennis-prado',
      'running-borely',
      'basket-prado',
      'boxe-club',
    ]);
  });

  it('Sport', () => {
    expect(run({ sport: 'Padel' })).toEqual(['padel-bocage']);
  });

  it('Quand ? aujourd’hui et demain', () => {
    expect(run({ timeIntent: 'today' })).toEqual([
      'fitness-cross-training',
      'padel-bocage',
      'five-marseille-8e',
    ]);
    expect(run({ timeIntent: 'tomorrow' })).toEqual(['tennis-prado', 'running-borely']);
  });

  it('Quand ? date personnalisée lointaine : ce jour-là, sans repli sur aujourd’hui', () => {
    const saturday = new Date(2026, 5, 20).toISOString();
    expect(run({ timeIntent: 'custom', customDate: saturday })).toEqual(['basket-prado']);
  });

  it('Quand ? date personnalisée sans session : liste vide', () => {
    const thursday = new Date(2026, 5, 18).toISOString();
    expect(run({ timeIntent: 'custom', customDate: thursday })).toEqual([]);
  });

  it('Distance : depuis la position simulée (Vieux-Port)', () => {
    expect(run({ distance: 2 })).toEqual(['fitness-cross-training', 'padel-bocage', 'boxe-club']);
  });

  it('Distance : une session sans coordonnées est exclue quand un rayon est choisi', () => {
    const noCoords: Session = {
      ...SESSIONS[0],
      id: 'sans-coords',
      venue: { id: 'v', name: 'Lieu', city: 'Marseille' },
    };
    expect(run({}, '', [noCoords])).toEqual(['sans-coords']);
    expect(run({ distance: 50 }, '', [noCoords])).toEqual([]);
  });

  it('Niveau : plages qui se recoupent, et « tous niveaux » toujours inclus', () => {
    expect(run({ levelRange: { min: 8, max: 10 } })).toEqual([
      'fitness-cross-training',
      'padel-bocage',
      'tennis-prado',
      'running-borely',
    ]);
    expect(run({ levelRange: { min: 1, max: 2 } })).toEqual([
      'fitness-cross-training',
      'running-borely',
    ]);
  });

  it('Prix : gratuit, payant, budget maximum', () => {
    expect(run({ session: { price: { kind: 'free' } } })).toEqual([
      'running-borely',
      'basket-prado',
    ]);
    expect(run({ session: { price: { kind: 'paid' } } })).toEqual([
      'fitness-cross-training',
      'padel-bocage',
      'five-marseille-8e',
      'tennis-prado',
      'boxe-club',
    ]);
    expect(run({ session: { price: { kind: 'max', maxCents: 800 } } })).toEqual([
      'fitness-cross-training',
      'five-marseille-8e',
      'tennis-prado',
      'running-borely',
      'basket-prado',
    ]);
  });

  it('Places disponibles : exclut les sessions complètes', () => {
    expect(run({ session: { spotsAvailableOnly: true } })).not.toContain('tennis-prado');
    expect(run({ session: { spotsAvailableOnly: true } })).toHaveLength(6);
  });

  it('Type de pratique', () => {
    expect(run({ session: { practiceIntent: 'competition' } })).toEqual([
      'padel-bocage',
      'boxe-club',
    ]);
  });

  it('Terrain déjà réservé : pas les lieux libres ni les réservations non confirmées', () => {
    expect(run({ session: { courtBookedOnly: true } })).toEqual([
      'fitness-cross-training',
      'padel-bocage',
      'tennis-prado',
      'boxe-club',
    ]);
  });

  it('Sessions récurrentes', () => {
    expect(run({ session: { recurringOnly: true } })).toEqual(['running-borely', 'boxe-club']);
  });

  it('les filtres sont cumulatifs', () => {
    expect(run({ session: { price: { kind: 'free' }, recurringOnly: true } })).toEqual([
      'running-borely',
    ]);
    expect(
      run({ sport: 'Basketball', session: { price: { kind: 'free' }, recurringOnly: true } }),
    ).toEqual([]);
    expect(run({ timeIntent: 'today', levelRange: { min: 8, max: 10 } })).toEqual([
      'fitness-cross-training',
      'padel-bocage',
    ]);
  });

  it('ignore les critères propres aux sportifs', () => {
    expect(
      run({ gender: 'female', ageRange: { min: 40, max: 50 }, verifiedOnly: true }),
    ).toHaveLength(7);
  });

  it('recherche libre : titre, sport, lieu et ville', () => {
    expect(run({}, 'borély')).toEqual(['running-borely']);
    expect(run({}, 'tennis')).toEqual(['tennis-prado']);
    expect(run({}, 'marseille 1er')).toEqual(['boxe-club']);
  });

  it('masque les sessions déjà commencées et les sessions annulées', () => {
    const evening = new Date(2026, 5, 15, 19, 30);
    expect(run({ timeIntent: 'today' }, '', SESSIONS, evening)).toEqual(['five-marseille-8e']);

    const cancelled: Session = { ...SESSIONS[0], status: 'cancelled' };
    expect(run({}, '', [cancelled])).toEqual([]);
  });
});

describe('countSessionAdvancedFilters', () => {
  it('compte chaque critère actif (le prix compte pour un)', () => {
    expect(countSessionAdvancedFilters(EMPTY_SESSION_FILTERS)).toBe(0);
    expect(
      countSessionAdvancedFilters({
        price: { kind: 'max', maxCents: 1500 },
        spotsAvailableOnly: true,
        practiceIntent: 'leisure',
        courtBookedOnly: true,
        recurringOnly: true,
      }),
    ).toBe(5);
  });
});
