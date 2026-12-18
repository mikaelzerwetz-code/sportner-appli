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
import { Plus } from '@/components/icons';
import { SessionCardPremium } from '@/components/sessions/SessionCardPremium';
import { brand } from '@/constants/brand';
import { ICON_STROKE_WIDTH, iconColor, iconSize } from '@/constants/icons';
import { DISCOVER_PLAYERS, DISCOVER_SESSIONS } from '@/lib/discoverMockData';
import { filterPlayers, filterSessions } from '@/lib/discoverFilters';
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

  // Filtrage centralisé et cumulatif des sportifs : voir lib/discoverFilters.ts.
  const filteredPlayers = useMemo(
    () => filterPlayers(DISCOVER_PLAYERS, filters, normalizedQuery, customDate),
    [filters, normalizedQuery, customDate],
  );

  // Même principe pour les sessions (critères propres aux sportifs ignorés).
  const filteredSessions = useMemo(
    () => filterSessions(DISCOVER_SESSIONS, filters, normalizedQuery, customDate),
    [filters, normalizedQuery, customDate],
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
        <Text style={styles.title}>Découvrir</Text>

        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

        <ModeSwitcher value={mode} onChange={setMode} />

        <View style={styles.filtersRow}>
          <QuickFilters
            value={filters}
            onChange={setFilters}
            moreFiltersFor={mode === 'sessions' ? 'sessions' : 'players'}
          />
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
              <View style={styles.sessionsHeader}>
                <View style={styles.sessionsHeaderText}>
                  <Text style={styles.sessionsTitle}>Sessions près de toi</Text>
                  <Text style={styles.sessionsSubtitle}>Trouve ta prochaine session.</Text>
                </View>
                <TouchableOpacity
                  style={styles.createButton}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel="Créer une session"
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
                  <Text style={styles.createButtonText}>Créer</Text>
                </TouchableOpacity>
              </View>

              {filteredSessions.length > 0 ? (
                filteredSessions.map((session) => (
                  <SessionCardPremium key={session.id} session={session} />
                ))
              ) : (
                <EmptyState
                  message="Aucune session trouvée"
                  hint="Essaie d’élargir tes filtres."
                  actionLabel="Réinitialiser les filtres"
                  onAction={() => setFilters(EMPTY_QUICK_FILTERS)}
                />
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
  sessionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sessionsHeaderText: {
    flex: 1,
  },
  sessionsTitle: {
    color: brand.text,
    fontSize: 19,
    fontWeight: '900',
  },
  sessionsSubtitle: {
    color: brand.textMuted,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: brand.accent,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  createButtonText: {
    color: brand.black,
    fontSize: 13.5,
    fontWeight: '800',
  },
});
