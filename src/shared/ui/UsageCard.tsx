import { memo, useMemo } from 'react';
import { Gauge } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { UsageReport } from '../../features/weather/hooks/types';
import { styles } from '../../styles/common';
import { formatQuota, formatDate } from '../../utils/formatters';
import { Metric } from './Metric';

interface UsageCardProps {
  usage: UsageReport;
}

/**
 * Usage statistics card showing API quota consumption and plan details.
 * Optimized with React.memo and useMemo to prevent unnecessary re-renders.
 *
 * @param usage - Usage report containing API request counts, AI usage, and plan details
 *
 * @performance Optimized with:
 * - React.memo for component memoization
 * - useMemo for expensive quota calculations
 * - Memoized child components (Metric)
 */
export const UsageCard = memo<UsageCardProps>(({ usage }) => {
  // Memoize usage calculations to prevent recalculation on every render
  const usageMetrics = useMemo(
    () => ({
      plan: usage.plan ?? 'Unknown',
      requests: formatQuota(usage.requestsUsed, usage.requestsLimit),
      aiQuota: formatQuota(usage.aiUsed, usage.aiLimit),
      periodEnd: usage.periodEnd ? formatDate(usage.periodEnd) : null,
    }),
    [usage.plan, usage.requestsUsed, usage.requestsLimit, usage.aiUsed, usage.aiLimit, usage.periodEnd],
  );

  // Memoize icon to prevent unnecessary re-renders
  const gaugeIcon = useMemo(() => <Gauge color="#0f766e" size={18} />, []);

  return (
    <View style={styles.panel} accessible accessibilityLabel="Account usage statistics">
      <View style={styles.panelTitleRow}>
        {gaugeIcon}
        <Text style={styles.panelTitle}>Account usage</Text>
      </View>
      <View style={styles.usageGrid}>
        <Metric label="Plan" value={usageMetrics.plan} />
        <Metric label="Requests" value={usageMetrics.requests} />
        <Metric label="AI quota" value={usageMetrics.aiQuota} />
      </View>
      {usageMetrics.periodEnd ? (
        <Text style={styles.helperText}>Resets or period ends {usageMetrics.periodEnd}</Text>
      ) : null}
    </View>
  );
});

UsageCard.displayName = 'UsageCard';
