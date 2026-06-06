import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

interface QuantityIndicatorProps {
  form: string | null;
  remaining: number | null;
  total: number | null;
  unit: string | null;
  defaultDose?: number | null;
}

const DOT_MAX_COUNT = 20;

function isLiquidForm(form: string | null): boolean {
  return form === 'syrup' || form === 'drops';
}

export default function QuantityIndicator({
  form,
  remaining,
  total,
  unit,
  defaultDose,
}: QuantityIndicatorProps): React.JSX.Element {
  const ratio =
    remaining !== null && total !== null && total > 0
      ? Math.max(0, Math.min(1, remaining / total))
      : 0;

  const isLow = ratio <= 0.2 && ratio > 0;
  const isEmpty = remaining !== null && remaining <= 0;
  const unitLabel = unit ?? 'units';

  // Use RN built-in Animated — Reanimated causes HostFunction crash in Expo Go
  const fillAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fillAnim, {
      toValue: ratio,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [ratio, fillAnim]);

  const bottleFillHeight = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const fillColor = isEmpty
    ? Colors.inventoryRed
    : isLow
    ? Colors.inventoryAmber
    : Colors.inventoryGreen;

  if (remaining === null || total === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.unknownText}>Quantity unknown</Text>
      </View>
    );
  }

  if (isLiquidForm(form)) {
    const estimatedDoses =
      defaultDose && defaultDose > 0 ? Math.floor(remaining / defaultDose) : null;

    return (
      <View style={styles.container}>
        <View style={styles.liquidRow}>
          <View style={styles.bottle}>
            <Animated.View
              style={[styles.bottleFill, { height: bottleFillHeight, backgroundColor: fillColor }]}
            />
          </View>
          <View style={styles.liquidTextBlock}>
            <Text style={styles.quantityText}>
              {remaining} / {total} {unitLabel}
            </Text>
            {estimatedDoses !== null && (
              <Text style={styles.dosesText}>
                ~{estimatedDoses} doses left at {defaultDose} {unitLabel} each
              </Text>
            )}
            {isEmpty && (
              <View style={styles.emptyBadge}><Text style={styles.emptyText}>Out of stock</Text></View>
            )}
            {!isEmpty && isLow && (
              <View style={styles.lowBadge}><Text style={styles.lowText}>Running low</Text></View>
            )}
          </View>
        </View>
      </View>
    );
  }

  if (total <= DOT_MAX_COUNT) {
    const dots = Array.from({ length: Math.round(total) }, (_, i) => i < (remaining ?? 0));
    return (
      <View style={styles.container}>
        <View style={styles.dotsRow}>
          {dots.map((filled, idx) => (
            <View
              key={idx}
              style={[styles.dot, { backgroundColor: filled ? fillColor : Colors.border }]}
            />
          ))}
        </View>
        <Text style={styles.quantityText}>
          {remaining} of {total} {unitLabel}
          {defaultDose ? ' · ' + defaultDose + ' per dose' : ''}
        </Text>
        {isEmpty && (
          <View style={styles.emptyBadge}><Text style={styles.emptyText}>Out of stock</Text></View>
        )}
        {!isEmpty && isLow && (
          <View style={styles.lowBadge}><Text style={styles.lowText}>Running low</Text></View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.progressBarBg}>
        <View
          style={[
            styles.progressBarFill,
            { width: (ratio * 100) + '%', backgroundColor: fillColor },
          ]}
        />
      </View>
      <Text style={styles.quantityText}>
        {remaining} of {total} {unitLabel}
        {defaultDose ? ' · ' + defaultDose + ' per dose' : ''}
      </Text>
      {isEmpty && (
        <View style={styles.emptyBadge}><Text style={styles.emptyText}>Out of stock</Text></View>
      )}
      {!isEmpty && isLow && (
        <View style={styles.lowBadge}><Text style={styles.lowText}>Running low</Text></View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.xs },
  liquidRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  bottle: {
    width: 24,
    height: 56,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  bottleFill: { width: '100%' },
  liquidTextBlock: { flex: 1, gap: Spacing.xs },
  dotsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  progressBarBg: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.round,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', borderRadius: BorderRadius.round },
  quantityText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  dosesText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  lowBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
    alignSelf: 'flex-start',
  },
  lowText: { fontSize: FontSize.xs, color: Colors.inventoryAmber, fontWeight: '600' },
  emptyBadge: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
    alignSelf: 'flex-start',
  },
  emptyText: { fontSize: FontSize.xs, color: Colors.inventoryRed, fontWeight: '600' },
  unknownText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontStyle: 'italic' },
});
