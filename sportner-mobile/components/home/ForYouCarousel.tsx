import { useRouter } from 'expo-router';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ImageSourcePropType,
} from 'react-native';

import { MapPin } from '@/components/icons';
import { brand } from '@/constants/brand';
import { ICON_STROKE_WIDTH, iconColor, iconSize } from '@/constants/icons';
import type { NearbyPlayer } from '@/types/home';

type ForYouCarouselProps = {
  players: NearbyPlayer[];
};

/** Mock V1 à 3 profils fixes : mapping direct id -> photo, pas besoin d'un système plus complexe. */
const PLAYER_PHOTOS: Record<string, ImageSourcePropType> = {
  lucas: require('@/assets/images/lucas.jpg'),
  sarah: require('@/assets/images/sarah.jpg'),
  tom: require('@/assets/images/tom.jpg'),
};

function formatDistance(distanceKm: number) {
  return distanceKm.toString().replace('.', ',');
}

export function ForYouCarousel({ players }: ForYouCarouselProps) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pour toi</Text>
        <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/decouvrir')}>
          <Text style={styles.link}>Tout afficher</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {players.map((player) => (
          <View key={player.id} style={styles.card}>
            <View style={styles.photo}>
              {PLAYER_PHOTOS[player.id] ? (
                <Image
                  source={PLAYER_PHOTOS[player.id]}
                  style={styles.photoImage}
                  resizeMode="cover"
                />
              ) : (
                <Text style={styles.photoInitial}>{player.name.charAt(0)}</Text>
              )}
            </View>

            <View style={styles.cardBody}>
              <Text style={styles.name}>{player.name}</Text>
              <Text style={styles.meta}>
                {player.sport} · {player.level}/10
              </Text>
              <View style={styles.distanceRow}>
                <MapPin
                  size={iconSize.xs}
                  strokeWidth={ICON_STROKE_WIDTH}
                  color={iconColor.muted}
                />
                <Text style={styles.distance}>{formatDistance(player.distanceKm)} km</Text>
              </View>

              <View style={styles.statusRow}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>{player.availability}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: brand.text,
    fontSize: 22,
    fontWeight: '900',
  },
  link: {
    color: brand.accent,
    fontSize: 14,
    fontWeight: '800',
  },
  list: {
    gap: 10,
    paddingRight: 8,
  },
  card: {
    width: 112,
    backgroundColor: brand.surface,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  photo: {
    width: '100%',
    height: 112,
    backgroundColor: brand.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoInitial: {
    color: brand.textMuted,
    fontSize: 22,
    fontWeight: '800',
  },
  cardBody: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
  },
  name: {
    color: brand.text,
    fontSize: 13.5,
    fontWeight: '800',
  },
  meta: {
    color: brand.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  distance: {
    color: brand.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: brand.accent,
  },
  statusText: {
    color: brand.text,
    fontSize: 11,
    fontWeight: '700',
  },
});
