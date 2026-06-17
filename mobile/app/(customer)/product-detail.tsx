import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Image, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { colors } from '@/constants/colors';
import { offerService } from '@/services/offer.service';
import { extractErrorMessage } from '@/services/api';
import { useProductStore } from '@/store/product.store';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDistance } from '@/utils/formatDistance';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { products, selectedProduct, setSelectedProduct } = useProductStore((state) => ({
    products: state.products,
    selectedProduct: state.selectedProduct,
    setSelectedProduct: state.setSelectedProduct,
  }));
  const [modalVisible, setModalVisible] = useState(false);
  const [offerPrice, setOfferPrice] = useState('');
  const [loading, setLoading] = useState(false);

  const product = useMemo(() => {
    const found = selectedProduct?.id === Number(id)
      ? selectedProduct
      : products.find((item) => item.id === Number(id)) ?? null;

    setSelectedProduct(found);
    return found;
  }, [id, products, selectedProduct, setSelectedProduct]);

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text style={styles.placeholder}>Product details will appear here once you select an item.</Text>
      </View>
    );
  }

  const handleMakeOffer = async () => {
    setLoading(true);

    try {
      await offerService.makeOffer({ product_id: product.id, offer_price: Number(offerPrice) });
      setModalVisible(false);
      setOfferPrice('');
      Alert.alert('Offer sent', 'Your offer has been submitted to the vendor.');
    } catch (error) {
      Alert.alert('Unable to submit offer', extractErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.gallery}>
          {product.images.map((image) => (
            <Image key={image} source={{ uri: image || 'https://placehold.co/320x220/png' }} style={styles.image} />
          ))}
        </View>
      </ScrollView>

      <Card>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>{formatCurrency(Number(product.price))}</Text>
        <Text style={styles.detail}>Category: {product.category}</Text>
        {product.distance ? <Text style={styles.detail}>{formatDistance(Number(product.distance))}</Text> : null}
        <Text style={styles.description}>{product.description}</Text>
        <Text style={styles.detail}>Vendor: {product.vendor?.name ?? 'LocalBid vendor'}</Text>
        <Button title="Make an Offer" onPress={() => setModalVisible(true)} />
      </Card>

      <Modal animationType="slide" transparent visible={modalVisible}>
        <View style={styles.modalBackdrop}>
          <Card>
            <Text style={styles.modalTitle}>Make an offer</Text>
            <Input
              label="Offer price"
              value={offerPrice}
              onChangeText={setOfferPrice}
              keyboardType="numeric"
              placeholder="120.00"
            />
            <View style={styles.modalActions}>
              <Button title="Cancel" variant="outline" onPress={() => setModalVisible(false)} />
              <Button title="Submit" onPress={handleMakeOffer} loading={loading} />
            </View>
          </Card>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
  },
  gallery: {
    flexDirection: 'row',
    gap: 12,
  },
  image: {
    backgroundColor: colors.border,
    borderRadius: 16,
    height: 220,
    width: 320,
  },
  name: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  price: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
  },
  detail: {
    color: colors.textSecondary,
    marginBottom: 8,
  },
  description: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  modalBackdrop: {
    backgroundColor: 'rgba(17, 24, 39, 0.55)',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  centered: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  placeholder: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
