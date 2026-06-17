import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { ProductCard } from '@/components/products/ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { productService } from '@/services/product.service';
import { extractErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { Product } from '@/types';

export default function VendorProductsScreen() {
  const user = useAuthStore((state) => state.user);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    setLoading(true);

    try {
      const response = await productService.search({});
      setProducts(response.filter((product) => product.vendor_id === user?.id));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, [user?.id]);

  const handleDelete = async (id: number) => {
    try {
      await productService.remove(id);
      await loadProducts();
      Alert.alert('Product deleted', 'The listing has been removed.');
    } catch (error) {
      Alert.alert('Delete failed', extractErrorMessage(error));
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading products..." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={products.length === 0 ? styles.empty : styles.list}
        data={products}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<EmptyState title="No products yet" description="Add your first product to start receiving offers." />}
        renderItem={({ item }) => (
          <View style={styles.productRow}>
            <ProductCard product={item} />
            <View style={styles.inlineActions}>
              <Pressable onPress={() => router.push({ pathname: '/(vendor)/edit-product', params: { id: String(item.id) } })}>
                <Text style={styles.actionText}>Edit</Text>
              </Pressable>
              <Pressable onPress={() => void handleDelete(item.id)}>
                <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
      <Pressable style={styles.fab} onPress={() => router.push('/(vendor)/add-product')}>
        <Text style={styles.fabText}>＋</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  list: {
    gap: 12,
    paddingBottom: 120,
  },
  empty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  productRow: {
    gap: 8,
  },
  inlineActions: {
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'flex-end',
    paddingHorizontal: 8,
  },
  actionText: {
    color: colors.primary,
    fontWeight: '700',
  },
  deleteText: {
    color: colors.danger,
  },
  fab: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    bottom: 24,
    height: 56,
    justifyContent: 'center',
    position: 'absolute',
    right: 24,
    width: 56,
  },
  fabText: {
    color: colors.surface,
    fontSize: 28,
    fontWeight: '700',
  },
});
