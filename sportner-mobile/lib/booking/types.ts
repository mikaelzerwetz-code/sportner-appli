/**
 * Architecture de réservation indépendante des fournisseurs.
 *
 * Objectif : réserver directement dans Sportner. Chaque fournisseur
 * (Anybuddy ou un autre partenaire) sera branché par un adaptateur qui
 * implémente `BookingProvider` ; le reste de l'app ne dépend que de cette
 * interface, jamais d'un fournisseur précis.
 *
 * Aucun adaptateur n'est implémenté pour l'instant : aucune réservation ni
 * aucun paiement n'est simulé.
 */

/** Ajouter un fournisseur : un identifiant ici + une entrée dans le catalogue (catalog.ts). */
export type BookingProviderId = 'anybuddy' | 'demo-partner';

export type ProviderIntegrationStatus =
  /** En attente d'un accès à l'API du fournisseur. */
  | 'awaiting_api'
  /** Fournisseur fictif, pour les données de démonstration uniquement. */
  | 'demo'
  /** Adaptateur branché, réservation dans Sportner possible. */
  | 'live';

export type BookingProviderInfo = {
  id: BookingProviderId;
  displayName: string;
  integrationStatus: ProviderIntegrationStatus;
  /** Sports proposés par le fournisseur (noms du catalogue Sportner). */
  sports: string[];
};

export type AvailabilityQuery = {
  sport: string;
  /** Jour recherché, date ISO. */
  date: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
};

export type CourtSlot = {
  providerId: BookingProviderId;
  /** Référence du créneau chez le fournisseur. */
  slotRef: string;
  venueName: string;
  courtLabel?: string;
  startsAt: string;
  durationMinutes: number;
  /** Prix total du terrain, en centimes. */
  priceCents: number;
  currency: 'EUR';
};

export type BookingRequest = {
  slot: CourtSlot;
  /** Session Sportner pour laquelle le terrain est réservé. */
  sessionId: string;
  organizerId: string;
};

export type BookingResult = {
  providerId: BookingProviderId;
  externalRef: string;
  status: 'pending' | 'confirmed';
};

/** Contrat que chaque adaptateur de fournisseur devra respecter. */
export interface BookingProvider {
  info: BookingProviderInfo;
  searchAvailability(query: AvailabilityQuery): Promise<CourtSlot[]>;
  createBooking(request: BookingRequest): Promise<BookingResult>;
  cancelBooking(externalRef: string): Promise<void>;
}
