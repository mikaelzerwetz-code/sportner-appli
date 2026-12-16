import { describe, expect, it } from '@jest/globals';
import { EMPTY_QUICK_FILTERS, type QuickFiltersValue } from '@/components/discover/QuickFilters';
import {
  filterCoaches,
  filterPlayers,
  matchesWhenIntent,
  whenIntentToSessionTimeframe,
} from '@/lib/discoverFilters';
import { DISCOVER_COACHES, DISCOVER_PLAYERS } from '@/lib/discoverMockData';
import type { NearbyPlayer } from '@/types/home';

// Date fixe pour que les tests "Quand ?" ne dépendent pas du jour où ils tournent.
const NOW = new Date(2026, 5, 15, 12, 0, 0);

function run(
  partial: Partial<QuickFiltersValue>,
  query = '',
  players: NearbyPlayer[] = DISCOVER_PLAYERS,
): string[] {
  const filters = { ...EMPTY_QUICK_FILTERS, ...partial };
  const customDate = filters.customDate ? new Date(filters.customDate) : null;
  return filterPlayers(players, filters, query, customDate, NOW).map((p) => p.id);
}

describe('filterPlayers', () => {
  it('sans filtre, affiche tous les sportifs', () => {
    expect(run({})).toHaveLength(DISCOVER_PLAYERS.length);
  });

  it('Sport : ne garde que le sport choisi', () => {
    expect(run({ sport: 'Padel' })).toEqual(['lucas', 'thomas']);
  });

  it('Distance : exclut les profils au-delà du rayon', () => {
    expect(run({ distance: 3 })).toEqual(['lucas', 'sarah', 'yanis', 'ines']);
  });

  it('Niveau : garde la plage min–max incluse', () => {
    expect(run({ levelRange: { min: 7, max: 9 } })).toEqual(['lucas', 'clara', 'thomas']);
  });

  describe('Âge', () => {
    const senior: NearbyPlayer = { ...DISCOVER_PLAYERS[0], id: 'senior', age: 72 };
    const players = [...DISCOVER_PLAYERS, senior];

    it('max 70 = "70 ans et +" : un profil de 72 ans apparaît', () => {
      expect(run({ ageRange: { min: 18, max: 70 } }, '', players)).toContain('senior');
    });

    it('max 45 : un profil de 72 ans est exclu', () => {
      expect(run({ ageRange: { min: 18, max: 45 } }, '', players)).not.toContain('senior');
    });

    it('min 25 : exclut les moins de 25 ans', () => {
      expect(run({ ageRange: { min: 25, max: 70 } })).toEqual(['mehdi', 'clara', 'ines', 'thomas']);
    });
  });

  it('Genre', () => {
    expect(run({ gender: 'female' })).toEqual(['sarah', 'clara', 'ines']);
  });

  it('Pratique recherchée', () => {
    expect(run({ practiceIntent: 'competition' })).toEqual(['mehdi', 'ines']);
  });

  it('Profils vérifiés uniquement', () => {
    expect(run({ verifiedOnly: true })).toEqual(['lucas', 'sarah', 'clara', 'thomas']);
  });

  it('Recherche libre sur le nom ou le sport', () => {
    expect(run({}, 'padel')).toEqual(['lucas', 'thomas']);
    expect(run({}, 'sar')).toEqual(['sarah']);
  });

  it('les filtres se cumulent', () => {
    expect(
      run({
        sport: 'Padel',
        distance: 10,
        levelRange: { min: 5, max: 8 },
        ageRange: { min: 20, max: 30 },
        gender: 'male',
        practiceIntent: 'regular',
        verifiedOnly: true,
      }),
    ).toEqual(['lucas']);
  });

  it('une combinaison impossible renvoie une liste vide', () => {
    expect(run({ sport: 'Padel', gender: 'female' })).toEqual([]);
  });

  describe('Quand ? (simulé à partir du texte de disponibilité)', () => {
    it("Aujourd'hui : « ce soir » ou « maintenant »", () => {
      expect(run({ timeIntent: 'today' })).toEqual(['lucas', 'clara', 'yanis']);
    });

    it('Demain : « demain »', () => {
      expect(run({ timeIntent: 'tomorrow' })).toEqual(['sarah', 'ines']);
    });

    it("date choisie = aujourd'hui : même règle qu'Aujourd'hui", () => {
      expect(run({ timeIntent: 'custom', customDate: NOW.toISOString() })).toEqual([
        'lucas',
        'clara',
        'yanis',
      ]);
    });

    it('date choisie = demain : même règle que Demain', () => {
      const tomorrow = new Date(2026, 5, 16, 9, 0, 0);
      expect(run({ timeIntent: 'custom', customDate: tomorrow.toISOString() })).toEqual([
        'sarah',
        'ines',
      ]);
    });

    it('date plus lointaine : pas de filtrage (comportement simulé assumé)', () => {
      const later = new Date(2026, 5, 20, 9, 0, 0);
      expect(run({ timeIntent: 'custom', customDate: later.toISOString() })).toHaveLength(
        DISCOVER_PLAYERS.length,
      );
    });
  });
});

describe('matchesWhenIntent', () => {
  it('« custom » sans date ne filtre pas', () => {
    expect(matchesWhenIntent('Disponible vendredi soir', 'custom', null, NOW)).toBe(true);
  });
});

describe('whenIntentToSessionTimeframe', () => {
  it('fait correspondre les intentions aux créneaux de sessions', () => {
    expect(whenIntentToSessionTimeframe('today', null, NOW)).toBe('today');
    expect(whenIntentToSessionTimeframe('tomorrow', null, NOW)).toBe('tomorrow');
    expect(whenIntentToSessionTimeframe('custom', new Date(2026, 5, 16), NOW)).toBe('tomorrow');
  });
});

describe('filterCoaches', () => {
  it('sans filtre : tous les coachs', () => {
    expect(filterCoaches(DISCOVER_COACHES, null, '')).toHaveLength(DISCOVER_COACHES.length);
  });

  it('sport et recherche se cumulent', () => {
    expect(filterCoaches(DISCOVER_COACHES, 'Padel', '').map((c) => c.id)).toEqual(['coach-alex']);
    expect(filterCoaches(DISCOVER_COACHES, 'Padel', 'marathon')).toEqual([]);
    expect(filterCoaches(DISCOVER_COACHES, null, 'marathon').map((c) => c.id)).toEqual([
      'coach-nadia',
    ]);
  });
});
