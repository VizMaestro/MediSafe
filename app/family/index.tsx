import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlatformIcon from '../../components/ui/PlatformIcon';
import FamilyAvatar from '../../components/ui/FamilyAvatar';
import { getFamilies, createFamily, deleteFamily, FamilyRecord } from '../../lib/db/families';
import { getMedicines } from '../../lib/db/medicines';
import { useFamilyStore } from '../../store/familyStore';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

const COLOR_PRESETS = Colors.avatar as unknown as string[];

interface MemberWithCount extends FamilyRecord {
  medicineCount: number;
}

export default function FamilyScreen(): React.JSX.Element {
  const router = useRouter();
  const { setFamilies: setStoreFamilies, addFamily } = useFamilyStore();

  const [members, setMembers] = useState<MemberWithCount[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDob, setNewDob] = useState('');
  const [newColor, setNewColor] = useState(COLOR_PRESETS[0]);

  const loadMembers = useCallback(async (): Promise<void> => {
    try {
      const [families, allMeds] = await Promise.all([getFamilies(), getMedicines()]);

      const withCounts: MemberWithCount[] = families.map((f) => ({
        ...f,
        medicineCount: allMeds.filter((m) => m.family_member_id === f.id).length,
      }));
      setMembers(withCounts);
      setStoreFamilies(families);
    } catch (error) {
      console.error('Failed to load family members:', error);
    }
  }, [setStoreFamilies]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  async function handleAddMember(): Promise<void> {
    if (newName.trim().length === 0) {
      Alert.alert('Required', 'Please enter a name.');
      return;
    }

    try {
      const created = await createFamily({
        name: newName.trim(),
        dob: newDob.trim().length > 0 ? newDob.trim() : undefined,
        avatar_color: newColor,
      });
      addFamily(created);
      await loadMembers();
      setShowAddModal(false);
      setNewName('');
      setNewDob('');
      setNewColor(COLOR_PRESETS[0]);
    } catch (error) {
      console.error('Failed to add family member:', error);
      Alert.alert('Error', 'Failed to add family member.');
    }
  }

  function handleDelete(member: MemberWithCount): void {
    Alert.alert(
      'Remove family member',
      `Remove ${member.name}? Their medicines will remain.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteFamily(member.id);
              await loadMembers();
            } catch (error) {
              console.error('Failed to delete family member:', error);
            }
          },
        },
      ],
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
        <Text style={styles.navTitle}>Family Members</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
          accessibilityRole="button"
          accessibilityLabel="Add family member"
          accessibilityHint="Opens a form to add a new family member"
        >
          <PlatformIcon name="add" size={22} color={Colors.surface} />
        </TouchableOpacity>
      </View>

      <FlatList<MemberWithCount>
        data={members}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.memberCard}>
            <FamilyAvatar name={item.name} color={item.avatar_color ?? COLOR_PRESETS[0]} size={52} />
            <View style={styles.memberInfo}>
              <Text style={styles.memberName}>{item.name}</Text>
              {item.dob !== null && (
                <Text style={styles.memberDob}>DOB: {item.dob}</Text>
              )}
              <Text style={styles.medicineCount}>
                {item.medicineCount} medicine{item.medicineCount !== 1 ? 's' : ''}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => handleDelete(item)}
              style={styles.deleteButton}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${item.name}`}
              accessibilityHint="Removes this family member. Their medicines will remain."
            >
              <PlatformIcon name="delete" size={20} color={Colors.danger} />
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <PlatformIcon name="people" size={64} color={Colors.border} />
            <Text style={styles.emptyTitle}>No family members</Text>
            <Text style={styles.emptySubtitle}>Tap + to add someone</Text>
          </View>
        )}
      />

      <Modal visible={showAddModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAddModal(false)}>
        <SafeAreaView style={styles.modalContainer} edges={['top', 'bottom']}>
          <View style={styles.modalNavBar}>
            <TouchableOpacity
              onPress={() => setShowAddModal(false)}
              accessibilityRole="button"
              accessibilityLabel="Cancel adding family member"
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Family Member</Text>
            <TouchableOpacity
              onPress={handleAddMember}
              accessibilityRole="button"
              accessibilityLabel="Save new family member"
            >
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <View style={styles.avatarPreview}>
              <FamilyAvatar name={newName.length > 0 ? newName : '?'} color={newColor} size={72} />
            </View>

            <Text style={styles.fieldLabel}>Full name *</Text>
            <TextInput
              style={styles.input}
              value={newName}
              onChangeText={setNewName}
              placeholder="e.g. Grandma, Ravi"
              placeholderTextColor={Colors.textSecondary}
              autoFocus
              accessibilityLabel="Full name"
              accessibilityHint="Required. Enter the family member's name"
            />

            <Text style={styles.fieldLabel}>Date of birth (optional)</Text>
            <TextInput
              style={styles.input}
              value={newDob}
              onChangeText={setNewDob}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={Colors.textSecondary}
              keyboardType="numbers-and-punctuation"
              accessibilityLabel="Date of birth in YYYY-MM-DD format"
            />

            <Text style={styles.fieldLabel}>Avatar color</Text>
            <View style={styles.colorGrid}>
              {COLOR_PRESETS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: color },
                    newColor === color && styles.colorSwatchSelected,
                  ]}
                  onPress={() => setNewColor(color)}
                  accessibilityRole="button"
                  accessibilityLabel={`Select avatar color ${color}`}
                  accessibilityState={{ selected: newColor === color }}
                >
                  {newColor === color && (
                    <PlatformIcon name="check" size={18} color={Colors.surface} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  memberCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: Spacing.sm,
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
  memberName: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  memberDob: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  medicineCount: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: '600',
  },
  deleteButton: {
    padding: Spacing.xs,
  },
  emptyState: {
    paddingTop: 80,
    alignItems: 'center',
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
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalNavBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  cancelText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  saveText: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: '600',
  },
  modalContent: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  avatarPreview: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  fieldLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    marginBottom: 4,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  colorSwatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchSelected: {
    borderWidth: 3,
    borderColor: Colors.textPrimary,
  },
});
