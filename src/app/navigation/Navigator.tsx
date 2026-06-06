import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AnimatedSplash } from '@/features/splash/screens/AnimatedSplash.screen';
import { GpsScreen } from '@/features/gps/screens/GpsScreen.screen';
import { MainWeatherScreen } from '@/features/weather/screens/MainWeatherScreen.screen';
import { RootStackParamList } from './types';
import { GPS_ONBOARDING_KEY } from '@/constants/storageKeys';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Main navigation component with proper React Navigation setup
 * Handles screen routing, splash screen logic, and GPS onboarding flow
 */
export function Navigator() {
  const [isReady, setIsReady] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check GPS onboarding status
        const onboardingStatus = await AsyncStorage.getItem(GPS_ONBOARDING_KEY);
        setHasCompletedOnboarding(onboardingStatus === 'true');
      } catch (error) {
        console.error('Failed to check onboarding status:', error);
      } finally {
        setIsReady(true);
      }
    };

    initializeApp();

    // Splash screen timer
    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 2100);

    return () => clearTimeout(splashTimer);
  }, []);

  if (!isReady) {
    return <AnimatedSplash />;
  }

  // Determine initial route based on onboarding status
  const initialRouteName: keyof RootStackParamList = hasCompletedOnboarding ? 'Dashboard' : 'GPS';

  return (
    <NavigationContainer>
      <Stack.Navigator
        id="MainNavigator"
        initialRouteName={initialRouteName}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="Splash"
          component={AnimatedSplash}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="GPS"
          component={GpsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Dashboard"
          component={MainWeatherScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
