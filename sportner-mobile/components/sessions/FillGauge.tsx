import { StyleSheet, View } from 'react-native';

import { brand } from '@/constants/brand';

type FillGaugeProps = {
  /** Taux de remplissage entre 0 et 1 (valeurs hors bornes ramenées dans l'intervalle). */
  ratio: number;
  height?: number;
};

/** Jauge horizontale de remplissage. */
export function FillGauge({ ratio, height = 6 }: FillGaugeProps) {
  const clamped = Math.min(1, Math.max(0, ratio));
  const percent = Math.round(clamped * 100);
  return (
    <View
      style={[styles.track, { height, borderRadius: height / 2 }]}
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
    >
      <View
        testID="fill-gauge-bar"
        style={[styles.bar, { width: `${percent}%`, borderRadius: height / 2 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    backgroundColor: brand.surfaceMuted,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    backgroundColor: brand.accent,
  },
});
