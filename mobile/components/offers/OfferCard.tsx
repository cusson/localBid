import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OfferStatusBadge } from '@/components/offers/OfferStatusBadge';
import { Card } from '@/components/ui/Card';
import { colors } from '@/constants/colors';
import { useOfferTimer } from '@/hooks/useOfferTimer';
import type { Offer } from '@/types';
import { formatCurrency } from '@/utils/formatCurrency';

interface OfferCardProps {
  offer: Offer;
}

export const OfferCard = ({ offer }: OfferCardProps) => {
  const { timeRemaining } = useOfferTimer(offer.expires_at);

  return (
    <Pressable onPress={() => router.push(`/offer/${offer.id}`)}>
      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>{offer.product?.name ?? 'Offer'}</Text>
          <OfferStatusBadge status={offer.status} />
        </View>
        <Text style={styles.amount}>Offer: {formatCurrency(Number(offer.offer_price))}</Text>
        {offer.counter_price ? (
          <Text style={styles.detail}>Counter: {formatCurrency(Number(offer.counter_price))}</Text>
        ) : null}
        {offer.status === 'accepted' && timeRemaining ? <Text style={styles.detail}>{timeRemaining}</Text> : null}
      </Card>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    color: colors.text,
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    marginRight: 12,
  },
  amount: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  detail: {
    color: colors.textSecondary,
    marginTop: 6,
  },
});
