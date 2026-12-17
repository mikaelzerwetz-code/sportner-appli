import { describe, expect, it } from '@jest/globals';

import { BOOKING_PROVIDERS, isInAppBookingAvailable } from '@/lib/booking/catalog';
import { distanceBetweenKm, SIMULATED_USER_POSITION } from '@/lib/location';
import {
  fillRatio,
  formatBookingLabel,
  formatPrice,
  formatRecurrence,
  formatSessionDay,
  formatSessionLevel,
  formatSessionTime,
  formatSpotsLeft,
  isCourtBooked,
  isFree,
  isFull,
  isRecurring,
  levelMatches,
  sessionDayOffset,
  spotsLeft,
} from '@/lib/sessions';
import { buildDemoSessions } from '@/lib/sessionsMockData';
import type { Session } from '@/types/session';

const NOW = new Date(2026, 5, 15, 12, 0, 0); // lundi
const SESSIONS = buildDemoSessions(NOW);

function byId(id: string): Session {
  const session = SESSIONS.find((s) => s.id === id);
  if (!session) throw new Error(`Session ${id} introuvable`);
  return session;
}

describe('Valeurs calculées', () => {
  it('places restantes et taux de remplissage', () => {
    const five = byId('five-marseille-8e');
    expect(spotsLeft(five)).toBe(2);
    expect(fillRatio(five)).toBeCloseTo(0.8);
    expect(isFull(five)).toBe(false);

    const tennis = byId('tennis-prado');
    expect(spotsLeft(tennis)).toBe(0);
    expect(fillRatio(tennis)).toBe(1);
    expect(isFull(tennis)).toBe(true);
  });

  it('jamais de places négatives ni de remplissage > 100 %', () => {
    const tennis = byId('tennis-prado');
    const overbooked: Session = { ...tennis, capacity: 3 };
    expect(spotsLeft(overbooked)).toBe(0);
    expect(fillRatio(overbooked)).toBe(1);
  });

  it('niveau : recoupement des plages', () => {
    expect(levelMatches({ min: 5, max: 7 }, { min: 7, max: 9 })).toBe(true);
    expect(levelMatches({ min: 5, max: 7 }, { min: 8, max: 9 })).toBe(false);
    expect(levelMatches('all', { min: 1, max: 1 })).toBe(true);
  });
});

describe('Formats', () => {
  it('jour et heure', () => {
    expect(formatSessionDay(byId('padel-bocage'), NOW)).toBe('Aujourd’hui');
    expect(formatSessionDay(byId('running-borely'), NOW)).toBe('Demain');
    expect(formatSessionDay(byId('basket-prado'), NOW)).toBe('Samedi');
    expect(formatSessionTime(byId('five-marseille-8e'))).toBe('20:00');
  });

  it('prix, niveau, places, réservation, récurrence', () => {
    expect(formatPrice(0)).toBe('Gratuit');
    expect(formatPrice(800)).toBe('8 €');
    expect(formatPrice(750)).toBe('7,50 €');
    expect(formatSessionLevel('all')).toBe('Tous niveaux');
    expect(formatSessionLevel({ min: 5, max: 7 })).toBe('5–7');
    expect(formatSpotsLeft(byId('padel-bocage'))).toBe('1 place');
    expect(formatSpotsLeft(byId('tennis-prado'))).toBe('Complet');
    expect(formatBookingLabel(byId('running-borely'))).toBe('Lieu libre');
    expect(formatBookingLabel(byId('tennis-prado'))).toBe('Terrain réservé');
    expect(formatBookingLabel(byId('five-marseille-8e'))).toBe('Via Partenaire démo');
    expect(formatRecurrence(byId('running-borely'))).toBe('Chaque semaine');
    expect(formatRecurrence(byId('padel-bocage'))).toBeNull();
  });
});

describe('Données de démonstration', () => {
  it('conserve les sept disciplines', () => {
    expect(SESSIONS.map((s) => s.sport).sort()).toEqual([
      'Basketball',
      'Boxe',
      'Fitness',
      'Football',
      'Padel',
      'Running',
      'Tennis',
    ]);
    expect(new Set(SESSIONS.map((s) => s.id)).size).toBe(SESSIONS.length);
  });

  it('couvre tous les cas à tester', () => {
    expect(SESSIONS.some(isFree)).toBe(true);
    expect(SESSIONS.some((s) => !isFree(s))).toBe(true);
    expect(SESSIONS.some(isFull)).toBe(true);
    expect(SESSIONS.some((s) => spotsLeft(s) === 1)).toBe(true);
    expect(SESSIONS.some((s) => s.level === 'all')).toBe(true);
    expect(SESSIONS.some(isRecurring)).toBe(true);
    expect(SESSIONS.some((s) => s.booking.mode === 'free_venue')).toBe(true);
    expect(SESSIONS.some((s) => s.booking.mode === 'already_booked')).toBe(true);
    expect(SESSIONS.some((s) => s.booking.mode === 'provider')).toBe(true);
    expect(SESSIONS.some((s) => s.waitlist.length > 0)).toBe(true);
  });

  it('données cohérentes : organisateur inscrit, capacité respectée', () => {
    for (const session of SESSIONS) {
      expect(session.participants[0].id).toBe(session.organizer.id);
      expect(session.participants.length).toBeLessThanOrEqual(session.capacity);
      expect(session.status).toBe('scheduled');
    }
  });

  it('dates générées à partir du jour courant', () => {
    expect(sessionDayOffset(byId('five-marseille-8e'), NOW)).toBe(0);
    expect(sessionDayOffset(byId('tennis-prado'), NOW)).toBe(1);
    expect(new Date(byId('basket-prado').startsAt).getDay()).toBe(6);
    expect(new Date(byId('boxe-club').startsAt).getDay()).toBe(0);
    for (const session of SESSIONS) {
      expect(new Date(session.startsAt).getTime()).toBeGreaterThan(NOW.getTime());
    }
  });

  it('le soir, les sessions du jour sont décalées plus tard pour rester à venir', () => {
    const lateEvening = new Date(2026, 5, 15, 21, 10);
    const today = buildDemoSessions(lateEvening).filter(
      (s) => sessionDayOffset(s, lateEvening) === 0,
    );
    expect(today).toHaveLength(3);
    for (const session of today) {
      expect(new Date(session.startsAt).getTime()).toBeGreaterThan(lateEvening.getTime());
    }
  });

  it('une seule réservation fournisseur, non réservée, et aucun terrain confirmé à tort', () => {
    const five = byId('five-marseille-8e');
    expect(five.booking).toEqual({
      mode: 'provider',
      providerId: 'demo-partner',
      status: 'not_booked',
    });
    expect(isCourtBooked(five)).toBe(false);
  });
});

describe('Réservation et localisation', () => {
  it('aucun fournisseur n’est encore branché (pas de réservation simulée)', () => {
    expect(BOOKING_PROVIDERS.anybuddy.integrationStatus).toBe('awaiting_api');
    expect(isInAppBookingAvailable('anybuddy')).toBe(false);
    expect(isInAppBookingAvailable('demo-partner')).toBe(false);
  });

  it('distance haversine', () => {
    expect(distanceBetweenKm(SIMULATED_USER_POSITION, SIMULATED_USER_POSITION)).toBe(0);
    // Vieux-Port -> Parc Borély : environ 3,9 km à vol d'oiseau.
    expect(
      distanceBetweenKm(SIMULATED_USER_POSITION, { latitude: 43.26, longitude: 5.379 }),
    ).toBeCloseTo(3.92, 1);
  });
});
