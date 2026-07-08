import { Image, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { colors } from '@/constants/colors';
import { useOfferTimer } from '@/hooks/useOfferTimer';

interface ImageSearchPreviewProps {
  imageUri: string;
  expiresAt: string;
  loading?: boolean;
  onSearch: () => void;
}

export const ImageSearchPreview = ({ imageUri, expiresAt, loading = false, onSearch }: ImageSearchPreviewProps) => {
  const { timeRemaining } = useOfferTimer(expiresAt);

  return (
    <Card>
      <View>
        <Image source={{ uri: imageUri }} style={styles.image} />
        <View style={styles.overlay}>
          <Text style={styles.overlayText}>{timeRemaining}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Button title="Search" onPress={onSearch} loading={loading} />
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  image: {
    borderRadius: 16,
    height: 220,
    width: '100%',
  },
  overlay: {
    backgroundColor: 'rgba(17, 24, 39, 0.72)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    position: 'absolute',
    right: 12,
    top: 12,
  },
  overlayText: {
    color: colors.surface,
    fontWeight: '700',
  },
  actions: {
    marginTop: 16,
  },
});
