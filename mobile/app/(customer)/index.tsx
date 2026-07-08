import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ProductList } from '@/components/products/ProductList';
import { ProductSearchBar } from '@/components/products/ProductSearchBar';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { useLocation } from '@/hooks/useLocation';
import { productService } from '@/services/product.service';
import { extractErrorMessage } from '@/services/api';
import { useProductStore } from '@/store/product.store';

export default function CustomerHomeScreen() {
  const { location, loading: locationLoading, error: locationError } = useLocation();
  const { products, searchQuery, isLoading, setLoading, setProducts, setSearchQuery, setUserLocation } = useProductStore(
    (state) => ({
      products: state.products,
      searchQuery: state.searchQuery,
      isLoading: state.isLoading,
      setLoading: state.setLoading,
      setProducts: state.setProducts,
      setSearchQuery: state.setSearchQuery,
      setUserLocation: state.setUserLocation,
    }),
  );
  const [error, setError] = useState<string | null>(null);

  const runSearch = useCallback(
    async (query: string) => {
      setSearchQuery(query);

      if (!location) {
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await productService.search({ search: query, ...location });
        setProducts(response);
        router.setParams({ query });
      } catch (searchError) {
        setError(extractErrorMessage(searchError, 'Unable to load nearby products right now.'));
      } finally {
        setLoading(false);
      }
    },
    [location, setLoading, setProducts, setSearchQuery],
  );

  useEffect(() => {
    if (location) {
      setUserLocation(location);
      void runSearch(searchQuery);
    }
  }, [location, runSearch, searchQuery, setUserLocation]);

  if (locationLoading && products.length === 0) {
    return <LoadingSpinner fullScreen label="Finding nearby products..." />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Find products near you</Text>
        <Text style={styles.subtitle}>Search the marketplace and make offers when you find a match.</Text>
      </View>
      <ProductSearchBar value={searchQuery} onSearch={runSearch} />
      {locationError ? <Text style={styles.message}>{locationError}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {isLoading ? <LoadingSpinner label="Searching products..." /> : <ProductList products={products} />}
      <Pressable style={styles.fab} onPress={() => router.push('/(customer)/image-search')}>
        <Text style={styles.fabText}>📷</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 14,
    padding: 16,
  },
  header: {
    gap: 6,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
  },
  message: {
    color: colors.textSecondary,
  },
  error: {
    color: colors.danger,
  },
  fab: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    bottom: 24,
    elevation: 4,
    height: 56,
    justifyContent: 'center',
    position: 'absolute',
    right: 24,
    width: 56,
  },
  fabText: {
    color: colors.surface,
    fontSize: 24,
  },
});
