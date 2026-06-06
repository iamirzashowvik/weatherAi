import { StatusBar } from 'expo-status-bar';
import LottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { LocateFixed, Navigation as NavIcon } from 'lucide-react-native';
import { useEffect } from 'react';
import { useWeatherDashboard } from '@/features/weather/hooks/useWeatherDashboard';
import { styles } from '@/styles/common';
import { weatherPulseAnimation } from '@/constants/animation';
import { GPS_ONBOARDING_KEY } from '@/constants/storageKeys';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/app/navigation/types';

type GpsScreenProps = NativeStackScreenProps<RootStackParamList, 'GPS'>;

export function GpsScreen({ navigation }: GpsScreenProps) {
  const dashboard = useWeatherDashboard();
  const selectedLocation = dashboard.selectedLocation;

  useEffect(() => {
    if (dashboard.locationMutation.isSuccess && selectedLocation) {
      // Save onboarding completion and navigate to dashboard
      AsyncStorage.setItem(GPS_ONBOARDING_KEY, 'true');
      navigation.replace('Dashboard');
    }
  }, [dashboard.locationMutation.isSuccess, selectedLocation, navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.gpsContent}>
        {selectedLocation ? (
          <View style={styles.gpsTopRow}>
            <Pressable
              style={styles.backButton}
              onPress={() => navigation.replace('Dashboard')}
              accessibilityRole="button"
              accessibilityLabel="Back to dashboard"
              accessibilityHint="Return to main weather dashboard"
            >
              <Text style={styles.backButtonText}>Back to dashboard</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.gpsHero}>
          <LottieView autoPlay loop source={weatherPulseAnimation} style={styles.gpsAnimation} />
          <Text style={styles.gpsEyebrow}>GPS weather sync</Text>
          <Text style={styles.gpsTitle}>Use your current location</Text>
          <Text style={styles.gpsText}>
            Capture device coordinates once, then the dashboard will refresh Weather-AI conditions and
            forecast for that exact field location.
          </Text>
        </View>

        <View style={styles.gpsPanel}>
          <View style={styles.gpsTargetRow}>
            <LocateFixed color="#0f766e" size={20} />
            <View style={styles.gpsTargetCopy}>
              <Text style={styles.gpsTargetLabel}>Active target</Text>
              <Text style={styles.gpsTargetValue}>{selectedLocation?.label ?? 'No GPS location yet'}</Text>
              <Text style={styles.gpsTargetMeta}>
                {selectedLocation
                  ? `${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lon.toFixed(4)}`
                  : 'Permission and device coordinates are required.'}
              </Text>
            </View>
          </View>

          {dashboard.locationError ? <Text style={styles.errorText}>{dashboard.locationError}</Text> : null}

          <Pressable
            style={styles.gpsPrimaryButton}
            onPress={() => dashboard.locationMutation.mutate()}
            accessibilityRole="button"
            accessibilityLabel={dashboard.locationMutation.isPending ? "Getting GPS location..." : "Get GPS location"}
            accessibilityHint={dashboard.locationMutation.isPending ? "Fetching current GPS coordinates" : "Capture current GPS coordinates for weather data"}
            accessibilityState={{ busy: dashboard.locationMutation.isPending }}
          >
            {dashboard.locationMutation.isPending ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <NavIcon color="#ffffff" size={20} />
            )}
            <Text style={styles.gpsPrimaryText}>
              {dashboard.locationMutation.isPending ? 'Getting GPS location...' : 'Get GPS location'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
