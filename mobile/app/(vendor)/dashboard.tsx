import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { OfferCard } from '@/components/offers/OfferCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { offerService } from '@/services/offer.service';
import { productService } from '@/services/product.service';
import { subscriptionService } from '@/services/subscription.service';
import { useAuthStore } from '@/store/auth.store';
import type { Offer, Product, Subscription } from '@/types';

export default function VendorDashboardScreen() {
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);

      try {
        const [allProducts, allOffers, currentSubscription] = await Promise.all([
          productService.search({}),
          offerService.getOffers(),
          subscriptionService.getStatus(),
        ]);
        setProducts(allProducts.filter((product) => product.vendor_id === user?.id));
        setOffers(allOffers);
        setSubscription(currentSubscription);
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, [user?.id]);

  const pendingOffers = useMemo(() => offers.filter((offer) => offer.status === 'pending').length, [offers]);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading dashboard..." />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Vendor dashboard</Text>
      <View style={styles.summaryGrid}>
        <Card>
          <Text style={styles.summaryValue}>{products.length}</Text>
          <Text style={styles.summaryLabel}>Total products</Text>
        </Card>
        <Card>
          <Text style={styles.summaryValue}>{pendingOffers}</Text>
          <Text style={styles.summaryLabel}>Pending offers</Text>
        </Card>
        <Card>
          <Text style={styles.summaryValue}>{subscription?.active ? 'Active' : 'Inactive'}</Text>
          <Text style={styles.summaryLabel}>Subscription</Text>
        </Card>
      </View>
      <View style={styles.quickActions}>
        <Button title="Add Product" onPress={() => router.push('/(vendor)/add-product')} />
        <Button title="View Offers" variant="outline" onPress={() => router.push('/(vendor)/offers')} />
      </View>
      <Text style={styles.sectionTitle}>Recent offers</Text>
      <View style={styles.offerList}>
        {offers.slice(0, 5).map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
    paddingBottom: 120,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
  },
  summaryGrid: {
    gap: 12,
  },
  summaryValue: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '800',
  },
  summaryLabel: {
    color: colors.textSecondary,
    marginTop: 8,
  },
  quickActions: {
    gap: 12,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  offerList: {
    gap: 12,
  },
});
