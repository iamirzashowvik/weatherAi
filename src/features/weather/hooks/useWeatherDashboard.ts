import { useMutation, useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { fetchUsageReport, fetchWeatherReport } from '../api/api/weatherAiClient';
import { WEATHER_AI_API_KEY } from '../api/config/weatherAiConfig';
import { cacheWeatherReport, getCachedWeatherReport } from '../api/storage/weatherCache';
import { useAppStore } from '../../../state/appStore';

export function useWeatherDashboard() {
  const [locationError, setLocationError] = useState<string | null>(null);
  const {
    cachedReport,
    recentLocations,
    selectedLocation,
    setCachedReport,
    setRecentLocation,
    setSelectedLocation,
    setUnits,
    units,
  } = useAppStore();

  useEffect(() => {
    getCachedWeatherReport().then((report) => {
      setCachedReport(report);
      if (report?.coordinates) {
        setSelectedLocation(report.coordinates);
      }
    });
  }, [setCachedReport, setSelectedLocation]);

  const weatherQuery = useQuery({
    queryKey: ['weather', selectedLocation?.lat, selectedLocation?.lon, units],
    queryFn: () => {
      if (!selectedLocation) {
        throw new Error('GPS location is required before loading weather.');
      }

      return fetchWeatherReport({
        apiKey: WEATHER_AI_API_KEY,
        coordinates: selectedLocation,
        units,
        days: 7,
        includeAi: true,
      });
    },
    enabled: Boolean(selectedLocation),
    retry: 1,
  });

  useEffect(() => {
    if (weatherQuery.data) {
      setCachedReport(weatherQuery.data);
      cacheWeatherReport(weatherQuery.data);
    }
  }, [setCachedReport, weatherQuery.data]);

  const usageQuery = useQuery({
    queryKey: ['usage'],
    queryFn: () => fetchUsageReport(WEATHER_AI_API_KEY),
    retry: 1,
  });

  const locationMutation = useMutation({
    mutationFn: async () => {
      setLocationError(null);
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        throw new Error('Location permission is required for GPS weather.');
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        label: 'Current GPS Location',
        lat: Number(position.coords.latitude.toFixed(4)),
        lon: Number(position.coords.longitude.toFixed(4)),
      };
    },
    onSuccess: (location) => setRecentLocation(location),
    onError: (error) => setLocationError(error instanceof Error ? error.message : 'Could not read GPS location.'),
  });

  return {
    cachedReport,
    locationError,
    locationMutation,
    recentLocations,
    selectedLocation,
    setRecentLocation,
    setSelectedLocation,
    setUnits,
    units,
    usageQuery,
    weatherQuery,
  };
}
