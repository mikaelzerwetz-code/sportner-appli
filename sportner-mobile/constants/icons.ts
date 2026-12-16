import { brand } from '@/constants/brand';

/**
 * Conventions des icônes Sportner.
 *
 * Toutes les icônes d'interface viennent de Lucide React Native
 * (`lucide-react-native`, catalogue : https://lucide.dev/icons/).
 * Pas d'emoji ni de caractère (×, ›, ★, 🔍…) utilisé comme icône.
 *
 * Les icônes s'importent depuis `@/components/icons` (jamais depuis
 * `lucide-react-native` directement, voir ce fichier).
 *
 * Usage :
 *   import { Search } from '@/components/icons';
 *   <Search size={iconSize.sm} strokeWidth={ICON_STROKE_WIDTH} color={iconColor.muted} />
 */

/** Épaisseur de trait unique pour toute l'application. */
export const ICON_STROKE_WIDTH = 2;

export const iconSize = {
  /** Dans une ligne de texte (distance, note, puce de filtre). */
  xs: 14,
  /** Champ de recherche, bouton rond secondaire, flèches de lien. */
  sm: 18,
  /** Fermeture de feuille/modale, actions dans un en-tête. */
  md: 20,
  /** Barre de navigation, icônes d'action principales. */
  lg: 24,
  /** Bouton central Carte de la barre de navigation. */
  xl: 28,
} as const;

export const iconColor = {
  /** Icône par défaut et état actif. */
  default: brand.text,
  /** Icône secondaire et état inactif (gris foncé). */
  muted: brand.textMuted,
  /** Liens d'action écrits en vert (même couleur que le texte). */
  accent: brand.accent,
  /** Sur fond vert Sportner. */
  onAccent: brand.black,
  /** Sur photo ou fond sombre. */
  inverse: '#FFFFFF',
} as const;
