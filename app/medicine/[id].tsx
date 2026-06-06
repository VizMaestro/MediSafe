import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlatformIcon from '../../components/ui/PlatformIcon';
import ExpiryBadge from '../../components/ui/ExpiryBadge';
import QuantityIndicator from '../../components/medicine/QuantityIndicator';
import QuickDoseButton from '../../components/medicine/QuickDoseButton';
import DoseLog from '../../components/medicine/DoseLog';
import { getMedicineById, deleteMedicine, MedicineRecord } from '../../lib/db/medicines';
import { logDose, getDoseLogs, undoDose, DoseLogRecord } from '../../lib/db/doseLogs';
import { useAppStore } from '../../store/appStore';
import { useMedicineStore } from '../../store/medicineStore';
import { rescheduleAllNotifications } from '../../lib/notifications/scheduler';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

export default function MedicineDetailScreen(): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const lastDoseLogId = useAppStore((s) => s.lastDoseLogId);
  const lastDoseLogTimestamp = useAppStore((s) => s.lastDoseLogTimestamp);
  const setLastDoseLog = useAppStore((s) => s.setLastDoseLog);
  const clearLastDoseLog = useAppStore((s) => s.clearLastDoseLog);
  const updateMedicineInStore = useMedicineStore((s) => s.updateMedicine);
  const removeMedicineFromStore = useMedicineStore((s) => s.removeMedicine);

  const [medicine, setMedicine] = useState<MedicineRecord | null>(null);
  const [doseLogs, setDoseLogs] = useState<DoseLogRecord[]>([]);
  const [customDose, setCustomDose] = useState('');

  const canUndo =
    lastDoseLogId !== null &&
    lastDoseLogTimestamp !== null &&
    Date.now() - lastDoseLogTimestamp < 60000;

  const loadData = useCallback(async (): Promise<void> => {
    if (id === undefined) return;
    try {
      const [med, logs] = await Promise.all([
        getMedicineById(id),
        getDoseLogs(id, 5),
      ]);
      setMedicine(med);
      setDoseLogs(logs);
    } catch (error) {
      console.error('Failed to load medicine detail:', error);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleQuickDose(quantity: number): Promise<void> {
    if (medicine === null) return;
    try {
      const log = await logDose({
        medicine_id: medicine.id,
        family_member_id: medicine.family_member_id ?? undefined,
        quantity_taken: quantity,
      });
      setLastDoseLog(log.id, log.taken_at);
      await loadData();
      await rescheduleAllNotifications();
      updateMedicineInStore(medicine.id, {
        remaining_quantity: (medicine.remaining_quantity ?? 0) - quantity,
      });
    } catch (error) {
      console.error('Failed to log dose:', error);
    }
  }

  async function handleCustomDose(): Promise<void> {
    const qty = parseFloat(customDose);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Invalid dose', 'Please enter a valid quantity.');
      return;
    }
    setCustomDose('');
    await handleQuickDose(qty);
  }

  async function handleUndoDose(): Promise<void> {
    if (lastDoseLogId === null || medicine === null) return;
    const log = doseLogs.find((l) => l.id === lastDoseLogId);
    const qty = log?.quantity_taken ?? 0;
    try {
      await undoDose(lastDoseLogId, medicine.id, qty);
      clearLastDoseLog();
      await loadData();
      updateMedicineInStore(medicine.id, {
        remaining_quantity: (medicine.remaining_quantity ?? 0) + qty,
      });
    } catch (error) {
      console.error('Failed to undo dose:', error);
    }
  }

  function handleEdit(): void {
    router.push(`/medicine/add`);
  }

  function handleDelete(): void {
    if (medicine === null) return;
    Alert.alert(
      'Delete medicine',
      `Delete ${medicine.name}? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMedicine(medicine.id);
              removeMedicineFromStore(medicine.id);
              await rescheduleAllNotifications();
              router.back();
            } catch (error) {
              console.error('Failed to delete medicine:', error);
            }
          },
        },
      ],
    );
  }

  function getDaysUntilExpiry(): number | null {
    if (medicine?.expiry_date === null || medicine?.expiry_date === undefined) return null;
    const expiry = new Date(medicine.expiry_date);
    const diffDays = Math.ceil((expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  if (medicine === null) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const daysUntilExpiry = getDaysUntilExpiry();
  const remaining = medicine.remaining_quantity ?? 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.navBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <PlatformIcon name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>{medicine.name}</Text>
        <View style={styles.navActions}>
          <TouchableOpacity
            onPress={handleEdit}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Edit medicine"
            accessibilityHint="Opens the add medicine form to edit this entry"
          >
            <PlatformIcon name="edit" size={20} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Delete medicine"
            accessibilityHint="Permanently deletes this medicine"
          >
            <PlatformIcon name="delete" size={20} color={Colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {medicine.photo_uri !== null && (
          <Image
            source={{ uri: medicine.photo_uri }}
            style={styles.photo}
            accessible={true}
            accessibilityLabel={`Photo of ${medicine.name}`}
          />
        )}

        <View style={styles.card}>
          <Text style={styles.medicineName}>{medicine.name}</Text>
          {medicine.form !== null && (
            <Text style={styles.medicineForm}>{medicine.form}</Text>
          )}
          {medicine.purpose !== null && (
            <Text style={styles.purpose}>{medicine.purpose}</Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Expiry</Text>
          <ExpiryBadge expiryDate={medicine.expiry_date} />
          {daysUntilExpiry !== null && (
            <Text style={styles.expiryCountdown}>
              {daysUntilExpiry > 0
                ? `${daysUntilExpiry} days remaining`
                : `Expired ${Math.abs(daysUntilExpiry)} days ago`}
            </Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Stock</Text>
          <QuantityIndicator
            form={medicine.form}
            remaining={medicine.remaining_quantity}
            total={medicine.total_quantity}
            unit={medicine.dosage_unit}
            defaultDose={medicine.default_dose_quantity}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Log a dose</Text>
          <QuickDoseButton medicine={medicine} onDoseTaken={handleQuickDose} />

          <View style={styles.customDoseRow}>
            <TextInput
              style={styles.customDoseInput}
              value={customDose}
              onChangeText={setCustomDose}
              keyboardType="decimal-pad"
              placeholder="Custom quantity"
              placeholderTextColor={Colors.textSecondary}
              accessibilityLabel="Custom dose quantity"
              accessibilityHint="Enter a custom dose amount then tap Log"
            />
            <TouchableOpacity
              style={styles.customDoseButton}
              onPress={handleCustomDose}
              accessibilityRole="button"
              accessibilityLabel={`Log custom dose for ${medicine.name}`}
            >
              <Text style={styles.customDoseButtonText}>Log</Text>
            </TouchableOpacity>
          </View>

          {canUndo && (
            <TouchableOpacity
              style={styles.undoButton}
              onPress={handleUndoDose}
              accessibilityRole="button"
              accessibilityLabel="Undo last dose"
              accessibilityHint="Reverses the most recently logged dose. Available for 60 seconds after logging"
            >
              <PlatformIcon name="arrow-back" size={18} color={Colors.warning} />
              <Text style={styles.undoText}>Undo last dose</Text>
            </TouchableOpacity>
          )}
        </View>

        <View
          style={styles.card}
          accessibilityLabel={`${medicine.name}, ${remaining} remaining`}
        >
          <DoseLog doseLog={doseLogs} />
        </View>

        {medicine.notes !== null && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Notes</Text>
            <Text style={styles.notesText}>{medicine.notes}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: Spacing.xs,
    marginRight: Spacing.sm,
  },
  navTitle: {
    flex: 1,
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  navActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  iconButton: {
    padding: Spacing.xs,
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  photo: {
    width: '100%',
    height: 200,
    borderRadius: BorderRadius.lg,
    resizeMode: 'cover',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
  },
  medicineName: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  medicineForm: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
  purpose: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  expiryCountdown: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  customDoseRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  customDoseInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  customDoseButton: {
    backgroundColor: Colors.textSecondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  customDoseButtonText: {
    color: Colors.surface,
    fontWeight: '600',
    fontSize: FontSize.md,
  },
  undoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  undoText: {
    fontSize: FontSize.md,
    color: Colors.warning,
    fontWeight: '600',
  },
  notesText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
});
