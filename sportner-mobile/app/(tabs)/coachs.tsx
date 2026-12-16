import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CoachCard } from '@/components/discover/CoachCard';
import { EmptyState } from '@/components/discover/EmptyState';
import {
  EMPTY_QUICK_FILTERS,
  QuickFilters,
  type QuickFiltersValue,
} from '@/components/discover/QuickFilters';
import { SearchBar } from '@/components/discover/SearchBar';
import { brand } from '@/constants/brand';
import { filterCoaches } from '@/lib/discoverFilters';
import { DISCOVER_COACHES } from '@/lib/discoverMockData';

/**
 * Onglet Coachs : reprend tel quel l'ancien onglet « Coachs » de Découvrir
 * (mêmes données, mêmes cartes, filtre Sport et recherche).
 */
export default function CoachsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<QuickFiltersValue>(EMPTY_QUICK_FILTERS);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCoaches = useMemo(
    () => filterCoaches(DISCOVER_COACHES, filters.sport, normalizedQuery),
    [filters.sport, normalizedQuery],
  );

  return (
    // Pas de marge basse : l'écran est au-dessus de la barre d'onglets, qui gère déjà cette zone.
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Coachs</Text>

        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Coach, sport, spécialité…"
        />

        <View style={styles.filtersRow}>
          <QuickFilters
            value={filters}
            onChange={setFilters}
            availableFilters={['sport']}
            showMoreFilters={false}
          />
        </View>

        <View style={styles.content}>
          {filteredCoaches.length > 0 ? (
            filteredCoaches.map((coach) => <CoachCard key={coach.id} coach={coach} />)
          ) : (
            <EmptyState message="Aucun coach trouvé" hint="Essaie un autre sport." />
          )}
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
  filtersRow: {
    marginTop: 14,
  },
  content: {
    gap: 14,
    marginTop: 18,
  },
});
