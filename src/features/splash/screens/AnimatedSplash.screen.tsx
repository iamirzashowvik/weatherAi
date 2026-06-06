import { StatusBar } from 'expo-status-bar';
import LottieView from 'lottie-react-native';
import { SafeAreaView, Text, View } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';
import { styles } from '../../../styles/common';
import { weatherPulseAnimation } from '../../../constants/animation';

export function AnimatedSplash() {
  return (
    <SafeAreaView style={styles.splash}>
      <StatusBar style="light" />
      <View style={styles.splashAnimationWrap}>
        <LottieView autoPlay loop source={weatherPulseAnimation} style={styles.splashAnimation} />
      </View>
      <Text style={styles.splashTitle}>Weather-AI</Text>
      <Text style={styles.splashSubtitle}>Live climate intelligence for the field</Text>
      <View style={styles.splashPill}>
        <ShieldCheck color="#bbf7d0" size={16} />
        <Text style={styles.splashPillText}>Secure weather client</Text>
      </View>
    </SafeAreaView>
  );
}
