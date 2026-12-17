import type { BookingProvider, BookingProviderId, BookingProviderInfo } from '@/lib/booking/types';

/** Catalogue des fournisseurs connus (informations d'affichage uniquement). */
export const BOOKING_PROVIDERS: Record<BookingProviderId, BookingProviderInfo> = {
  anybuddy: {
    id: 'anybuddy',
    displayName: 'Anybuddy',
    integrationStatus: 'awaiting_api',
    sports: ['Padel', 'Tennis', 'Football', 'Squash', 'Badminton'],
  },
  'demo-partner': {
    id: 'demo-partner',
    displayName: 'Partenaire démo',
    integrationStatus: 'demo',
    sports: ['Padel', 'Tennis', 'Football', 'Basketball'],
  },
};

/**
 * Adaptateurs branchés, par fournisseur. Vide tant qu'aucune API n'est
 * disponible : l'interface affichera « réservation bientôt disponible »
 * plutôt que de simuler une réservation.
 */
const BOOKING_ADAPTERS: Partial<Record<BookingProviderId, BookingProvider>> = {};

export function getBookingProviderInfo(id: BookingProviderId): BookingProviderInfo {
  return BOOKING_PROVIDERS[id];
}

/** Renvoie l'adaptateur du fournisseur, ou `undefined` s'il n'est pas encore branché. */
export function getBookingAdapter(id: BookingProviderId): BookingProvider | undefined {
  return BOOKING_ADAPTERS[id];
}

export function isInAppBookingAvailable(id: BookingProviderId): boolean {
  return getBookingAdapter(id) !== undefined;
}
