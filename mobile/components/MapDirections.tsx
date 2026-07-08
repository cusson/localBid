import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { Card } from '@/components/ui/Card';
import { colors } from '@/constants/colors';
import type { LocationCoords } from '@/types';

interface MapDirectionsProps {
  origin?: LocationCoords | null;
  destination: LocationCoords;
}

export const MapDirections = ({ origin, destination }: MapDirectionsProps) => {
  const latitudeDelta = Math.max(Math.abs((origin?.lat ?? destination.lat) - destination.lat), 0.02);
  const longitudeDelta = Math.max(Math.abs((origin?.lng ?? destination.lng) - destination.lng), 0.02);

  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.title}>Directions</Text>
        <Pressable
          onPress={() =>
            Linking.openURL(
              `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}` +
                (origin ? `&origin=${origin.lat},${origin.lng}` : ''),
            )
          }>
          <Text style={styles.link}>Open in Google Maps</Text>
        </Pressable>
      </View>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: destination.lat,
          longitude: destination.lng,
          latitudeDelta,
          longitudeDelta,
        }}
        showsUserLocation>
        {origin ? <Marker coordinate={{ latitude: origin.lat, longitude: origin.lng }} title="You" /> : null}
        <Marker coordinate={{ latitude: destination.lat, longitude: destination.lng }} title="Vendor" />
        {origin ? (
          <Polyline
            coordinates={[
              { latitude: origin.lat, longitude: origin.lng },
              { latitude: destination.lat, longitude: destination.lng },
            ]}
            strokeColor={colors.primary}
            strokeWidth={4}
          />
        ) : null}
      </MapView>
    </Card>
  );
};

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  link: {
    color: colors.primary,
    fontWeight: '600',
  },
  map: {
    borderRadius: 12,
    height: 220,
    overflow: 'hidden',
  },
});
