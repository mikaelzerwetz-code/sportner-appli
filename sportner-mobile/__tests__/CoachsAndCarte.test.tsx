import { describe, expect, it } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import CarteScreen from '@/app/(tabs)/carte';
import CoachsScreen from '@/app/(tabs)/coachs';

describe('Onglet Coachs', () => {
  it('affiche les coachs existants', async () => {
    await render(<CoachsScreen />);
    expect(screen.getByText('Coachs')).toBeTruthy();
    for (const name of ['Alex', 'Nadia', 'Karim']) {
      expect(screen.getByText(name)).toBeTruthy();
    }
  });

  it('la recherche filtre par nom, sport ou spécialité', async () => {
    await render(<CoachsScreen />);
    await fireEvent.changeText(screen.getByPlaceholderText('Coach, sport, spécialité…'), 'boxe');
    expect(screen.getByText('Karim')).toBeTruthy();
    expect(screen.queryByText('Alex')).toBeNull();
  });

  it('propose le filtre Sport mais pas les filtres propres aux sportifs', async () => {
    await render(<CoachsScreen />);
    expect(screen.getByText('Sport')).toBeTruthy();
    expect(screen.queryByText('Filtres')).toBeNull();
    expect(screen.queryByText('Distance')).toBeNull();
  });

  it('aucun résultat : message dédié', async () => {
    await render(<CoachsScreen />);
    await fireEvent.changeText(screen.getByPlaceholderText('Coach, sport, spécialité…'), 'zzz');
    expect(screen.getByText('Aucun coach trouvé')).toBeTruthy();
  });
});

describe('Onglet Carte', () => {
  it("affiche l'aperçu de carte et ses catégories", async () => {
    await render(<CarteScreen />);
    expect(screen.getByText('Carte interactive à venir')).toBeTruthy();
    expect(screen.getByText('Clubs')).toBeTruthy();
    expect(screen.getByText('Infrastructures')).toBeTruthy();
  });
});
