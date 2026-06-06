import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { MedicineRecord } from '../../lib/db/medicines';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

interface QuickDoseButtonProps {
  medicine: MedicineRecord;
  onDoseTaken: (quantity: number) => void;
}

export default function QuickDoseButton({
  medicine,
  onDoseTaken,
}: QuickDoseButtonProps): React.JSX.Element {
  const doseQty = medicine.default_dose_quantity ?? 1;
  const unit = medicine.dosage_unit ?? 'unit';
  const isEmpty = medicine.remaining_quantity !== null && medicine.remaining_quantity <= 0;

  async function handlePress(): Promise<void> {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDoseTaken(doseQty);
  }

  return (
    <TouchableOpacity
      style={[styles.button, isEmpty && styles.buttonDisabled]}
      onPress={handlePress}
      disabled={isEmpty}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={isEmpty ? `${medicine.name} is out of stock` : `Took ${doseQty} ${unit}`}
      accessibilityHint={isEmpty ? undefined : `Logs a dose of ${doseQty} ${unit} for ${medicine.name}`}
      accessibilityState={{ disabled: isEmpty }}
    >
      <Text style={[styles.buttonText, isEmpty && styles.buttonTextDisabled]}>
        {isEmpty ? 'Out of stock' : `Took ${doseQty} ${unit}`}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: Colors.border,
  },
  buttonText: {
    color: Colors.surface,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  buttonTextDisabled: {
    color: Colors.textSecondary,
  },
});
