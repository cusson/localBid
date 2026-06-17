import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect, useState } from 'react';

import { imageSearchService } from '@/services/imageSearch.service';
import { subscriptionService } from '@/services/subscription.service';
import type { ImageSearchResult, LocationCoords } from '@/types';

const SEARCH_USAGE_KEY = 'image_search_usage';
const DAILY_FREE_LIMIT = 3;

const getUsageKey = () => new Date().toISOString().slice(0, 10);

export const useImageSearch = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [result, setResult] = useState<ImageSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remainingSearches, setRemainingSearches] = useState(DAILY_FREE_LIMIT);
  const [hasSubscription, setHasSubscription] = useState(false);
  const [, requestMediaLibraryPermission] = ImagePicker.useMediaLibraryPermissions();

  const refreshAllowance = useCallback(async () => {
    try {
      const status = await subscriptionService.getStatus();
      setHasSubscription(status.active);

      if (status.active) {
        setRemainingSearches(Number.POSITIVE_INFINITY);
        return;
      }

      const stored = await SecureStore.getItemAsync(SEARCH_USAGE_KEY);
      const usage = stored ? JSON.parse(stored) as { date: string; count: number } : null;
      const today = getUsageKey();
      const count = usage?.date === today ? usage.count : 0;
      setRemainingSearches(Math.max(0, DAILY_FREE_LIMIT - count));
    } catch {
      setHasSubscription(false);
      setRemainingSearches(DAILY_FREE_LIMIT);
    }
  }, []);

  useEffect(() => {
    void refreshAllowance();
  }, [refreshAllowance]);

  const pickImage = useCallback(async () => {
    setError(null);
    await requestMediaLibraryPermission();
    const selection = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!selection.canceled) {
      setSelectedImage(selection.assets[0]?.uri ?? null);
      setResult(null);
    }
  }, [requestMediaLibraryPermission]);

  const takePhoto = useCallback(async () => {
    setError(null);

    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();

    if (cameraPermission.status !== 'granted') {
      setError('Camera access is required to take a product photo.');
      return;
    }

    const capture = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!capture.canceled) {
      setSelectedImage(capture.assets[0]?.uri ?? null);
      setResult(null);
    }
  }, []);

  const upload = useCallback(
    async (location?: LocationCoords | null) => {
      if (!selectedImage) {
        setError('Choose an image before starting a search.');
        return null;
      }

      if (!hasSubscription && remainingSearches <= 0) {
        setError('You have used all free image searches for today. Upgrade to continue.');
        return null;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await imageSearchService.search(selectedImage, location);
        setResult(response);

        if (!hasSubscription) {
          const today = getUsageKey();
          const currentCount = DAILY_FREE_LIMIT - remainingSearches;
          await SecureStore.setItemAsync(
            SEARCH_USAGE_KEY,
            JSON.stringify({ date: today, count: currentCount + 1 }),
          );
        }

        await refreshAllowance();
        return response;
      } catch (searchError) {
        setError(searchError instanceof Error ? searchError.message : 'Image search failed.');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [hasSubscription, refreshAllowance, remainingSearches, selectedImage],
  );

  return {
    selectedImage,
    pickImage,
    takePhoto,
    upload,
    result,
    loading,
    error,
    remainingSearches,
    hasSubscription,
  };
};
