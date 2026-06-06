import { memo, useMemo, useCallback } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { CloudSun, Droplets, Wind, RefreshCw, Database } from 'lucide-react-native';
import { WeatherReport } from '@/features/weather/hooks/types';
import { styles } from '@/styles/common';
import { formatTemp, formatDateTime, formatPercent, formatSpeed } from '@/utils/formatters';
import { ForecastRow } from './ForecastRow';
import { Metric } from '@/shared/ui/Metric';

interface WeatherCardProps {
  report: WeatherReport;
  unitSymbol: string;
  showingCache: boolean;
  isFetching: boolean;
  onRefresh: () => void;
}

/**
 * Main weather display card showing current conditions, metrics, and 7-day forecast.
 * Optimized with React.memo and useMemo to prevent unnecessary re-renders.
 *
 * @param report - Complete weather report including current conditions and forecast
 * @param unitSymbol - Temperature unit symbol ('C' or 'F')
 * @param showingCache - Whether data is from cache (true) or live API (false)
 * @param isFetching - Whether new data is currently being fetched
 * @param onRefresh - Callback function to refresh weather data
 *
 * @performance Optimized with:
 * - React.memo for component memoization
 * - useMemo for expensive calculations
 * - useCallback for stable function references
 * - Memoized child components (ForecastRow, Metric)
 */
export const WeatherCard = memo<WeatherCardProps>(({
  isFetching,
  onRefresh,
  report,
  showingCache,
  unitSymbol,
}) => {
  // Memoize current weather calculations to prevent recalculation on every render
  const currentWeather = useMemo(
    () => ({
      temperature: formatTemp(report.current.temperature, unitSymbol),
      condition: report.current.condition ?? 'Conditions unavailable',
      feelsLike: formatTemp(report.current.feelsLike, unitSymbol),
      humidity: formatPercent(report.current.humidity),
      windSpeed: formatSpeed(report.current.windSpeed),
    }),
    [report.current.temperature, report.current.condition, report.current.feelsLike, report.current.humidity, report.current.windSpeed, unitSymbol],
  );

  // Memoize timestamp formatting
  const formattedTimestamp = useMemo(
    () => ({
      source: showingCache ? 'Offline cache' : 'Live',
      time: formatDateTime(report.fetchedAt),
    }),
    [showingCache, report.fetchedAt],
  );

  // Stable callback reference to prevent child re-renders
  const handleRefresh = useCallback(() => {
    onRefresh();
  }, [onRefresh]);

  // Memoize weather icons to prevent unnecessary re-renders
  const weatherIcons = useMemo(
    () => ({
      humidity: <Droplets color="#0891b2" size={18} />,
      wind: <Wind color="#475569" size={18} />,
      cache: <Database color="#7c3aed" size={18} />,
    }),
    [],
  );

  return (
    <View style={styles.weatherPanel}>
      <View style={styles.weatherTopRow}>
        <View>
          <Text style={styles.locationName}>{report.locationName}</Text>
          <Text style={styles.timestamp}>
            {formattedTimestamp.source} · {formattedTimestamp.time}
          </Text>
        </View>
        <Pressable
          style={styles.refreshButton}
          onPress={handleRefresh}
          accessibilityRole="button"
          accessibilityLabel="Refresh weather data"
          accessibilityHint={isFetching ? 'Refreshing weather data' : 'Double tap to refresh'}
        >
          {isFetching ? (
            <ActivityIndicator color="#0f766e" size="small" />
          ) : (
            <RefreshCw color="#0f766e" size={18} />
          )}
        </Pressable>
      </View>

      <View style={styles.currentRow}>
        <Text style={styles.temperature}>{currentWeather.temperature}</Text>
        <View style={styles.conditionBox}>
          <Text style={styles.condition}>{currentWeather.condition}</Text>
          <Text style={styles.feelsLike}>Feels like {currentWeather.feelsLike}</Text>
        </View>
      </View>

      <View style={styles.metricGrid}>
        <Metric icon={weatherIcons.humidity} label="Humidity" value={currentWeather.humidity} />
        <Metric icon={weatherIcons.wind} label="Wind" value={currentWeather.windSpeed} />
        <Metric icon={weatherIcons.cache} label="Cache" value={showingCache ? 'Used' : 'Updated'} />
      </View>

      {report.summary ? (
        <View style={styles.summaryBox}>
          <Text style={styles.summaryLabel}>AI Summary</Text>
          <Text style={styles.summaryText}>{report.summary}</Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>7-day forecast</Text>
      <View style={styles.forecastList}>
        {report.forecast.length ? (
          report.forecast.map((day) => <ForecastRow key={day.date} day={day} unitSymbol={unitSymbol} />)
        ) : (
          <Text style={styles.helperText}>
            Forecast rows were not present in the response, but the raw response is cached.
          </Text>
        )}
      </View>
    </View>
  );
});

WeatherCard.displayName = 'WeatherCard';
