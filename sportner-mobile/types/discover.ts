import type { PracticeIntent } from '@/components/discover/MoreFiltersSheet';

/** Onglets de Découvrir. Carte et Coachs ont désormais leur propre onglet de navigation. */
export type DiscoverMode = 'players' | 'sessions';

export type Coach = {
  id: string;
  name: string;
  sport: string;
  specialty: string;
  area: string;
  priceIndicative?: string;
  /** Absent pour l'instant : les avis arriveront avec le vrai backend. */
  rating?: number;
};

export type MapCategory = 'sessions' | 'infrastructures' | 'clubs' | 'coaches' | 'players';

/**
 * Version simplifiée du "Quand ?" de Découvrir (3 choix au lieu des 5 de
 * `TimeIntent` partagé avec l'accueil). Volontairement séparée de
 * `TimeIntent` (types/home.ts) pour ne pas toucher au filtre `TimeFilter`
 * (composant accueil dormant) ni à `lib/homeMockData.ts` qui en dépendent.
 */
export type DiscoverWhenIntent = 'today' | 'tomorrow' | 'custom';

export type NumericRange = {
  min: number;
  max: number;
};

/** Filtre prix des sessions : gratuites, payantes ou budget maximum par joueur. */
export type SessionPriceFilter =
  { kind: 'free' } | { kind: 'paid' } | { kind: 'max'; maxCents: number };

/** Contenu de la fenêtre « Filtres » de l'onglet Sessions. */
export type SessionAdvancedFilters = {
  price: SessionPriceFilter | null;
  spotsAvailableOnly: boolean;
  practiceIntent: PracticeIntent | null;
  courtBookedOnly: boolean;
  recurringOnly: boolean;
};
