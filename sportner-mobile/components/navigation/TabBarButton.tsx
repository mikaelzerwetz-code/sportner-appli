import type { BottomTabBarButtonProps } from 'expo-router/build/layouts/Tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { LucideIcon } from '@/components/icons';
import { brand } from '@/constants/brand';
import { ICON_STROKE_WIDTH, iconColor, iconSize } from '@/constants/icons';

/** Hauteur utile de la barre, hors Safe Area (ajoutée par le layout). */
export const TAB_BAR_CONTENT_HEIGHT = 60;

const MAP_BUTTON_SIZE = 56;
const ICON_TOP_OFFSET = 10;

type TabBarButtonProps = BottomTabBarButtonProps & {
  label: string;
  Icon: LucideIcon;
  /** Bouton central Carte : rond vert surélevé. */
  variant?: 'default' | 'center';
};

/**
 * Bouton d'onglet Sportner, utilisé pour les cinq onglets via l'option
 * `tabBarButton` d'Expo Router (la navigation, l'accessibilité et l'état
 * actif restent gérés par le navigateur ; seul le rendu est personnalisé,
 * pour que les cinq onglets — bouton central compris — soient alignés
 * exactement de la même façon).
 */
export function TabBarButton({
  label,
  Icon,
  variant = 'default',
  onPress,
  onLongPress,
  testID,
  style,
  'aria-selected': selected,
}: TabBarButtonProps) {
  const focused = Boolean(selected);
  const isCenter = variant === 'center';

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      testID={testID}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: focused }}
      style={[style, styles.tab]}
    >
      {isCenter ? (
        <View style={styles.mapButton}>
          <Icon size={iconSize.xl} strokeWidth={ICON_STROKE_WIDTH} color={iconColor.onAccent} />
        </View>
      ) : (
        <>
          <View style={[styles.indicator, focused && styles.indicatorActive]} />
          <Icon
            size={iconSize.lg}
            strokeWidth={ICON_STROKE_WIDTH}
            color={focused ? iconColor.default : iconColor.muted}
          />
        </>
      )}

      <Text
        style={[styles.label, focused ? styles.labelActive : styles.labelInactive]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: ICON_TOP_OFFSET,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    width: 22,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: 'transparent',
  },
  indicatorActive: {
    backgroundColor: brand.accent,
  },
  mapButton: {
    width: MAP_BUTTON_SIZE,
    height: MAP_BUTTON_SIZE,
    borderRadius: MAP_BUTTON_SIZE / 2,
    backgroundColor: brand.accent,
    alignItems: 'center',
    justifyContent: 'center',
    // Bas du rond aligné sur le bas des autres icônes : les libellés restent alignés.
    marginTop: iconSize.lg - MAP_BUTTON_SIZE,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    marginTop: 4,
  },
  labelActive: {
    color: brand.text,
    fontWeight: '800',
  },
  labelInactive: {
    color: brand.textMuted,
    fontWeight: '600',
  },
});
