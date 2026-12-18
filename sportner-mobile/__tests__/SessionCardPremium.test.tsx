import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { AvatarStack } from '@/components/sessions/AvatarStack';
import { FillGauge } from '@/components/sessions/FillGauge';
import { PriceTag } from '@/components/sessions/PriceTag';
import { SessionCardPremium } from '@/components/sessions/SessionCardPremium';
import { getSessionBookingInfo } from '@/lib/sessions';
import { buildDemoSessions } from '@/lib/sessionsMockData';
import { getSessionPhoto, SPORT_PHOTOS } from '@/lib/sportPhotos';
import type { Session } from '@/types/session';

const NOW = new Date(2026, 5, 15, 12, 0, 0); // lundi
const SESSIONS = buildDemoSessions(NOW);

function byId(id: string): Session {
  const session = SESSIONS.find((s) => s.id === id);
  if (!session) throw new Error(`Session ${id} introuvable`);
  return session;
}

function renderCard(session: Session) {
  return render(<SessionCardPremium session={session} now={NOW} />);
}

describe('SessionCardPremium', () => {
  it('affiche les informations calculées depuis le modèle', async () => {
    await renderCard(byId('five-marseille-8e'));
    expect(screen.getByText('Five du soir')).toBeTruthy();
    expect(screen.getByText('Aujourd’hui · 20:00 – 21:00')).toBeTruthy();
    expect(screen.getByText('Le Five Marseille · 3,4 km')).toBeTruthy();
    expect(screen.getByText('Niveau 5–7')).toBeTruthy();
    expect(screen.getByText('8 €')).toBeTruthy();
    expect(screen.getByText('/ joueur')).toBeTruthy();
    expect(screen.getByText('8/10 participants')).toBeTruthy();
    expect(screen.getByText('2 places restantes')).toBeTruthy();
    expect(screen.getByText('Voir la session')).toBeTruthy();
    expect(screen.getByText('Rejoindre')).toBeTruthy();
    // Ni « Dernière place » ni « Complet » quand il reste plusieurs places.
    expect(screen.queryByText('Dernière place')).toBeNull();
    expect(screen.queryByText('Complet')).toBeNull();
  });

  it('fournisseur non connecté : le terrain n’est jamais présenté comme réservé', async () => {
    await renderCard(byId('five-marseille-8e'));
    expect(screen.getByText('Terrain non réservé')).toBeTruthy();
    expect(screen.queryByText(/Terrain réservé/)).toBeNull();
  });

  it('une seule place : badge « Dernière place »', async () => {
    await renderCard(byId('padel-bocage'));
    expect(screen.getByText('Dernière place')).toBeTruthy();
    expect(screen.getByText('1 place restante')).toBeTruthy();
    expect(screen.getByText('Terrain réservé')).toBeTruthy();
  });

  it('session complète : badge « Complet » et bouton « Liste d’attente »', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await renderCard(byId('tennis-prado'));
    expect(screen.getAllByText('Complet')).toHaveLength(2); // badge + compteur de places
    expect(screen.queryByText('Rejoindre')).toBeNull();
    await fireEvent.press(screen.getByText('Liste d’attente'));
    expect(alertSpy).toHaveBeenCalledWith(
      'Bientôt disponible',
      'L’inscription en liste d’attente arrive prochainement.',
    );
    alertSpy.mockRestore();
  });

  it('session gratuite, récurrente, en lieu libre, tous niveaux', async () => {
    await renderCard(byId('running-borely'));
    expect(screen.getByText('Gratuit')).toBeTruthy();
    expect(screen.queryByText('/ joueur')).toBeNull();
    expect(screen.getByText('Chaque semaine')).toBeTruthy();
    expect(screen.getByText('Lieu libre')).toBeTruthy();
    expect(screen.getByText('Tous niveaux')).toBeTruthy();
  });

  it('avec la photo du sport : pas de visuel de secours', async () => {
    await renderCard(byId('padel-bocage'));
    expect(screen.queryByTestId('session-cover-fallback')).toBeNull();
    // La photo remplit le bandeau (sans largeur/hauteur explicites, une image
    // locale garderait sa taille d'origine en pixels).
    expect(screen.getByTestId('session-cover-photo')).toHaveStyle({
      width: '100%',
      height: '100%',
    });
  });

  it('sans photo (Boxe) : visuel de secours', async () => {
    await renderCard(byId('boxe-club'));
    expect(screen.getByTestId('session-cover-fallback')).toBeTruthy();
    expect(screen.getByText('Toutes les 2 semaines')).toBeTruthy();
  });

  it('actions non développées : message temporaire, aucune inscription simulée', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await renderCard(byId('five-marseille-8e'));

    await fireEvent.press(screen.getByText('Rejoindre'));
    await fireEvent.press(screen.getByText('Voir la session'));
    await fireEvent.press(screen.getByLabelText('Ajouter aux favoris'));

    expect(alertSpy.mock.calls.map((call) => call[1])).toEqual([
      'La demande pour rejoindre une session arrive avec le backend.',
      'La fiche détaillée des sessions arrive prochainement.',
      'Les sessions favorites arrivent prochainement.',
    ]);
    // La carte n'a pas changé : toujours 8 inscrits.
    expect(screen.getByText('8/10 participants')).toBeTruthy();
    alertSpy.mockRestore();
  });
});

