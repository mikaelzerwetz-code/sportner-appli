import { describe, expect, it } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import DiscoverScreen from '@/app/(tabs)/decouvrir';

describe('Écran Découvrir', () => {
  it('affiche les sportifs par défaut', async () => {
    await render(<DiscoverScreen />);
    expect(screen.getByText('Lucas, 24 ans')).toBeTruthy();
    expect(screen.getByText('Sarah, 22 ans')).toBeTruthy();
  });

  it('la recherche filtre la liste', async () => {
    await render(<DiscoverScreen />);
    await fireEvent.changeText(screen.getByPlaceholderText('Sport, joueur, club, lieu…'), 'padel');
    expect(screen.getByText('Lucas, 24 ans')).toBeTruthy();
    expect(screen.getByText('Thomas, 31 ans')).toBeTruthy();
    expect(screen.queryByText('Sarah, 22 ans')).toBeNull();
  });

  it('+ Filtres : un genre appliqué filtre la liste et met à jour le compteur', async () => {
    await render(<DiscoverScreen />);
    await fireEvent.press(screen.getByText('+ Filtres'));
    await fireEvent.press(screen.getByText('Femme'));
    await fireEvent.press(screen.getByText('Afficher les résultats'));

    expect(screen.getByText('+ Filtres (1)')).toBeTruthy();
    expect(screen.getByText('Sarah, 22 ans')).toBeTruthy();
    expect(screen.queryByText('Lucas, 24 ans')).toBeNull();
  });

  it('aucun résultat : « Réinitialiser les filtres » remet les filtres à zéro', async () => {
    await render(<DiscoverScreen />);

    // Femme + recherche "padel" : aucun profil ne correspond.
    await fireEvent.press(screen.getByText('+ Filtres'));
    await fireEvent.press(screen.getByText('Femme'));
    await fireEvent.press(screen.getByText('Afficher les résultats'));
    await fireEvent.changeText(screen.getByPlaceholderText('Sport, joueur, club, lieu…'), 'padel');
    expect(screen.getByText('Aucun sportif trouvé')).toBeTruthy();

    await fireEvent.press(screen.getByText('Réinitialiser les filtres'));

    // Les filtres sont effacés ; la recherche "padel" reste active.
    expect(screen.getByText('+ Filtres')).toBeTruthy();
    expect(screen.getByText('Lucas, 24 ans')).toBeTruthy();
    expect(screen.getByText('Thomas, 31 ans')).toBeTruthy();
  });
});
