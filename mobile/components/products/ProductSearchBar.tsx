import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '@/constants/colors';

interface ProductSearchBarProps {
  value?: string;
  onSearch: (value: string) => void;
}

export const ProductSearchBar = ({ value = '', onSearch }: ProductSearchBarProps) => {
  const [query, setQuery] = useState(value);
  const triggerSearch = useCallback((nextValue: string) => onSearch(nextValue), [onSearch]);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const timeout = setTimeout(() => triggerSearch(query), 300);
    return () => clearTimeout(timeout);
  }, [query, triggerSearch]);

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🔎</Text>
      <TextInput
        onChangeText={setQuery}
        placeholder="Search products near you"
        placeholderTextColor={colors.textSecondary}
        style={styles.input}
        value={query}
      />
      {query.length > 0 ? (
        <Pressable onPress={() => setQuery('')}>
          <Text style={styles.clear}>Clear</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  icon: {
    fontSize: 16,
  },
  input: {
    color: colors.text,
    flex: 1,
  },
  clear: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
});
