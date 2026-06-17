import { useLocalSearchParams, router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { OfferStatusBadge } from '@/components/offers/OfferStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { useOfferTimer } from '@/hooks/useOfferTimer';
import { offerService } from '@/services/offer.service';
import { extractErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import { useOfferStore } from '@/store/offer.store';
import type { Offer } from '@/types';
import { formatCurrency } from '@/utils/formatCurrency';

export default function OfferDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const role = useAuthStore((state) => state.role);
  const { offers, setOffers, updateOffer } = useOfferStore((state) => ({
    offers: state.offers,
    setOffers: state.setOffers,
    updateOffer: state.updateOffer,
  }));
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [counterPrice, setCounterPrice] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOffers = async () => {
      setLoading(true);

      try {
        setOffers(await offerService.getOffers());
      } catch (offersError) {
        setError(extractErrorMessage(offersError, 'Unable to load this offer right now.'));
      } finally {
        setLoading(false);
      }
    };

    void loadOffers();
  }, [setOffers]);

  const offer = useMemo(() => offers.find((item) => item.id === Number(id)) ?? null, [id, offers]);
  const { timeRemaining } = useOfferTimer(offer?.expires_at);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading offer..." />;
  }

  if (!offer) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>We could not find that offer.</Text>
      </View>
    );
  }

  const execute = async (callback: () => Promise<Offer>) => {
    setSubmitting(true);

    try {
      const updatedOffer = await callback();
      updateOffer(updatedOffer.id, updatedOffer);
      Alert.alert('Offer updated', 'The offer status has been refreshed.');
    } catch (offerError) {
      const message = extractErrorMessage(offerError, 'Unable to update the offer right now.');
      setError(message);
      Alert.alert('Offer update failed', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <Text style={styles.title}>{offer.product?.name ?? 'Offer'}</Text>
        <OfferStatusBadge status={offer.status} />
        <Text style={styles.value}>Offer price: {formatCurrency(Number(offer.offer_price))}</Text>
        {offer.counter_price ? <Text style={styles.detail}>Counter price: {formatCurrency(Number(offer.counter_price))}</Text> : null}
        {timeRemaining ? <Text style={styles.detail}>{timeRemaining}</Text> : null}
        {role === 'vendor' ? <Text style={styles.detail}>Customer: {offer.customer?.name ?? 'Customer'}</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </Card>

      {role === 'customer' ? (
        <Card>
          <Text style={styles.sectionTitle}>Customer actions</Text>
          {offer.status === 'countered' ? (
            <Button title="Accept Counter" onPress={() => void execute(() => offerService.acceptOffer(offer.id))} loading={submitting} />
          ) : null}
          {offer.status === 'accepted' ? (
            <Button title="View Contact" onPress={() => router.push({ pathname: '/offer/contact', params: { id: String(offer.id) } })} />
          ) : null}
          {offer.status !== 'countered' && offer.status !== 'accepted' ? (
            <Text style={styles.detail}>You will be notified when the vendor responds.</Text>
          ) : null}
        </Card>
      ) : (
        <Card>
          <Text style={styles.sectionTitle}>Vendor actions</Text>
          <Input label="Counter price" value={counterPrice} onChangeText={setCounterPrice} keyboardType="numeric" placeholder="135.00" />
          <View style={styles.actions}>
            <Button
              title="Counter"
              variant="outline"
              onPress={() => void execute(() => offerService.counterOffer(offer.id, Number(counterPrice)))}
              loading={submitting}
            />
            <Button title="Accept" variant="secondary" onPress={() => void execute(() => offerService.acceptOffer(offer.id))} loading={submitting} />
            <Button title="Decline" variant="danger" onPress={() => void execute(() => offerService.declineOffer(offer.id))} loading={submitting} />
          </View>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
  },
  centered: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    color: colors.textSecondary,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 12,
  },
  value: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
  },
  detail: {
    color: colors.textSecondary,
    marginTop: 8,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  actions: {
    gap: 12,
    marginTop: 12,
  },
  error: {
    color: colors.danger,
    marginTop: 12,
  },
});
