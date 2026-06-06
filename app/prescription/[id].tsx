import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlatformIcon from '../../components/ui/PlatformIcon';
import { getPrescriptionById, deletePrescription, PrescriptionRecord } from '../../lib/db/prescriptions';
import { getMedicines, MedicineRecord } from '../../lib/db/medicines';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

export default function PrescriptionDetailScreen(): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [prescription, setPrescription] = useState<PrescriptionRecord | null>(null);
  const [medicines, setMedicines] = useState<MedicineRecord[]>([]);

  const loadData = useCallback(async (): Promise<void> => {
    if (id === undefined) return;
    try {
      const [pres, allMeds] = await Promise.all([
        getPrescriptionById(id),
        getMedicines(),
      ]);
      setPrescription(pres);
      setMedicines(allMeds.filter((m) => m.prescription_id === id));
    } catch (error) {
      console.error('Failed to load prescription detail:', error);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleDelete(): void {
    if (prescription === null) return;
    Alert.alert(
      'Delete prescription',
      'This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePrescription(prescription.id);
              router.back();
            } catch (error) {
              console.error('Failed to delete prescription:', error);
            }
          },
        },
      ],
    );
  }

  if (prescription === null) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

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
        <Text style={styles.navTitle}>Prescription</Text>
        <TouchableOpacity
          onPress={handleDelete}
          style={styles.deleteButton}
          accessibilityRole="button"
          accessibilityLabel="Delete prescription"
          accessibilityHint="Permanently deletes this prescription"
        >
          <PlatformIcon name="delete" size={20} color={Colors.danger} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {prescription.photo_uri !== null && (
          <Image
            source={{ uri: prescription.photo_uri }}
            style={styles.photo}
            resizeMode="cover"
            accessible={true}
            accessibilityLabel={`Prescription photo from ${prescription.doctor_name ?? 'unknown doctor'}`}
          />
        )}

        <View style={styles.card}>
          {prescription.doctor_name !== null && (
            <View style={styles.detailRow}>
              <PlatformIcon name="person" size={18} color={Colors.primary} />
              <Text style={styles.detailLabel}>Doctor:</Text>
              <Text style={styles.detailValue}>{prescription.doctor_name}</Text>
            </View>
          )}
          {prescription.date !== null && (
            <View style={styles.detailRow}>
              <PlatformIcon name="calendar" size={18} color={Colors.primary} />
              <Text style={styles.detailLabel}>Date:</Text>
              <Text style={styles.detailValue}>
                {new Date(prescription.date).toLocaleDateString('en-IN')}
              </Text>
            </View>
          )}
          {prescription.notes !== null && (
            <View style={styles.notesSection}>
              <Text style={styles.notesLabel}>Notes</Text>
              <Text style={styles.notesText}>{prescription.notes}</Text>
            </View>
          )}
        </View>

        {medicines.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Linked medicines</Text>
            {medicines.map((med) => (
              <TouchableOpacity
                key={med.id}
                style={styles.medicineRow}
                onPress={() => router.push(`/medicine/${med.id}`)}
                accessibilityRole="button"
                accessibilityLabel={med.name}
                accessibilityHint="Opens medicine details"
              >
                <PlatformIcon name="medical-bag" size={18} color={Colors.primary} />
                <Text style={styles.medicineName}>{med.name}</Text>
                <PlatformIcon name="chevron-right" size={16} color={Colors.textSecondary} />
              </TouchableOpacity>
            ))}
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
  deleteButton: {
    padding: Spacing.xs,
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  photo: {
    width: '100%',
    height: 220,
    borderRadius: BorderRadius.lg,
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
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  detailLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    flex: 1,
  },
  notesSection: {
    gap: Spacing.xs,
    paddingTop: Spacing.xs,
  },
  notesLabel: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  notesText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  medicineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  medicineName: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
});
