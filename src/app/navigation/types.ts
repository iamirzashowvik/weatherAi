/**
 * Navigation types for React Navigation setup
 */
export type RootStackParamList = {
  Splash: undefined;
  GPS: {
    onComplete?: () => void;
  };
  Dashboard: undefined;
};

export type NavigationScreen = keyof RootStackParamList;