describe('Composants réutilisables', () => {
  it('AvatarStack : avatars limités puis « +N », initiale sans photo', async () => {
    await render(<AvatarStack members={byId('five-marseille-8e').participants} max={4} />);
    expect(screen.getByText('+4')).toBeTruthy();
    expect(screen.getByText('M')).toBeTruthy(); // Mehdi, sans photo
  });

  it('FillGauge : pourcentage borné entre 0 et 100', async () => {
    await render(<FillGauge ratio={1.4} />);
    expect(screen.getByRole('progressbar').props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 100,
    });
  });

  it('PriceTag', async () => {
    await render(<PriceTag amountCents={750} />);
    expect(screen.getByText('7,50 €')).toBeTruthy();
  });
});

describe('Statut de réservation et photos', () => {
  const five = byId('five-marseille-8e');
  const provider = (status: 'pending' | 'confirmed' | 'cancelled'): Session => ({
    ...five,
    booking: { mode: 'provider', providerId: 'anybuddy', status },
  });

  it('seule une réservation confirmée est présentée comme réservée', () => {
    expect(getSessionBookingInfo(provider('confirmed'))).toEqual({
      state: 'booked',
      label: 'Terrain réservé',
    });
    expect(getSessionBookingInfo(provider('pending')).state).toBe('unconfirmed');
    expect(getSessionBookingInfo(provider('cancelled')).state).toBe('unconfirmed');
    expect(getSessionBookingInfo(five).state).toBe('unconfirmed');
  });

  it('photo de la session, puis du lieu, puis du sport, sinon aucune', () => {
    const sessionPhoto = { uri: 'session' };
    const venuePhoto = { uri: 'venue' };
    const sportPhoto = { uri: 'sport' };
    const sports = { Football: sportPhoto };

    expect(getSessionPhoto(five, {})).toBeNull();
    expect(getSessionPhoto(five, sports)).toBe(sportPhoto);
    const withVenue = { ...five, venue: { ...five.venue, photo: { source: venuePhoto } } };
    expect(getSessionPhoto(withVenue, sports)).toBe(venuePhoto);
    expect(getSessionPhoto({ ...withVenue, coverPhoto: { source: sessionPhoto } }, sports)).toBe(
      sessionPhoto,
    );
  });

  it('six disciplines ont leur photo, la Boxe garde le visuel de secours', () => {
    for (const sport of ['Padel', 'Football', 'Tennis', 'Running', 'Basketball', 'Fitness']) {
      expect(SPORT_PHOTOS[sport]).toBeDefined();
    }
    expect(SPORT_PHOTOS.Boxe).toBeUndefined();
    expect(getSessionPhoto(byId('boxe-club'))).toBeNull();
    expect(getSessionPhoto(byId('tennis-prado'))).toBe(SPORT_PHOTOS.Tennis);
  });
});
