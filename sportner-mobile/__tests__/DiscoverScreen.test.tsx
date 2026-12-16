import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import DiscoverScreen from '@/app/(tabs)/decouvrir';

describe('Écran Découvrir', () => {
  it('affiche les sportifs par défaut', async () => {
    await render(<DiscoverScreen />);
    expect(screen.getByText('Lucas, 24 ans')).toBeTruthy();
    expect(screen.getByText('Sarah, 22 ans')).toBeTruthy();
  });

  it('la recherche filtre la liste', async () => {
    await render(<DiscoverScreen />);
    await fireEvent.changeText(
      screen.getByPlaceholderText('Sportif, sport, session, lieu…'),
      'padel',
    );
    expect(screen.getByText('Lucas, 24 ans')).toBeTruthy();
    expect(screen.getByText('Thomas, 31 ans')).toBeTruthy();
    expect(screen.queryByText('Sarah, 22 ans')).toBeNull();
  });

  it('Filtres : un genre appliqué filtre la liste et met à jour le compteur', async () => {
    await render(<DiscoverScreen />);
    await fireEvent.press(screen.getByText('Filtres'));
    await fireEvent.press(screen.getByText('Femme'));
    await fireEvent.press(screen.getByText('Afficher les résultats'));

    expect(screen.getByText('Filtres (1)')).toBeTruthy();
    expect(screen.getByText('Sarah, 22 ans')).toBeTruthy();
    expect(screen.queryByText('Lucas, 24 ans')).toBeNull();
  });

  it('aucun résultat : « Réinitialiser les filtres » remet les filtres à zéro', async () => {
    await render(<DiscoverScreen />);

    // Femme + recherche "padel" : aucun profil ne correspond.
    await fireEvent.press(screen.getByText('Filtres'));
    await fireEvent.press(screen.getByText('Femme'));
    await fireEvent.press(screen.getByText('Afficher les résultats'));
    await fireEvent.changeText(
      screen.getByPlaceholderText('Sportif, sport, session, lieu…'),
      'padel',
    );
    expect(screen.getByText('Aucun sportif trouvé')).toBeTruthy();

    await fireEvent.press(screen.getByText('Réinitialiser les filtres'));

    // Les filtres sont effacés ; la recherche "padel" reste active.
    expect(screen.getByText('Filtres')).toBeTruthy();
    expect(screen.getByText('Lucas, 24 ans')).toBeTruthy();
    expect(screen.getByText('Thomas, 31 ans')).toBeTruthy();
  });

  it('ne propose plus que les onglets Sportifs et Sessions', async () => {
    await render(<DiscoverScreen />);
    expect(screen.getByText('Sportifs')).toBeTruthy();
    expect(screen.getByText('Sessions')).toBeTruthy();
    expect(screen.queryByText('Carte')).toBeNull();
    expect(screen.queryByText('Coachs')).toBeNull();
  });

  it('les cinq filtres restent disponibles', async () => {
    await render(<DiscoverScreen />);
    for (const label of ['Sport', 'Quand ?', 'Distance', 'Niveau', 'Filtres']) {
      expect(screen.getByText(label)).toBeTruthy();
    }
  });

  it('Sessions : « Créer une session » reste accessible', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<DiscoverScreen />);
    await fireEvent.press(screen.getByText('Sessions'));
    await fireEvent.press(screen.getByText('Créer une session'));
    expect(alertSpy).toHaveBeenCalledWith(
      'Bientôt disponible',
      '"Créer une session" arrive prochainement dans Sportner.',
    );
    alertSpy.mockRestore();
  });
});
