import { ReactNode, memo } from 'react';
import { View, Text } from 'react-native';
import { styles } from '../../styles/common';

interface MetricProps {
  icon?: ReactNode;
  label: string;
  value: string;
}

/**
 * Reusable metric display component for showing key-value pairs with optional icon.
 * Optimized with React.memo to prevent unnecessary re-renders when props haven't changed.
 *
 * @param icon - Optional React node to display as icon (e.g., weather icons)
 * @param label - Label text for the metric (e.g., "Humidity", "Wind")
 * @param value - The metric value to display (e.g., "65%", "12 km/h")
 */
export const Metric = memo<MetricProps>(({ icon, label, value }) => {
  return (
    <View style={styles.metric}>
      {icon}
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
});

Metric.displayName = 'Metric';
