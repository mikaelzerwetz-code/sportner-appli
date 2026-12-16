import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/discover/EmptyState';
import { ModeSwitcher } from '@/components/discover/ModeSwitcher';
import { PlayerCard } from '@/components/discover/PlayerCard';
import {
  EMPTY_QUICK_FILTERS,
  QuickFilters,
  type QuickFiltersValue,
} from '@/components/discover/QuickFilters';
import { SearchBar } from '@/components/discover/SearchBar';
import { SessionCard } from '@/components/discover/SessionCard';
import { Plus } from '@/components/icons';
import { brand } from '@/constants/brand';
import { ICON_STROKE_WIDTH, iconColor, iconSize } from '@/constants/icons';
import { DISCOVER_PLAYERS, DISCOVER_SESSIONS } from '@/lib/discoverMockData';
import { filterPlayers, whenIntentToSessionTimeframe } from '@/lib/discoverFilters';
import type { DiscoverMode } from '@/types/discover';

export default function DiscoverScreen() {
  const [mode, setMode] = useState<DiscoverMode>('players');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<QuickFiltersValue>(EMPTY_QUICK_FILTERS);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Mémoïsé : un nouvel objet Date à chaque rendu invaliderait les useMemo ci-dessous.
  const customDate = useMemo(
    () => (filters.customDate ? new Date(filters.customDate) : null),
    [filters.customDate],
  );

  const sessionsTimeframe = useMemo(() => {
    if (!filters.timeIntent) return null;
    return whenIntentToSessionTimeframe(filters.timeIntent, customDate);
  }, [filters.timeIntent, customDate]);

  // Filtrage centralisé et cumulatif des sportifs : voir lib/discoverFilters.ts.
  const filteredPlayers = useMemo(
    () => filterPlayers(DISCOVER_PLAYERS, filters, normalizedQuery, customDate),
    [filters, normalizedQuery, customDate],
  );

  const filteredSessions = useMemo(() => {
    return DISCOVER_SESSIONS.filter((session) => {
      if (filters.sport && session.sport !== filters.sport) return false;
      if (filters.distance != null && session.distanceKm > filters.distance) return false;
      if (sessionsTimeframe && session.timeframe !== sessionsTimeframe) return false;
      if (
        normalizedQuery &&
        !`${session.title} ${session.sport} ${session.place}`
          .toLowerCase()
          .includes(normalizedQuery)
      ) {
        return false;
      }
      return true;
    });
  }, [filters, sessionsTimeframe, normalizedQuery]);

  return (
    // Pas de marge basse : l'écran est au-dessus de la barre d'onglets, qui gère déjà cette zone.
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Découvrir</Text>

        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

        <ModeSwitcher value={mode} onChange={setMode} />

        <View style={styles.filtersRow}>
          <QuickFilters value={filters} onChange={setFilters} />
        </View>

        <View style={styles.content}>
          {mode === 'players' ? (
            filteredPlayers.length > 0 ? (
              filteredPlayers.map((player) => <PlayerCard key={player.id} player={player} />)
            ) : (
              <EmptyState
                message="Aucun sportif trouvé"
                hint="Essaie d’élargir ta recherche ou de modifier tes filtres."
                actionLabel="Réinitialiser les filtres"
                onAction={() => setFilters(EMPTY_QUICK_FILTERS)}
              />
            )
          ) : null}

          {mode === 'sessions' ? (
            <>
              <TouchableOpacity
                style={styles.createSessionButton}
                activeOpacity={0.85}
                onPress={() =>
                  Alert.alert(
                    'Bientôt disponible',
                    '"Créer une session" arrive prochainement dans Sportner.',
                  )
                }
              >
                <Plus
                  size={iconSize.sm}
                  strokeWidth={ICON_STROKE_WIDTH}
                  color={iconColor.onAccent}
                />
                <Text style={styles.createSessionText}>Créer une session</Text>
              </TouchableOpacity>

              {filteredSessions.length > 0 ? (
                filteredSessions.map((session) => (
                  <SessionCard key={session.id} session={session} />
                ))
              ) : (
                <EmptyState message="Aucune session trouvée" hint="Essaie d’élargir tes filtres." />
              )}
            </>
          ) : null}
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
  createSessionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: brand.accent,
    borderRadius: 16,
    paddingVertical: 13,
  },
  createSessionText: {
    color: brand.black,
    fontSize: 14,
    fontWeight: '800',
  },
});
