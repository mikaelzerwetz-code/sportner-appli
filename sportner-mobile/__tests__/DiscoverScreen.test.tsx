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

  it('Sessions : en-tête compact et bouton « Créer »', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<DiscoverScreen />);
    await fireEvent.press(screen.getByText('Sessions'));
    expect(screen.getByText('Sessions près de toi')).toBeTruthy();
    expect(screen.getByText('Trouve ta prochaine session.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Créer'));
    expect(alertSpy).toHaveBeenCalledWith(
      'Bientôt disponible',
      '"Créer une session" arrive prochainement dans Sportner.',
    );
    alertSpy.mockRestore();
  });

  it('Sessions : affiche les sessions avec prix, réservation et récurrence', async () => {
    await render(<DiscoverScreen />);
    await fireEvent.press(screen.getByText('Sessions'));
    expect(screen.getByText('Sortie running 5 km')).toBeTruthy();
    expect(screen.getByText('Chaque semaine')).toBeTruthy();
    expect(screen.getAllByText('Lieu libre')).toHaveLength(2);
    expect(screen.getByText('Liste d’attente')).toBeTruthy();
    expect(screen.getByText('Tennis — double mixte')).toBeTruthy();
  });

  it('Sessions : la fenêtre « Filtres » propose les critères des sessions', async () => {
    await render(<DiscoverScreen />);
    await fireEvent.press(screen.getByText('Sessions'));
    await fireEvent.press(screen.getByText('Filtres'));

    // « Gratuit » apparaît aussi sur les deux cartes de sessions gratuites.
    expect(screen.getAllByText('Gratuit')).toHaveLength(3);
    for (const label of [
      'Payant',
      'Budget max',
      'Loisir',
      'Régulier',
      'Compétition',
      'Places disponibles uniquement',
      'Terrain déjà réservé',
      'Sessions récurrentes',
    ]) {
      expect(screen.getByText(label)).toBeTruthy();
    }
    // Les critères des sportifs n'y figurent pas.
    expect(screen.queryByText('Femme')).toBeNull();
    expect(screen.queryByText('Profils vérifiés uniquement')).toBeNull();
  });

  it('Sessions : « Payant » filtre la liste ; chaque onglet a son propre compteur', async () => {
    await render(<DiscoverScreen />);
    await fireEvent.press(screen.getByText('Sessions'));
    await fireEvent.press(screen.getByText('Filtres'));
    await fireEvent.press(screen.getByText('Payant'));
    await fireEvent.press(screen.getByText('Afficher les résultats'));

    expect(screen.getByText('Filtres (1)')).toBeTruthy();
    expect(screen.getByText('Tennis — double mixte')).toBeTruthy();
    expect(screen.queryByText('Sortie running 5 km')).toBeNull();
    expect(screen.queryByText('Basket 3x3')).toBeNull();

    // Côté Sportifs, le critère des sessions n'est pas compté ni appliqué.
    await fireEvent.press(screen.getByText('Sportifs'));
    expect(screen.getByText('Filtres')).toBeTruthy();
    expect(screen.getByText('Lucas, 24 ans')).toBeTruthy();
  });

  it('Sessions : « Terrain déjà réservé » et « Sessions récurrentes » se cumulent', async () => {
    await render(<DiscoverScreen />);
    await fireEvent.press(screen.getByText('Sessions'));
    await fireEvent.press(screen.getByText('Filtres'));
    await fireEvent(screen.getByLabelText('Terrain déjà réservé'), 'valueChange', true);
    await fireEvent(screen.getByLabelText('Sessions récurrentes'), 'valueChange', true);
    await fireEvent.press(screen.getByText('Afficher les résultats'));

    expect(screen.getByText('Filtres (2)')).toBeTruthy();
    expect(screen.getByText('Boxe — sparring encadré')).toBeTruthy();
    expect(screen.queryByText('Sortie running 5 km')).toBeNull();
  });
});
