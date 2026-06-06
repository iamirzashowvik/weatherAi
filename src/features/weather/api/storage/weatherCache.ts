import AsyncStorage from '@react-native-async-storage/async-storage';
import { WeatherReport } from '../../hooks/types';

const WEATHER_CACHE_KEY = 'weather_ai_last_report_v2';

/**
 * Caches weather report data to persistent storage for offline access.
 * Used for offline fallback and reducing API calls.
 *
 * @param report - Complete weather report to cache
 * @throws {Error} When storage operation fails
 *
 * @example
 * await cacheWeatherReport(weatherData);
 */
export async function cacheWeatherReport(report: WeatherReport): Promise<void> {
  await AsyncStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(report));
}

/**
 * Retrieves cached weather report from persistent storage.
 * Returns null if no cache exists or if cache is corrupted.
 *
 * @returns Cached weather report or null if not available/invalid
 *
 * @example
 * const cached = await getCachedWeatherReport();
 * if (cached) {
 *   console.log('Using cached weather data');
 * }
 */
export async function getCachedWeatherReport(): Promise<WeatherReport | null> {
  const value = await AsyncStorage.getItem(WEATHER_CACHE_KEY);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as WeatherReport;
  } catch {
    // Clear corrupted cache
    await AsyncStorage.removeItem(WEATHER_CACHE_KEY);
    return null;
  }
}
