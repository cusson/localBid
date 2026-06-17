import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { OfferCard } from '@/components/offers/OfferCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { offerService } from '@/services/offer.service';
import { extractErrorMessage } from '@/services/api';
import { useOfferStore } from '@/store/offer.store';

export default function CustomerOffersScreen() {
  const { offers, setOffers } = useOfferStore((state) => ({ offers: state.offers, setOffers: state.setOffers }));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOffers = async () => {
      setLoading(true);

      try {
        setOffers(await offerService.getOffers());
      } catch (offersError) {
        setError(extractErrorMessage(offersError, 'Unable to load your offers right now.'));
      } finally {
        setLoading(false);
      }
    };

    void loadOffers();
  }, [setOffers]);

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
        ListEmptyComponent={<EmptyState title="No offers yet" description="When you make an offer it will appear here." />}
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
