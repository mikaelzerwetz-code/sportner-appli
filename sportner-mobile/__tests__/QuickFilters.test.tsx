import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import {
  EMPTY_QUICK_FILTERS,
  QuickFilters,
  type QuickFiltersValue,
} from '@/components/discover/QuickFilters';

function renderWith(partial: Partial<QuickFiltersValue>) {
  return render(
    <QuickFilters value={{ ...EMPTY_QUICK_FILTERS, ...partial }} onChange={jest.fn()} />,
  );
}

describe('Compteur « + Filtres »', () => {
  it('sans filtre avancé : « + Filtres »', async () => {
    await renderWith({});
    expect(screen.getByText('+ Filtres')).toBeTruthy();
  });

  it('compte âge, genre, pratique et profils vérifiés', async () => {
    await renderWith({
      ageRange: { min: 25, max: 45 },
      gender: 'female',
      practiceIntent: 'leisure',
      verifiedOnly: true,
    });
    expect(screen.getByText('+ Filtres (4)')).toBeTruthy();
  });

  it('ignore Sport, Quand, Distance et Niveau', async () => {
    await renderWith({
      sport: 'Padel',
      timeIntent: 'today',
      distance: 5,
      levelRange: { min: 3, max: 7 },
      gender: 'male',
    });
    expect(screen.getByText('+ Filtres (1)')).toBeTruthy();
  });
});
