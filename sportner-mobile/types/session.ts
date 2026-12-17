import type { ImageSourcePropType } from 'react-native';

import type { PracticeIntent } from '@/components/discover/MoreFiltersSheet';
import type { BookingProviderId } from '@/lib/booking/types';

/**
 * Modèle de session Sportner.
 *
 * Règle : aucune valeur dérivée n'est stockée. Places restantes, taux de
 * remplissage, « complet » et libellés de date sont calculés à partir de ces
 * champs (voir lib/sessions.ts), pour qu'ils restent toujours cohérents.
 */

export type GeoPoint = {
  latitude: number;
  longitude: number;
};

/**
 * Photo affichable, avec ses informations de droits. Les vraies photos
 * sportives seront ajoutées plus tard : `credit` et `license` permettront
 * d'afficher et de tracer l'origine de chaque image.
 */
export type PhotoAsset = {
  source: ImageSourcePropType;
  credit?: string;
  license?: string;
};

export type SessionVenue = {
  id: string;
  name: string;
  address?: string;
  city: string;
  /** Facultatif : sans coordonnées, la distance est inconnue. */
  coords?: GeoPoint;
  photo?: PhotoAsset;
};

export type SessionMember = {
  id: string;
  firstName: string;
  avatar?: ImageSourcePropType;
};

/** Niveau sur l'échelle Sportner de 1 à 10, ou session ouverte à tous. */
export type SessionLevel = { min: number; max: number } | 'all';

export type Money = {
  /** Montant en centimes (0 = gratuit). */
  amountCents: number;
  currency: 'EUR';
};

export type RecurrenceFrequency = 'weekly' | 'biweekly' | 'monthly';

export type SessionRecurrence = {
  /** Identifiant commun à toutes les occurrences de la série. */
  seriesId: string;
  frequency: RecurrenceFrequency;
  /** Date ISO de fin de série ; absente = série sans fin prévue. */
  endsAt?: string;
};

/**
 * Statut d'une réservation chez un fournisseur. `not_booked` : la session
 * est rattachée à un fournisseur mais aucune réservation n'a été faite
 * (aucune réservation n'est simulée dans l'app).
 */
export type ProviderBookingStatus = 'not_booked' | 'pending' | 'confirmed' | 'cancelled';

/** Les trois modes de création d'une session. */
export type SessionBooking =
  /** Lieu libre, sans réservation (parc, plage, city stade…). */
  | { mode: 'free_venue' }
  /** L'organisateur a déjà réservé le terrain par ses propres moyens. */
  | { mode: 'already_booked'; courtLabel?: string }
  /** Réservation via un fournisseur partenaire (Anybuddy ou autre). */
  | {
      mode: 'provider';
      providerId: BookingProviderId;
      status: ProviderBookingStatus;
      /** Référence du créneau ou de la réservation chez le fournisseur. */
      externalRef?: string;
    };

export type SessionBookingMode = SessionBooking['mode'];

/** `full` n'est pas un statut : il se calcule (capacité atteinte). */
export type SessionStatus = 'scheduled' | 'cancelled' | 'completed';

export type Session = {
  id: string;
  sport: string;
  title: string;
  description: string;
  /** Début de la session, date ISO 8601. */
  startsAt: string;
  durationMinutes: number;
  venue: SessionVenue;
  level: SessionLevel;
  practiceIntent: PracticeIntent;
  /** Nombre maximum de participants, organisateur compris. */
  capacity: number;
  organizer: SessionMember;
  /** Inscrits, organisateur compris (il est toujours le premier). */
  participants: SessionMember[];
  waitlist: SessionMember[];
  pricePerPlayer: Money;
  recurrence: SessionRecurrence | null;
  booking: SessionBooking;
  status: SessionStatus;
  coverPhoto?: PhotoAsset;
};
