import { StyleSheet, Text, View } from 'react-native';

import { brand } from '@/constants/brand';
import { formatPrice } from '@/lib/sessions';

type PriceTagProps = {
  amountCents: number;
};

/** Prix par joueur (« 8 € / joueur ») ou pastille « Gratuit ». */
export function PriceTag({ amountCents }: PriceTagProps) {
  if (amountCents === 0) {
    return (
      <View style={styles.free}>
        <Text style={styles.freeText}>Gratuit</Text>
      </View>
    );
  }

  return (
    <View style={styles.paid}>
      <Text style={styles.amount}>{formatPrice(amountCents)}</Text>
      <Text style={styles.unit}>/ joueur</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  free: {
    backgroundColor: brand.accent,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  freeText: {
    color: brand.black,
    fontSize: 12.5,
    fontWeight: '800',
  },
  paid: {
    alignItems: 'flex-end',
  },
  amount: {
    color: brand.text,
    fontSize: 17,
    fontWeight: '900',
  },
  unit: {
    color: brand.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
});
