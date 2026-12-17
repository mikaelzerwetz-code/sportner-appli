import type { GeoPoint } from '@/types/session';

/**
 * Position de l'utilisateur SIMULÉE (Vieux-Port, Marseille) : aucune
 * géolocalisation réelle n'est branchée pour l'instant, comme pour
 * « Autour de moi » dans le filtre Distance. Sera remplacée par la position
 * réelle (expo-location) le moment venu.
 */
export const SIMULATED_USER_POSITION: GeoPoint = { latitude: 43.2951, longitude: 5.374 };

const EARTH_RADIUS_KM = 6371;

/** Distance à vol d'oiseau entre deux points (formule de haversine), en km. */
export function distanceBetweenKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}
