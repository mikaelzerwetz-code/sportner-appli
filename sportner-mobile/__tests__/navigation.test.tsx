import { describe, expect, it } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import TabsLayout from '@/app/(tabs)/_layout';

/** Écrans factices : on teste la barre de navigation, pas le contenu des écrans. */
function stub(name: string) {
  return function StubScreen() {
    return <Text>{`écran ${name}`}</Text>;
  };
}

async function renderTabs() {
  return renderRouter(
    {
      '(tabs)/_layout': TabsLayout,
      '(tabs)/index': stub('accueil'),
      '(tabs)/decouvrir': stub('découvrir'),
      '(tabs)/carte': stub('carte'),
      '(tabs)/coachs': stub('coachs'),
      '(tabs)/profil': stub('profil'),
      '(tabs)/clubs': stub('clubs'),
      '(tabs)/messages': stub('messages'),
    },
    { initialUrl: '/' },
  );
}

describe('Barre de navigation principale', () => {
  it('affiche exactement Accueil, Découvrir, Carte, Coachs, Profil dans cet ordre', async () => {
    await renderTabs();
    const labels = screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel);
    expect(labels).toEqual(['Accueil', 'Découvrir', 'Carte', 'Coachs', 'Profil']);
  });

  it('Clubs et Messages ne sont plus dans la barre', async () => {
    await renderTabs();
    expect(screen.queryByRole('tab', { name: 'Clubs' })).toBeNull();
    expect(screen.queryByRole('tab', { name: 'Messages' })).toBeNull();
  });

  it('chaque onglet ouvre son écran', async () => {
    await renderTabs();
    expect(screen.getByText('écran accueil')).toBeTruthy();

    await fireEvent.press(screen.getByRole('tab', { name: 'Carte' }));
    expect(screen.getByText('écran carte')).toBeTruthy();

    await fireEvent.press(screen.getByRole('tab', { name: 'Coachs' }));
    expect(screen.getByText('écran coachs')).toBeTruthy();

    await fireEvent.press(screen.getByRole('tab', { name: 'Découvrir' }));
    expect(screen.getByText('écran découvrir')).toBeTruthy();

    await fireEvent.press(screen.getByRole('tab', { name: 'Profil' }));
    expect(screen.getByText('écran profil')).toBeTruthy();
  });

  it("l'onglet actif est signalé comme sélectionné", async () => {
    await renderTabs();
    await fireEvent.press(screen.getByRole('tab', { name: 'Coachs' }));
    expect(screen.getByRole('tab', { name: 'Coachs' }).props.accessibilityState).toEqual({
      selected: true,
    });
    expect(screen.getByRole('tab', { name: 'Accueil' }).props.accessibilityState).toEqual({
      selected: false,
    });
  });
});
