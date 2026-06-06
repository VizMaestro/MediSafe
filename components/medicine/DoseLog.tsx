import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { DoseLogRecord } from '../../lib/db/doseLogs';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

interface DoseLogProps {
  doseLog: DoseLogRecord[];
}

function getRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;

  return new Date(timestamp).toLocaleDateString('en-IN');
}

export default function DoseLog({ doseLog }: DoseLogProps): React.JSX.Element {
  const entries = doseLog.slice(0, 5);

  if (entries.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No doses recorded yet</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Recent doses</Text>
      {entries.map((entry) => (
        <View key={entry.id} style={styles.entry}>
          <View style={styles.dot} />
          <View style={styles.entryContent}>
            <Text style={styles.quantity}>{entry.quantity_taken} taken</Text>
            <Text style={styles.time}>{getRelativeTime(entry.taken_at)}</Text>
          </View>
          {entry.notes !== null && <Text style={styles.notes}>{entry.notes}</Text>}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  heading: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    gap: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  entryContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantity: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  time: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  notes: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  empty: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
});
