import { getBookingProviderInfo } from '@/lib/booking/catalog';
import { distanceBetweenKm } from '@/lib/location';
import { diffInDays, formatShortDayMonth } from '@/lib/timeIntent';
import type { NumericRange } from '@/types/discover';
import type { GeoPoint, RecurrenceFrequency, Session, SessionLevel } from '@/types/session';

/**
 * Valeurs calculées à partir du modèle Session (jamais stockées).
 */

export function participantCount(session: Session): number {
  return session.participants.length;
}

/** Places restantes (jamais négatif). */
export function spotsLeft(session: Session): number {
  return Math.max(0, session.capacity - session.participants.length);
}

/** Taux de remplissage entre 0 et 1. */
export function fillRatio(session: Session): number {
  if (session.capacity <= 0) return 1;
  return Math.min(1, session.participants.length / session.capacity);
}

export function isFull(session: Session): boolean {
  return spotsLeft(session) === 0;
}

export function isFree(session: Session): boolean {
  return session.pricePerPlayer.amountCents === 0;
}

export function isRecurring(session: Session): boolean {
  return session.recurrence !== null;
}

/**
 * Terrain garanti : réservé par l'organisateur, ou réservation confirmée
 * chez un fournisseur.
 */
export function isCourtBooked(session: Session): boolean {
  if (session.booking.mode === 'already_booked') return true;
  return session.booking.mode === 'provider' && session.booking.status === 'confirmed';
}

/** Les deux plages de niveau se recoupent ; « tous niveaux » convient toujours. */
export function levelMatches(level: SessionLevel, range: NumericRange): boolean {
  if (level === 'all') return true;
  return level.min <= range.max && level.max >= range.min;
}

/** Distance depuis `from`, ou `null` si le lieu n'a pas de coordonnées. */
export function sessionDistanceKm(session: Session, from: GeoPoint): number | null {
  if (!session.venue.coords) return null;
  return distanceBetweenKm(from, session.venue.coords);
}

/** Écart en jours calendaires entre `now` et le début de la session (0 = aujourd'hui). */
export function sessionDayOffset(session: Session, now: Date = new Date()): number {
  return diffInDays(now, new Date(session.startsAt));
}

const WEEKDAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const WEEKDAYS_SHORT = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];

/** « Aujourd’hui », « Demain », « Samedi » (dans la semaine), sinon « Lun. 5 janv. ». */
export function formatSessionDay(session: Session, now: Date = new Date()): string {
  const start = new Date(session.startsAt);
  const offset = diffInDays(now, start);
  if (offset === 0) return 'Aujourd’hui';
  if (offset === 1) return 'Demain';
  if (offset > 1 && offset < 7) return WEEKDAYS[start.getDay()];
  return `${WEEKDAYS_SHORT[start.getDay()]} ${formatShortDayMonth(start)}`;
}

/** « 20:00 » (heure locale). */
export function formatSessionTime(session: Session): string {
  return formatClock(new Date(session.startsAt));
}

/** « 5–7 » ou « Tous niveaux ». */
export function formatSessionLevel(level: SessionLevel): string {
  return level === 'all' ? 'Tous niveaux' : `${level.min}–${level.max}`;
}

/** « Gratuit », « 8 € », « 7,50 € ». */
export function formatPrice(amountCents: number): string {
  if (amountCents === 0) return 'Gratuit';
  const euros = amountCents / 100;
  const text = Number.isInteger(euros) ? String(euros) : euros.toFixed(2).replace('.', ',');
  return `${text} €`;
}

/** « 2 places », « 1 place », « Complet ». */
export function formatSpotsLeft(session: Session): string {
  const left = spotsLeft(session);
  if (left === 0) return 'Complet';
  return left === 1 ? '1 place' : `${left} places`;
}

/** « Lieu libre », « Terrain réservé », « Via Partenaire démo ». */
export function formatBookingLabel(session: Session): string {
  switch (session.booking.mode) {
    case 'free_venue':
      return 'Lieu libre';
    case 'already_booked':
      return 'Terrain réservé';
    case 'provider':
      return `Via ${getBookingProviderInfo(session.booking.providerId).displayName}`;
  }
}

const RECURRENCE_LABELS: Record<RecurrenceFrequency, string> = {
  weekly: 'Chaque semaine',
  biweekly: 'Toutes les 2 semaines',
  monthly: 'Chaque mois',
};

export function formatRecurrence(session: Session): string | null {
  return session.recurrence ? RECURRENCE_LABELS[session.recurrence.frequency] : null;
}

export function formatDistanceKm(distanceKm: number): string {
  return (Math.round(distanceKm * 10) / 10).toString().replace('.', ',');
}

/** Une seule place restante. */
export function isLastSpot(session: Session): boolean {
  return spotsLeft(session) === 1;
}

/** Date de fin calculée à partir du début et de la durée. */
export function sessionEndsAt(session: Session): Date {
  return new Date(new Date(session.startsAt).getTime() + session.durationMinutes * 60 * 1000);
}

function formatClock(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** « 20:00 – 21:00 ». */
export function formatSessionTimeRange(session: Session): string {
  return `${formatSessionTime(session)} – ${formatClock(sessionEndsAt(session))}`;
}

/** « 2 places restantes », « 1 place restante », « Complet ». */
export function formatSpotsLeftLong(session: Session): string {
  const left = spotsLeft(session);
  if (left === 0) return 'Complet';
  return left === 1 ? '1 place restante' : `${left} places restantes`;
}

/**
 * État du terrain tel qu'affiché sur la carte (libellé court ; le nom du
 * terrain et du fournisseur sont pour la future fiche détaillée) :
 * - `booked` : réservé par l'organisateur, ou confirmé par le fournisseur ;
 * - `free_venue` : lieu en accès libre, rien à réserver ;
 * - `unconfirmed` : réservation fournisseur non faite, en attente ou
 *   annulée. Jamais présenté comme réservé ni comme disponible.
 */
export type SessionBookingState = 'booked' | 'free_venue' | 'unconfirmed';

export function getSessionBookingInfo(session: Session): {
  state: SessionBookingState;
  label: string;
} {
  const { booking } = session;
  switch (booking.mode) {
    case 'free_venue':
      return { state: 'free_venue', label: 'Lieu libre' };
    case 'already_booked':
      return { state: 'booked', label: 'Terrain réservé' };
    case 'provider': {
      if (booking.status === 'confirmed') {
        return { state: 'booked', label: 'Terrain réservé' };
      }
      if (booking.status === 'pending') {
        return { state: 'unconfirmed', label: 'Réservation en attente' };
      }
      if (booking.status === 'cancelled') {
        return { state: 'unconfirmed', label: 'Réservation annulée' };
      }
      return { state: 'unconfirmed', label: 'Terrain non réservé' };
    }
  }
}
