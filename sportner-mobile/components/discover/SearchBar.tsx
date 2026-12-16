import { StyleSheet, TextInput, View } from 'react-native';

import { Search } from '@/components/icons';
import { brand } from '@/constants/brand';
import { ICON_STROKE_WIDTH, iconColor, iconSize } from '@/constants/icons';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Sportif, sport, session, lieu…',
}: SearchBarProps) {
  return (
    <View style={styles.container}>
      <Search
        size={iconSize.sm}
        strokeWidth={ICON_STROKE_WIDTH}
        color={iconColor.muted}
        style={styles.icon}
      />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={brand.textMuted}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: brand.surfaceMuted,
    borderRadius: 16,
    paddingHorizontal: 14,
    marginTop: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: brand.text,
    fontSize: 14,
    paddingVertical: 12,
  },
});
