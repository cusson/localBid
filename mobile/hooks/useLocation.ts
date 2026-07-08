import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';

import type { LocationCoords } from '@/types';

export const useLocation = () => {
  const [location, setLocation] = useState<LocationCoords | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setError('Location permission is required to show nearby products.');
        setLoading(false);
        return null;
      }

      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const coords = {
        lat: current.coords.latitude,
        lng: current.coords.longitude,
      };

      setLocation(coords);
      setLoading(false);
      return coords;
    } catch {
      setError('Unable to determine your location right now.');
      setLoading(false);
      return null;
    }
  }, []);

  useEffect(() => {
    void requestPermission();
  }, [requestPermission]);

  return { location, loading, error, requestPermission };
};
