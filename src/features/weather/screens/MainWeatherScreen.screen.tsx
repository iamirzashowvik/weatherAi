import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { CloudSun, LocateFixed } from 'lucide-react-native';
import { useMemo } from 'react';
import { useWeatherDashboard } from '@/features/weather/hooks/useWeatherDashboard';
import { styles } from '@/styles/common';
import { WeatherCard } from '@/features/weather/components/WeatherCard';
import { UsageCard } from '@/shared/ui/UsageCard';
import { SegmentedControl } from '@/shared/ui/SegmentedControl';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/app/navigation/types';

type MainWeatherScreenProps = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

export function MainWeatherScreen({
  navigation,
}: MainWeatherScreenProps) {
  const dashboard = useWeatherDashboard();
  const report = dashboard.weatherQuery.data ?? dashboard.cachedReport;
  const showingCache = !dashboard.weatherQuery.data && Boolean(dashboard.cachedReport);
  const unitSymbol = dashboard.units === 'metric' ? 'C' : 'F';
  const weatherError =
    dashboard.weatherQuery.error instanceof Error ? dashboard.weatherQuery.error.message : null;
  const selectedLocation = dashboard.selectedLocation;

  const locationSubtitle = useMemo(
    () =>
      selectedLocation
        ? `${selectedLocation.label} · ${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lon.toFixed(4)}`
        : 'GPS location required',
    [selectedLocation],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={dashboard.weatherQuery.isFetching}
            onRefresh={() => dashboard.weatherQuery.refetch()}
            tintColor="#0f766e"
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.brandIcon}>
            <CloudSun color="#f97316" size={30} />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>Weather-AI field companion</Text>
            <Text style={styles.title}>Live Weather</Text>
            <Text style={styles.subtitle}>{locationSubtitle}</Text>
          </View>
          <Pressable
            style={styles.locateButton}
            onPress={() => navigation.navigate('GPS')}
            accessibilityRole="button"
            accessibilityLabel="Get GPS location"
            accessibilityHint="Navigate to GPS location settings"
          >
            <LocateFixed color="#ffffff" size={21} />
          </Pressable>
        </View>

        <View style={styles.commandPanel}>
          <View style={styles.commandCopy}>
            <Text style={styles.commandTitle}>Ready for field conditions</Text>
            <Text style={styles.commandText}>
              Live conditions, 7-day forecast, quota visibility, and offline fallback from the latest
              successful sync.
            </Text>
          </View>
          <SegmentedControl
            value={dashboard.units}
            options={[
              { label: 'C', value: 'metric' },
              { label: 'F', value: 'imperial' },
            ]}
            onChange={(value) => dashboard.setUnits(value)}
          />
        </View>

        {dashboard.weatherQuery.isLoading ? (
          <View style={styles.loadingPanel}>
            <ActivityIndicator color="#0f766e" />
            <Text style={styles.loadingText}>Syncing Weather-AI forecast...</Text>
          </View>
        ) : null}

        {report ? (
          <WeatherCard
            report={report}
            unitSymbol={unitSymbol}
            showingCache={showingCache}
            isFetching={dashboard.weatherQuery.isFetching}
            onRefresh={() => dashboard.weatherQuery.refetch()}
          />
        ) : null}

        {!selectedLocation && !report ? (
          <View style={styles.errorPanel}>
            <Text style={styles.errorTitle}>Location required</Text>
            <Text style={styles.errorText}>
              Capture your GPS location to load a precise Weather-AI forecast.
            </Text>
            <Pressable
              style={styles.gpsDoneButton}
              onPress={() => navigation.navigate('GPS')}
              accessibilityRole="button"
              accessibilityLabel="Get GPS location"
              accessibilityHint="Open GPS location capture screen to enable weather data"
            >
              <Text style={styles.gpsDoneText}>Get GPS location</Text>
            </Pressable>
          </View>
        ) : null}

        {weatherError && !report ? (
          <View style={styles.errorPanel}>
            <Text style={styles.errorTitle}>Weather request failed</Text>
            <Text style={styles.errorText}>{weatherError}</Text>
          </View>
        ) : null}

        {dashboard.usageQuery.data ? <UsageCard usage={dashboard.usageQuery.data} /> : null}

        {dashboard.usageQuery.error instanceof Error ? (
          <Text style={styles.helperText}>
            Usage endpoint did not respond: {dashboard.usageQuery.error.message}
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
