import * as Linking from 'expo-linking';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { MapDirections } from '@/components/MapDirections';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { useLocation } from '@/hooks/useLocation';
import { useOfferTimer } from '@/hooks/useOfferTimer';
import { offerService } from '@/services/offer.service';
import { extractErrorMessage } from '@/services/api';
import { useOfferStore } from '@/store/offer.store';
import type { ContactDetails } from '@/types';

export default function OfferContactScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { location } = useLocation();
  const offers = useOfferStore((state) => state.offers);
  const [contact, setContact] = useState<ContactDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const offer = useMemo(() => offers.find((item) => item.id === Number(id)) ?? null, [id, offers]);
  const { timeRemaining } = useOfferTimer(offer?.expires_at);

  useEffect(() => {
    const loadContact = async () => {
      setLoading(true);

      try {
        setContact(await offerService.getContact(Number(id)));
      } catch (contactError) {
        setError(extractErrorMessage(contactError, 'Unable to load vendor contact details right now.'));
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      void loadContact();
    }
  }, [id]);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading contact details..." />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {contact ? (
        <>
          <Card>
            <Text style={styles.title}>{contact.vendorName ?? 'Vendor contact'}</Text>
            <Text style={styles.detail}>Phone: {contact.phone}</Text>
            {timeRemaining ? <Text style={styles.detail}>{timeRemaining}</Text> : null}
            <Button title="Call vendor" onPress={() => Linking.openURL(`tel:${contact.phone}`)} />
          </Card>
          <MapDirections origin={location} destination={{ lat: contact.lat, lng: contact.lng }} />
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
  },
  detail: {
    color: colors.textSecondary,
    marginBottom: 10,
  },
  error: {
    color: colors.danger,
  },
});
