import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { colors } from '@/constants/colors';
import { useLocation } from '@/hooks/useLocation';
import { extractErrorMessage } from '@/services/api';
import { productService } from '@/services/product.service';
import type { ProductCategory } from '@/types';

const CATEGORIES: ProductCategory[] = ['automotive', 'electronics', 'furniture', 'clothing', 'other'];

export default function AddProductScreen() {
  const { location } = useLocation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<ProductCategory>('automotive');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async () => {
    if (!location) {
      Alert.alert('Location required', 'Enable location access so buyers can find this product nearby.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('category', category);
      formData.append('lat', String(location.lat));
      formData.append('lng', String(location.lng));
      images.forEach((uri, index) => {
        formData.append('images[]', {
          uri,
          name: `product-${index}.jpg`,
          type: 'image/jpeg',
        } as unknown as Blob);
      });

      await productService.create(formData);
      Alert.alert('Product created', 'Your listing is now live.');
      router.replace('/(vendor)/my-products');
    } catch (error) {
      Alert.alert('Unable to create product', extractErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <View style={styles.form}>
          <Input label="Name" value={name} onChangeText={setName} placeholder="Brake pads" />
          <Input label="Description" value={description} onChangeText={setDescription} multiline placeholder="Describe your product" />
          <Input label="Price" value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="149.99" />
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
          <Button title="Pick Images" variant="outline" onPress={pickImages} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.previewRow}>
              {images.map((image) => (
                <Image key={image} source={{ uri: image }} style={styles.previewImage} />
              ))}
            </View>
          </ScrollView>
          <Button title="Create Product" onPress={handleSubmit} loading={loading} />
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
