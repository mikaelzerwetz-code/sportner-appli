import { StyleSheet, Text, View } from 'react-native';

import type { LucideIcon } from '@/components/icons';
import { brand } from '@/constants/brand';
import { ICON_STROKE_WIDTH, iconSize } from '@/constants/icons';

/**
 * Pastille courte (statut ou information).
 * - `accent` : vert vif, pour attirer l'œil (ex. « Dernière place ») ;
 * - `dark` : noir (ex. « Complet ») ;
 * - `light` : blanc, posé sur une photo ;
 * - `positive` : vert léger (ex. terrain réservé) ;
 * - `muted` : gris clair, information secondaire.
 */
export type SessionBadgeVariant = 'accent' | 'dark' | 'light' | 'positive' | 'muted';

type SessionBadgeProps = {
  label: string;
  variant?: SessionBadgeVariant;
  icon?: LucideIcon;
};

const VARIANTS: Record<SessionBadgeVariant, { background: string; color: string }> = {
  accent: { background: brand.accent, color: brand.black },
  dark: { background: brand.black, color: '#FFFFFF' },
  light: { background: 'rgba(255, 255, 255, 0.94)', color: brand.text },
  positive: { background: 'rgba(140, 255, 0, 0.2)', color: brand.text },
  muted: { background: brand.surfaceMuted, color: brand.textMuted },
};

export function SessionBadge({ label, variant = 'muted', icon: Icon }: SessionBadgeProps) {
  const { background, color } = VARIANTS[variant];
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      {Icon ? <Icon size={iconSize.xs} strokeWidth={ICON_STROKE_WIDTH} color={color} /> : null}
      <Text style={[styles.label, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    maxWidth: '100%',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
  },
});
