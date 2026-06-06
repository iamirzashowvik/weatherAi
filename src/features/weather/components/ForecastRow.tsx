import { memo, useMemo } from 'react';
import { Text, View } from 'react-native';
import { ForecastDay } from '@/features/weather/hooks/types';
import { styles } from '@/styles/common';
import { formatTemp, formatDate, formatWeekday, formatPercent } from '@/utils/formatters';

interface ForecastRowProps {
  day: ForecastDay;
  unitSymbol: string;
}

/**
 * Individual forecast day row component displaying date, conditions, and temperature range.
 * Optimized with React.memo and useMemo to prevent unnecessary recalculations.
 *
 * @param day - Forecast day data including temperatures, conditions, and precipitation chance
 * @param unitSymbol - Temperature unit symbol ('C' or 'F') for display
 *
 * @performance Optimized with useMemo for temperature range calculations
 */
export const ForecastRow = memo<ForecastRowProps>(({ day, unitSymbol }) => {
  // Memoize temperature range calculation to prevent recalculation on every render
  const temperatureRange = useMemo(() => {
    const primaryTemp = day.avgTemp ?? day.maxTemp ?? day.minTemp;
    const range =
      day.minTemp !== undefined || day.maxTemp !== undefined
        ? `${formatTemp(day.minTemp, unitSymbol)} / ${formatTemp(day.maxTemp, unitSymbol)}`
        : formatTemp(primaryTemp, unitSymbol);
    return range;
  }, [day.avgTemp, day.maxTemp, day.minTemp, day.minTemp, day.maxTemp, unitSymbol]);

  // Memoize date formatting to prevent recalculation
  const formattedDate = useMemo(
    () => ({
      weekday: formatWeekday(day.date),
      date: formatDate(day.date),
      precipitation: formatPercent(day.precipitationChance),
    }),
    [day.date, day.precipitationChance],
  );

  return (
    <View style={styles.forecastRow}>
      <View style={styles.forecastDateBlock}>
        <Text style={styles.forecastDay}>{formattedDate.weekday}</Text>
        <Text style={styles.forecastDate}>{formattedDate.date}</Text>
      </View>
      <View style={styles.forecastMiddle}>
        <Text style={styles.forecastCondition}>{day.condition ?? 'Forecast'}</Text>
        <Text style={styles.forecastRain}>Rain chance {formattedDate.precipitation}</Text>
      </View>
      <Text style={styles.forecastTemp}>{temperatureRange}</Text>
    </View>
  );
});

ForecastRow.displayName = 'ForecastRow';
