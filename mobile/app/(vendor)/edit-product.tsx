import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { useLocation } from '@/hooks/useLocation';
import { extractErrorMessage } from '@/services/api';
import { productService } from '@/services/product.service';
import { useAuthStore } from '@/store/auth.store';
import type { Product, ProductCategory } from '@/types';

const CATEGORIES: ProductCategory[] = ['automotive', 'electronics', 'furniture', 'clothing', 'other'];

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const user = useAuthStore((state) => state.user);
  const { location } = useLocation();
  const [product, setProduct] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<ProductCategory>('automotive');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      const products = await productService.search({});
      const found = products.find((item) => item.id === Number(id) && item.vendor_id === user?.id) ?? null;
      setProduct(found);
      setName(found?.name ?? '');
      setDescription(found?.description ?? '');
      setPrice(found ? String(found.price) : '');
      setCategory(found?.category ?? 'automotive');
      setImages(found?.images ?? []);
      setLoading(false);
    };

    void loadProduct();
  }, [id, user?.id]);

  const pickImages = async () => {
    const selection = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 5,
    });

    if (!selection.canceled) {
      setImages(selection.assets.map((asset) => asset.uri));
    }
  };

  const coordinates = useMemo(() => location ?? (product ? { lat: product.lat, lng: product.lng } : null), [location, product]);

  const handleSave = async () => {
    if (!product || !coordinates) {
      Alert.alert('Unable to update', 'A product location is required before saving changes.');
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('category', category);
      formData.append('lat', String(coordinates.lat));
      formData.append('lng', String(coordinates.lng));
      images.filter((uri) => !uri.startsWith('http')).forEach((uri, index) => {
        formData.append('images[]', {
          uri,
          name: `product-${index}.jpg`,
          type: 'image/jpeg',
        } as unknown as Blob);
      });

      await productService.update(product.id, formData);
      Alert.alert('Product updated', 'Your changes have been saved.');
      router.replace('/(vendor)/my-products');
    } catch (error) {
      Alert.alert('Unable to update product', extractErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading product..." />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <View style={styles.form}>
          <Input label="Name" value={name} onChangeText={setName} />
          <Input label="Description" value={description} onChangeText={setDescription} multiline />
          <Input label="Price" value={price} onChangeText={setPrice} keyboardType="numeric" />
          <Text style={styles.label}>Category</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((option) => (
              <Button
                key={option}
                title={option}
                variant={category === option ? 'primary' : 'outline'}
                onPress={() => setCategory(option)}
              />
            ))}
          </View>
          <Button title="Replace Images" variant="outline" onPress={pickImages} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.previewRow}>
              {images.map((image) => (
                <Image key={image} source={{ uri: image }} style={styles.previewImage} />
              ))}
            </View>
          </ScrollView>
          <Button title="Save Changes" onPress={handleSave} loading={saving} />
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
    paddingBottom: 120,
  },
  form: {
    gap: 14,
  },
  label: {
    color: colors.text,
    fontWeight: '700',
  },
  categoryGrid: {
    gap: 10,
  },
  previewRow: {
    flexDirection: 'row',
    gap: 10,
  },
  previewImage: {
    borderRadius: 12,
    height: 84,
    width: 84,
  },
});
