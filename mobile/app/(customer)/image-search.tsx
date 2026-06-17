import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ImageSearchPreview } from '@/components/ImageSearchPreview';
import { ProductList } from '@/components/products/ProductList';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { useImageSearch } from '@/hooks/useImageSearch';
import { useLocation } from '@/hooks/useLocation';

export default function ImageSearchScreen() {
  const { location } = useLocation();
  const { selectedImage, pickImage, takePhoto, upload, result, loading, error, remainingSearches, hasSubscription } = useImageSearch();

  const expiresAt = useMemo(() => new Date(Date.now() + 5 * 60 * 1000).toISOString(), [selectedImage]);
  const remainingLabel = Number.isFinite(remainingSearches) ? String(remainingSearches) : 'Unlimited';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Search by image</Text>
        <Badge text={`Remaining: ${remainingLabel}`} variant={hasSubscription ? 'success' : 'info'} />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {!hasSubscription && remainingSearches <= 0 ? (
        <Card>
          <Text style={styles.upgradeTitle}>You have used all free searches for today.</Text>
          <Text style={styles.upgradeText}>Upgrade your subscription to unlock unlimited image searches.</Text>
          <Button title="View subscription" onPress={() => router.push('/(customer)/subscription')} />
        </Card>
      ) : null}

      <View style={styles.actions}>
        <Button title="Take Photo" onPress={takePhoto} variant="secondary" />
        <Button title="Choose from Gallery" onPress={pickImage} variant="outline" />
      </View>

      {selectedImage ? (
        <ImageSearchPreview imageUri={selectedImage} expiresAt={result?.expiresAt ?? expiresAt} loading={loading} onSearch={() => void upload(location)} />
      ) : null}

      {loading && !result ? <LoadingSpinner label="Searching similar products..." /> : null}
      {result ? <ProductList products={result.products} emptyTitle="No matches found" emptyDescription="Try another image or angle for better results." /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
    paddingBottom: 120,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  actions: {
    gap: 12,
  },
  error: {
    color: colors.danger,
  },
  upgradeTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  upgradeText: {
    color: colors.textSecondary,
    marginBottom: 14,
  },
});
