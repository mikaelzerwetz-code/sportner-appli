import type { ImageSourcePropType } from 'react-native';

import type { Session } from '@/types/session';

/**
 * Photo par défaut de chaque discipline (dossier assets/sports/).
 *
 * Photos originales Sportner, en JPEG 1400 x 693 px (bas légèrement recadré
 * pour garder les visages dans le bandeau des cartes). Affichées en
 * resizeMode="cover" : jamais déformées.
 *
 * Boxe n'a pas encore de photo : sa ligne reste en commentaire (un `require`
 * vers un fichier absent empêche Expo de démarrer) et la carte affiche le
 * visuel de secours noir et vert. Pour l'activer : déposer boxing.jpg dans
 * assets/sports/, puis décommenter la ligne.
 *
 * Clé = nom du sport tel qu'il apparaît dans les sessions.
 */
export const SPORT_PHOTOS: Partial<Record<string, ImageSourcePropType>> = {
  Padel: require('@/assets/sports/padel.jpg'),
  Football: require('@/assets/sports/football.jpg'),
  Tennis: require('@/assets/sports/tennis.jpg'),
  Running: require('@/assets/sports/running.jpg'),
  Basketball: require('@/assets/sports/basketball.jpg'),
  Fitness: require('@/assets/sports/fitness.jpg'),
  // Boxe: require('@/assets/sports/boxing.jpg'),
};

/**
 * Photo à afficher pour une session, par ordre de priorité : photo propre
 * à la session, photo du lieu, photo par défaut du sport. `null` si aucune :
 * la carte affiche alors un visuel de secours (icône du sport).
 */
export function getSessionPhoto(
  session: Session,
  sportPhotos: Partial<Record<string, ImageSourcePropType>> = SPORT_PHOTOS,
): ImageSourcePropType | null {
  return (
    session.coverPhoto?.source ?? session.venue.photo?.source ?? sportPhotos[session.sport] ?? null
  );
}
