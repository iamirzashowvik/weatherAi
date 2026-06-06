import { memo, useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles } from '../../styles/common';

interface SegmentedControlProps<T extends string> {
  value: T;
  options: { label: string; value: T }[];
  onChange: (value: T) => void;
}

/**
 * Segmented control component for toggling between options (e.g., metric/imperial units).
 * Optimized with React.memo and useCallback to prevent unnecessary re-renders.
 *
 * @param value - Currently selected value
 * @param options - Array of options with labels and values
 * @param onChange - Callback function when an option is selected
 *
 * @example
 * <SegmentedControl
 *   value="metric"
 *   options={[{ label: '°C', value: 'metric' }, { label: '°F', value: 'imperial' }]}
 *   onChange={(value) => setUnits(value)}
 * />
 */
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  // Stable callback reference to prevent child re-renders
  const handlePress = useCallback(
    (optionValue: T) => {
      onChange(optionValue);
    },
    [onChange],
  );

  return (
    <View style={styles.segmented}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          style={[styles.segment, option.value === value ? styles.segmentActive : null]}
          onPress={() => handlePress(option.value)}
          accessibilityRole="radio"
          accessibilityState={{ selected: option.value === value }}
          accessibilityLabel={`Switch to ${option.label}`}
        >
          <Text style={[styles.segmentText, option.value === value ? styles.segmentTextActive : null]}>
            {option.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

// Memoize to prevent re-renders when parent updates but props remain the same
export const MemoizedSegmentedControl = memo(SegmentedControl) as <T extends string>(
  props: SegmentedControlProps<T>,
) => React.ReactElement;
