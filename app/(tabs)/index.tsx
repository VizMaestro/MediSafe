import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlatformIcon from '../../components/ui/PlatformIcon';
import FamilyAvatar from '../../components/ui/FamilyAvatar';
import MedicineCard from '../../components/medicine/MedicineCard';
import { useFamilyStore } from '../../store/familyStore';
import { useMedicineStore } from '../../store/medicineStore';
import { useAppStore } from '../../store/appStore';
import { getFamilies } from '../../lib/db/families';
import { getMedicines } from '../../lib/db/medicines';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { MedicineRecord } from '../../lib/db/medicines';

export default function HomeScreen(): React.JSX.Element {
  const router = useRouter();
  const isDbReady = useAppStore((s) => s.isDbReady);
  const families = useFamilyStore((s) => s.families);
  const selectedFamilyId = useFamilyStore((s) => s.selectedFamilyId);
  const setFamilies = useFamilyStore((s) => s.setFamilies);
  const setSelectedFamily = useFamilyStore((s) => s.setSelectedFamily);
  const medicines = useMedicineStore((s) => s.medicines);
  const setMedicines = useMedicineStore((s) => s.setMedicines);

  const loadData = useCallback(async (): Promise<void> => {
    if (!isDbReady) return;
    try {
      const [familyList, medicineList] = await Promise.all([
        getFamilies(),
        getMedicines(selectedFamilyId ?? undefined),
      ]);
      setFamilies(familyList);
      setMedicines(medicineList);

      if (selectedFamilyId === null && familyList.length > 0) {
        setSelectedFamily(familyList[0].id);
      }
    } catch (error) {
      console.error('Failed to load home data:', error);
    }
  }, [isDbReady, selectedFamilyId, setFamilies, setMedicines, setSelectedFamily]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleFamilySelect(id: string): Promise<void> {
    setSelectedFamily(id);
    try {
      const medicineList = await getMedicines(id);
      setMedicines(medicineList);
    } catch (error) {
      console.error('Failed to load medicines for family:', error);
    }
  }

  function handleMedicinePress(id: string): void {
    router.push(`/medicine/${id}`);
  }

  function handleAddMedicine(): void {
    router.push('/medicine/add');
  }

  function handleManageFamilies(): void {
    router.push('/family');
  }

  const selectedFamily = families.find((f) => f.id === selectedFamilyId);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.appTitle}>MediSafe</Text>
        <TouchableOpacity
          onPress={handleManageFamilies}
          style={styles.familyButton}
          accessibilityRole="button"
          accessibilityLabel="Manage family members"
          accessibilityHint="Opens the family members management screen"
        >
          <PlatformIcon name="people" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {families.length > 0 && (
        <View style={styles.familyRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.familyScroll}>
            {families.map((member) => (
              <TouchableOpacity
                key={member.id}
                style={styles.familyItem}
                onPress={() => handleFamilySelect(member.id)}
                accessibilityRole="tab"
                accessibilityLabel={`${member.name} tab`}
                accessibilityState={{ selected: member.id === selectedFamilyId }}
              >
                <FamilyAvatar
                  name={member.name}
                  color={member.avatar_color ?? Colors.avatar[0]}
                  size={48}
                  isSelected={member.id === selectedFamilyId}
                />
                <Text style={[
                  styles.familyName,
                  member.id === selectedFamilyId && styles.familyNameSelected,
                ]} numberOfLines={1}>
                  {member.name.split(' ')[0]}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {selectedFamily !== undefined && (
        <Text style={styles.sectionTitle}>
          {selectedFamily.name}&apos;s medicines ({medicines.length})
        </Text>
      )}

      {medicines.length === 0 ? (
        <View style={styles.emptyState}>
          <PlatformIcon name="medical-bag" size={64} color={Colors.border} />
          <Text style={styles.emptyTitle}>No medicines added yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap the + button to add medicines for {selectedFamily?.name ?? 'this family member'}
          </Text>
        </View>
      ) : (
        <FlatList<MedicineRecord>
          data={medicines}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MedicineCard
              medicine={item}
              onPress={() => handleMedicinePress(item.id)}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={handleAddMedicine}
        accessibilityRole="button"
        accessibilityLabel="Add new medicine"
        accessibilityHint="Opens the add medicine screen"
      >
        <PlatformIcon name="add" size={28} color={Colors.surface} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.xs,
  },
  appTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  familyButton: {
    padding: Spacing.xs,
  },
  familyRow: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  familyScroll: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    gap: Spacing.sm,
  },
  familyItem: {
    alignItems: 'center',
    gap: 2,
    width: 52,
  },
  familyName: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  familyNameSelected: {
    color: Colors.primary,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  emptySubtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
