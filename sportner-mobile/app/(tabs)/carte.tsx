import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MapPreview } from '@/components/discover/MapPreview';
import { brand } from '@/constants/brand';
import { DISCOVER_COACHES, DISCOVER_PLAYERS, DISCOVER_SESSIONS } from '@/lib/discoverMockData';

/**
 * Onglet Carte : reprend tel quel l'ancien onglet « Carte » de Découvrir
 * (aperçu et catégories, en attendant un vrai fournisseur de cartes).
 */
export default function CarteScreen() {
  return (
    // Pas de marge basse : l'écran est au-dessus de la barre d'onglets, qui gère déjà cette zone.
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Carte</Text>

        <View style={styles.content}>
          <MapPreview
            sessions={DISCOVER_SESSIONS}
            players={DISCOVER_PLAYERS}
            coaches={DISCOVER_COACHES}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: brand.background,
    paddingHorizontal: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  title: {
    color: brand.text,
    fontSize: 30,
    fontWeight: '900',
    paddingTop: 12,
  },
  content: {
    marginTop: 18,
  },
});
