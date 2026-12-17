import Slider from '@react-native-community/slider';
import { useState } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

import { FilterSheet } from '@/components/discover/FilterSheet';
import type { PracticeIntent } from '@/components/discover/MoreFiltersSheet';
import { brand } from '@/constants/brand';
import type { SessionAdvancedFilters, SessionPriceFilter } from '@/types/discover';

/**
 * Fenêtre « Filtres » de l'onglet Sessions. Même présentation que
 * MoreFiltersSheet (sportifs), avec des critères propres aux sessions.
 */
type SessionMoreFiltersSheetProps = {
  visible: boolean;
  value: SessionAdvancedFilters;
  onClose: () => void;
  onApply: (value: SessionAdvancedFilters) => void;
  onClearAll: () => void;
};

type PriceChoice = 'any' | SessionPriceFilter['kind'];

const PRICE_OPTIONS: { key: PriceChoice; label: string }[] = [
  { key: 'any', label: 'Peu importe' },
  { key: 'free', label: 'Gratuit' },
  { key: 'paid', label: 'Payant' },
  { key: 'max', label: 'Budget max' },
];

const PRACTICE_INTENT_OPTIONS: { key: PracticeIntent | 'any'; label: string }[] = [
  { key: 'any', label: 'Peu importe' },
  { key: 'leisure', label: 'Loisir' },
  { key: 'regular', label: 'Régulier' },
  { key: 'competition', label: 'Compétition' },
];

/** Budget maximum par joueur, en euros. */
const MIN_BUDGET = 1;
const MAX_BUDGET = 50;
const DEFAULT_BUDGET = 15;

function budgetFrom(value: SessionAdvancedFilters): number {
  return value.price?.kind === 'max' ? value.price.maxCents / 100 : DEFAULT_BUDGET;
}

export function SessionMoreFiltersSheet({
  visible,
  value,
  onClose,
  onApply,
  onClearAll,
}: SessionMoreFiltersSheetProps) {
  const [draftPrice, setDraftPrice] = useState<PriceChoice>(value.price?.kind ?? 'any');
  const [draftBudget, setDraftBudget] = useState(budgetFrom(value));
  const [draftSpots, setDraftSpots] = useState(value.spotsAvailableOnly);
  const [draftPracticeIntent, setDraftPracticeIntent] = useState<PracticeIntent | 'any'>(
    value.practiceIntent ?? 'any',
  );
  const [draftCourtBooked, setDraftCourtBooked] = useState(value.courtBookedOnly);
  const [draftRecurring, setDraftRecurring] = useState(value.recurringOnly);

  // Réinitialise les brouillons à l'ouverture (ou si la valeur change pendant
  // que la feuille est ouverte), pendant le rendu plutôt que dans un useEffect.
  const [prevProps, setPrevProps] = useState({ visible, value });
  if (visible !== prevProps.visible || value !== prevProps.value) {
    setPrevProps({ visible, value });
    if (visible) {
      setDraftPrice(value.price?.kind ?? 'any');
      setDraftBudget(budgetFrom(value));
      setDraftSpots(value.spotsAvailableOnly);
      setDraftPracticeIntent(value.practiceIntent ?? 'any');
      setDraftCourtBooked(value.courtBookedOnly);
      setDraftRecurring(value.recurringOnly);
    }
  }

  const buildPrice = (): SessionPriceFilter | null => {
    if (draftPrice === 'any') return null;
    if (draftPrice === 'max') return { kind: 'max', maxCents: Math.round(draftBudget) * 100 };
    return { kind: draftPrice };
  };

  return (
    <FilterSheet visible={visible} title="Plus de filtres" onClose={onClose}>
      <Text style={styles.sectionTitle}>Prix par joueur</Text>
      <View style={[styles.chipRow, styles.firstRow]}>
        {PRICE_OPTIONS.map((option) => {
          const isActive = draftPrice === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              style={[styles.chip, isActive && styles.chipActive]}
              activeOpacity={0.8}
              onPress={() => setDraftPrice(option.key)}
            >
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {draftPrice === 'max' ? (
        <>
          <Text style={styles.rangeValue}>Jusqu’à {Math.round(draftBudget)} €</Text>
          <Slider
            style={styles.slider}
            minimumValue={MIN_BUDGET}
            maximumValue={MAX_BUDGET}
            step={1}
            value={draftBudget}
            onValueChange={setDraftBudget}
            minimumTrackTintColor={brand.accent}
            maximumTrackTintColor={brand.border}
            thumbTintColor={brand.accent}
          />
        </>
      ) : null}

      <Text style={[styles.sectionTitle, styles.sectionSpacing]}>Type de pratique</Text>
      <View style={styles.chipRow}>
        {PRACTICE_INTENT_OPTIONS.map((option) => {
          const isActive = draftPracticeIntent === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              style={[styles.chip, isActive && styles.chipActive]}
              activeOpacity={0.8}
              onPress={() => setDraftPracticeIntent(option.key)}
            >
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.sectionTitle, styles.sectionSpacing]}>Session</Text>
      <View style={styles.switchList}>
        <SwitchRow
          label="Places disponibles uniquement"
          value={draftSpots}
          onValueChange={setDraftSpots}
        />
        <SwitchRow
          label="Terrain déjà réservé"
          value={draftCourtBooked}
          onValueChange={setDraftCourtBooked}
        />
        <SwitchRow
          label="Sessions récurrentes"
          value={draftRecurring}
          onValueChange={setDraftRecurring}
        />
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.secondaryButton}
          activeOpacity={0.8}
          onPress={() => {
            onClearAll();
            onClose();
          }}
        >
          <Text style={styles.secondaryButtonText}>Tout effacer</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          activeOpacity={0.85}
          onPress={() => {
            onApply({
              price: buildPrice(),
              spotsAvailableOnly: draftSpots,
              practiceIntent: draftPracticeIntent === 'any' ? null : draftPracticeIntent,
              courtBookedOnly: draftCourtBooked,
              recurringOnly: draftRecurring,
            });
            onClose();
          }}
        >
          <Text style={styles.primaryButtonText}>Afficher les résultats</Text>
        </TouchableOpacity>
      </View>
    </FilterSheet>
  );
}

type SwitchRowProps = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
};

function SwitchRow({ label, value, onValueChange }: SwitchRowProps) {
  return (
    <View style={styles.switchRow}>
      <Text style={styles.switchLabel}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: brand.surfaceMuted, true: brand.accent }}
        thumbColor="#FFFFFF"
        ios_backgroundColor={brand.surfaceMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: brand.textMuted,
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  sectionSpacing: {
    marginTop: 20,
    marginBottom: 10,
  },
  firstRow: {
    marginTop: 10,
  },
  rangeValue: {
    color: brand.text,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 14,
    marginBottom: 4,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: brand.surfaceMuted,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  chipActive: {
    backgroundColor: brand.accent,
  },
  chipText: {
    color: brand.textMuted,
    fontSize: 12.5,
    fontWeight: '700',
  },
  chipTextActive: {
    color: brand.black,
  },
  switchList: {
    gap: 8,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: brand.surfaceMuted,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  switchLabel: {
    color: brand.text,
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: brand.surfaceMuted,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: brand.text,
    fontSize: 14,
    fontWeight: '800',
  },
  primaryButton: {
    flex: 1.4,
    backgroundColor: brand.accent,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: brand.black,
    fontSize: 14,
    fontWeight: '800',
  },
});
