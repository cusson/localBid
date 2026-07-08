import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import type { Product } from '@/types';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDistance } from '@/utils/formatDistance';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => (
  <Pressable
    onPress={() => {
      router.push({ pathname: '/(customer)/product-detail', params: { id: String(product.id) } });
    }}>
    <Card>
      <View style={styles.row}>
        <Image
          source={{ uri: product.images[0] || 'https://placehold.co/160x160/png' }}
          style={styles.image}
        />
        <View style={styles.content}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>{formatCurrency(Number(product.price))}</Text>
          <Badge text={product.category} variant="info" />
          {product.distance ? <Text style={styles.distance}>{formatDistance(Number(product.distance))}</Text> : null}
        </View>
      </View>
    </Card>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  image: {
    backgroundColor: colors.border,
    borderRadius: 12,
    height: 96,
    width: 96,
  },
  content: {
    flex: 1,
    gap: 8,
  },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  price: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  distance: {
    color: colors.textSecondary,
    fontSize: 13,
  },
});
