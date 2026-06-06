import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import PlatformIcon from '../ui/PlatformIcon';
import { AppIconName } from '../ui/PlatformIcon.types';
import { MedicineRecord } from '../../lib/db/medicines';
import ExpiryBadge from '../ui/ExpiryBadge';
import QuantityIndicator from './QuantityIndicator';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

interface MedicineCardProps {
  medicine: MedicineRecord;
  onPress: () => void;
}

function getFormIcon(_form: string | null): AppIconName {
  return 'medical-bag';
}

export default function MedicineCard({ medicine, onPress }: MedicineCardProps): React.JSX.Element {
  const formIcon = getFormIcon(medicine.form);
  const remaining = medicine.remaining_quantity ?? 0;
  const total = medicine.total_quantity;
  const remainingLabel = total !== null
    ? `${remaining} of ${total} remaining`
    : `${remaining} remaining`;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`${medicine.name}, ${remainingLabel}`}
      accessibilityHint="Opens medicine details"
    >
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <PlatformIcon name={formIcon} size={22} color={Colors.primary} />
        </View>
        <View style={styles.titleArea}>
          <Text style={styles.name} numberOfLines={1}>{medicine.name}</Text>
          {medicine.form !== null && (
            <Text style={styles.form}>{medicine.form}</Text>
          )}
        </View>
      </View>

      <View style={styles.indicators}>
        <ExpiryBadge expiryDate={medicine.expiry_date} />
        <QuantityIndicator
          form={medicine.form}
          remaining={medicine.remaining_quantity}
          total={medicine.total_quantity}
          unit={medicine.dosage_unit}
          defaultDose={medicine.default_dose_quantity}
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleArea: {
    flex: 1,
  },
  name: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  form: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
    marginTop: 2,
  },
  indicators: {
    gap: Spacing.xs,
  },
});
