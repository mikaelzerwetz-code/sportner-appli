import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import {
  EMPTY_QUICK_FILTERS,
  EMPTY_SESSION_FILTERS,
  QuickFilters,
  type QuickFiltersValue,
} from '@/components/discover/QuickFilters';

function renderWith(
  partial: Partial<QuickFiltersValue>,
  moreFiltersFor: 'players' | 'sessions' = 'players',
) {
  return render(
    <QuickFilters
      value={{ ...EMPTY_QUICK_FILTERS, ...partial }}
      onChange={jest.fn()}
      moreFiltersFor={moreFiltersFor}
    />,
  );
}

describe('Compteur « Filtres »', () => {
  it('sans filtre avancé : « Filtres »', async () => {
    await renderWith({});
    expect(screen.getByText('Filtres')).toBeTruthy();
  });

  it('compte âge, genre, pratique et profils vérifiés', async () => {
    await renderWith({
      ageRange: { min: 25, max: 45 },
      gender: 'female',
      practiceIntent: 'leisure',
      verifiedOnly: true,
    });
    expect(screen.getByText('Filtres (4)')).toBeTruthy();
  });

  it('ignore Sport, Quand, Distance et Niveau', async () => {
    await renderWith({
      sport: 'Padel',
      timeIntent: 'today',
      distance: 5,
      levelRange: { min: 3, max: 7 },
      gender: 'male',
    });
    expect(screen.getByText('Filtres (1)')).toBeTruthy();
  });
});

describe('Compteur « Filtres » de l’onglet Sessions', () => {
  it('compte prix, places, pratique, terrain réservé et récurrence', async () => {
    await renderWith(
      {
        session: {
          price: { kind: 'free' },
          spotsAvailableOnly: true,
          practiceIntent: 'regular',
          courtBookedOnly: true,
          recurringOnly: true,
        },
      },
      'sessions',
    );
    expect(screen.getByText('Filtres (5)')).toBeTruthy();
  });

  it('ignore les critères des sportifs', async () => {
    await renderWith(
      { gender: 'female', verifiedOnly: true, session: EMPTY_SESSION_FILTERS },
      'sessions',
    );
    expect(screen.getByText('Filtres')).toBeTruthy();
  });

  it('côté Sportifs, ignore les critères des sessions', async () => {
    await renderWith({ session: { ...EMPTY_SESSION_FILTERS, recurringOnly: true } });
    expect(screen.getByText('Filtres')).toBeTruthy();
  });
});
