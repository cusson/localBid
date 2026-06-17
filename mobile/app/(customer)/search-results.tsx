import { StyleSheet, Text, View } from 'react-native';

import { ProductList } from '@/components/products/ProductList';
import { ProductSearchBar } from '@/components/products/ProductSearchBar';
import { colors } from '@/constants/colors';
import { productService } from '@/services/product.service';
import { extractErrorMessage } from '@/services/api';
import { useProductStore } from '@/store/product.store';

export default function SearchResultsScreen() {
  const { products, searchQuery, userLocation, setProducts, setSearchQuery } = useProductStore((state) => ({
    products: state.products,
    searchQuery: state.searchQuery,
    userLocation: state.userLocation,
    setProducts: state.setProducts,
    setSearchQuery: state.setSearchQuery,
  }));

  const handleSearch = async (query: string) => {
    setSearchQuery(query);

    try {
      const response = await productService.search({ search: query, ...userLocation });
      setProducts(response);
    } catch (error) {
      console.warn(extractErrorMessage(error));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search results</Text>
      <ProductSearchBar value={searchQuery} onSearch={handleSearch} />
      <ProductList products={products} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 12,
    padding: 16,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
});
