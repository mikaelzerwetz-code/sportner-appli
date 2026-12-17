import type { NearbyPlayer } from '@/types/home';
import { buildDemoSessions } from '@/lib/sessionsMockData';
import type { Coach, DiscoverWhenIntent } from '@/types/discover';
import type { Session } from '@/types/session';

/**
 * Catalogue plus large que celui de l'accueil (qui n'en montre qu'une
 * sélection de 2-3) : Découvrir est le moteur d'exploration, donc plus
 * fourni. À terme, ces listes viendront de Supabase.
 *
 * `gender`, `practiceIntent` et `isVerified` ne sont renseignés qu'ici
 * (uniquement pour les filtres de Découvrir) : ces champs sont optionnels
 * sur `NearbyPlayer`, donc les profils de l'accueil
 * (lib/homeRecommendations.ts, lib/homeMockData.ts) n'ont pas besoin
 * d'être touchés.
 */
export const DISCOVER_PLAYERS: NearbyPlayer[] = [
  {
    id: 'lucas',
    name: 'Lucas',
    age: 24,
    sport: 'Padel',
    level: 7,
    distanceKm: 1.2,
    availability: 'Disponible ce soir',
    gender: 'male',
    practiceIntent: 'regular',
    isVerified: true,
  },
  {
    id: 'sarah',
    name: 'Sarah',
    age: 22,
    sport: 'Running',
    level: 5,
    distanceKm: 2.1,
    availability: 'Disponible demain matin',
    gender: 'female',
    practiceIntent: 'leisure',
    isVerified: true,
  },
  {
    id: 'mehdi',
    name: 'Mehdi',
    age: 26,
    sport: 'Football',
    level: 6,
    distanceKm: 3.4,
    availability: 'Disponible vendredi soir',
    gender: 'male',
    practiceIntent: 'competition',
    isVerified: false,
  },
  {
    id: 'clara',
    name: 'Clara',
    age: 29,
    sport: 'Tennis',
    level: 8,
    distanceKm: 4.5,
    availability: 'Disponible ce soir',
    gender: 'female',
    practiceIntent: 'regular',
    isVerified: true,
  },
  {
    id: 'yanis',
    name: 'Yanis',
    age: 21,
    sport: 'Boxe',
    level: 4,
    distanceKm: 0.8,
    availability: 'Disponible maintenant',
    gender: 'male',
    practiceIntent: 'leisure',
    isVerified: false,
  },
  {
    id: 'ines',
    name: 'Inès',
    age: 27,
    sport: 'Fitness',
    level: 6,
    distanceKm: 2.9,
    availability: 'Disponible demain matin',
    gender: 'female',
    practiceIntent: 'competition',
    isVerified: false,
  },
  {
    id: 'thomas',
    name: 'Thomas',
    age: 31,
    sport: 'Padel',
    level: 9,
    distanceKm: 6.2,
    availability: 'Disponible ce week-end',
    gender: 'male',
    practiceIntent: 'regular',
    isVerified: true,
  },
];

/** Sessions de démonstration (dates relatives au jour d'ouverture) : voir lib/sessionsMockData.ts. */
export const DISCOVER_SESSIONS: Session[] = buildDemoSessions();

export const DISCOVER_COACHES: Coach[] = [
  {
    id: 'coach-alex',
    name: 'Alex',
    sport: 'Padel',
    specialty: 'Perfectionnement technique',
    area: 'Marseille 8e',
    priceIndicative: 'à partir de 35€/h',
  },
  {
    id: 'coach-nadia',
    name: 'Nadia',
    sport: 'Running',
    specialty: 'Préparation semi-marathon',
    area: 'Marseille / Calanques',
    priceIndicative: 'à partir de 30€/h',
  },
  {
    id: 'coach-karim',
    name: 'Karim',
    sport: 'Boxe',
    specialty: 'Boxe éducative & cardio',
    area: 'Marseille 1er',
    priceIndicative: 'à partir de 40€/h',
  },
];

/**
 * "Aujourd'hui" et "Ce soir" étaient redondants avec l'ancien filtre à 5
 * choix ; simplifié à 3 options. Correspondance toujours fictive (pas de
 * vraie disponibilité datée côté données) : voir `matchesWhenIntent` dans
 * decouvrir.tsx.
 */
export const WHEN_OPTIONS: { key: DiscoverWhenIntent; label: string }[] = [
  { key: 'today', label: 'Aujourd’hui' },
  { key: 'tomorrow', label: 'Demain' },
  { key: 'custom', label: 'Choisir une date' },
];
