import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { OfferCard } from '@/components/offers/OfferCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { offerService } from '@/services/offer.service';
import { extractErrorMessage } from '@/services/api';

import type { Offer } from '@/types';

export default function VendorOffersScreen() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOffers = async () => {
      setLoading(true);

      try {
        setOffers(await offerService.getOffers());
      } catch (offersError) {
        setError(extractErrorMessage(offersError, 'Unable to load offers right now.'));
      } finally {
        setLoading(false);
      }
    };

    void loadOffers();
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading offers..." />;
  }

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        contentContainerStyle={offers.length === 0 ? styles.empty : styles.list}
        data={offers}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<EmptyState title="No offers yet" description="Customer offers will appear here when they arrive." />}
        renderItem={({ item }) => <OfferCard offer={item} />}
      />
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
    paddingBottom: 100,
  },
  empty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  error: {
    color: colors.danger,
    marginBottom: 12,
  },
});
