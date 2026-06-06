import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlatformIcon from '../../components/ui/PlatformIcon';
import PhotoCapture from '../../components/camera/PhotoCapture';
import { createPrescription } from '../../lib/db/prescriptions';
import { getFamilies } from '../../lib/db/families';
import { FamilyRecord } from '../../lib/db/families';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

export default function AddPrescriptionScreen(): React.JSX.Element {
  const router = useRouter();
  const [doctorName, setDoctorName] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [photoUri, setPhotoUri] = useState('');
  const [familyMemberId, setFamilyMemberId] = useState('');
  const [families, setFamilies] = useState<FamilyRecord[]>([]);
  const [showCamera, setShowCamera] = useState(false);

  useEffect(() => {
    async function loadFamilies(): Promise<void> {
      try {
        const list = await getFamilies();
        setFamilies(list);
      } catch (error) {
        console.error('Failed to load families:', error);
      }
    }
    loadFamilies();
  }, []);

  async function handleSave(): Promise<void> {
    try {
      await createPrescription({
        doctor_name: doctorName.trim().length > 0 ? doctorName.trim() : undefined,
        date: date.trim().length > 0 ? date.trim() : undefined,
        notes: notes.trim().length > 0 ? notes.trim() : undefined,
        photo_uri: photoUri.length > 0 ? photoUri : undefined,
        family_member_id: familyMemberId.length > 0 ? familyMemberId : undefined,
      });
      router.back();
    } catch (error) {
      console.error('Failed to save prescription:', error);
      Alert.alert('Error', 'Failed to save prescription.');
    }
  }

  if (showCamera) {
    return (
      <Modal visible animationType="slide" onRequestClose={() => setShowCamera(false)}>
        <PhotoCapture
          onCapture={(uri) => { setPhotoUri(uri); setShowCamera(false); }}
          onClose={() => setShowCamera(false)}
        />
      </Modal>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.navBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Cancel and go back"
        >
          <PlatformIcon name="close" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Add Prescription</Text>
        <TouchableOpacity
          onPress={handleSave}
          style={styles.saveButton}
          accessibilityRole="button"
          accessibilityLabel="Save prescription"
        >
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={styles.photoArea}
          onPress={() => setShowCamera(true)}
          accessibilityRole="button"
          accessibilityLabel={photoUri.length > 0 ? 'Prescription photo captured. Tap to retake' : 'Take prescription photo'}
          accessibilityHint="Opens the camera to photograph the prescription"
        >
          <PlatformIcon name="camera" size={32} color={Colors.primary} />
          <Text style={styles.photoLabel}>
            {photoUri.length > 0 ? 'Photo captured' : 'Tap to take photo'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.fieldLabel}>Doctor name</Text>
        <TextInput
          style={styles.input}
          value={doctorName}
          onChangeText={setDoctorName}
          placeholder="e.g. Dr. Sharma"
          placeholderTextColor={Colors.textSecondary}
          accessibilityLabel="Doctor name"
        />

        <Text style={styles.fieldLabel}>Date (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="e.g. 2024-01-15"
          placeholderTextColor={Colors.textSecondary}
          keyboardType="numbers-and-punctuation"
          accessibilityLabel="Prescription date in YYYY-MM-DD format"
        />

        <Text style={styles.fieldLabel}>Family member</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {families.map((fm) => (
            <TouchableOpacity
              key={fm.id}
              style={[styles.chip, familyMemberId === fm.id && styles.chipSelected]}
              onPress={() => setFamilyMemberId(fm.id)}
              accessibilityRole="button"
              accessibilityLabel={`Assign to ${fm.name}`}
              accessibilityState={{ selected: familyMemberId === fm.id }}
            >
              <Text style={[styles.chipText, familyMemberId === fm.id && styles.chipTextSelected]}>
                {fm.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.fieldLabel}>Notes</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Any additional notes"
          placeholderTextColor={Colors.textSecondary}
          multiline
          numberOfLines={4}
          accessibilityLabel="Additional notes"
        />
      </ScrollView>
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
  },
  navTitle: {
    flex: 1,
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  saveButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  saveText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.primary,
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  photoArea: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  photoLabel: {
    fontSize: FontSize.md,
    color: Colors.primary,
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
  multiline: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  chipScroll: {
    marginBottom: Spacing.xs,
  },
  chip: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  chipTextSelected: {
    color: Colors.surface,
    fontWeight: '600',
  },
});
