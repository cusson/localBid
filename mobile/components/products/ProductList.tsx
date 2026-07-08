import { FlatList, StyleSheet } from 'react-native';

import { EmptyState } from '@/components/ui/EmptyState';
import { ProductCard } from '@/components/products/ProductCard';
import type { Product } from '@/types';

interface ProductListProps {
  products: Product[];
  emptyTitle?: string;
  emptyDescription?: string;
}

export const ProductList = ({
  products,
  emptyTitle = 'No products found',
  emptyDescription = 'Try a different search or update your location and try again.',
}: ProductListProps) => (
  <FlatList
    contentContainerStyle={products.length === 0 ? styles.emptyContainer : styles.list}
    data={products}
    keyExtractor={(item) => String(item.id)}
    ListEmptyComponent={<EmptyState title={emptyTitle} description={emptyDescription} />}
    renderItem={({ item }) => <ProductCard product={item} />}
    showsVerticalScrollIndicator={false}
  />
);

const styles = StyleSheet.create({
  list: {
    gap: 12,
    paddingBottom: 120,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 120,
  },
});
