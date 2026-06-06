import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlatformIcon from '../../components/ui/PlatformIcon';
import BarcodeScanner from '../../components/camera/BarcodeScanner';
import PhotoCapture from '../../components/camera/PhotoCapture';
import ExpiryOCRScanner from '../../components/camera/ExpiryOCRScanner';
import { createMedicine, getMedicineNames, MedicineForm, DosageUnit } from '../../lib/db/medicines';
import { getFamilies } from '../../lib/db/families';
import { getPrescriptions } from '../../lib/db/prescriptions';
import { lookupByBarcode, searchByName } from '../../lib/utils/drugDatabase';
import { formatExpiryForDisplay } from '../../lib/ocr/expiryParser';
import { rescheduleAllNotifications } from '../../lib/notifications/scheduler';
import { useMedicineStore } from '../../store/medicineStore';
import { useFamilyStore } from '../../store/familyStore';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { FamilyRecord } from '../../lib/db/families';
import { PrescriptionRecord } from '../../lib/db/prescriptions';

type Step = 1 | 2 | 3;

const FORM_OPTIONS: MedicineForm[] = ['tablet', 'capsule', 'syrup', 'drops', 'ointment', 'injection', 'other'];
const UNIT_OPTIONS: DosageUnit[] = ['tablet', 'ml', 'mg', 'drop', 'application'];

interface FormData {
  name: string;
  barcode: string;
  photoUri: string;
  form: MedicineForm | null;
  dosageUnit: DosageUnit | null;
  totalQty: string;
  remainingQty: string;
  defaultDose: string;
  expiryDate: string;
  purpose: string;
  notes: string;
  prescriptionId: string;
  familyMemberId: string;
}

const INITIAL_FORM: FormData = {
  name: '',
  barcode: '',
  photoUri: '',
  form: null,
  dosageUnit: null,
  totalQty: '',
  remainingQty: '',
  defaultDose: '',
  expiryDate: '',
  purpose: '',
  notes: '',
  prescriptionId: '',
  familyMemberId: '',
};

export default function AddMedicineScreen(): React.JSX.Element {
  const router = useRouter();
  const addMedicine = useMedicineStore((s) => s.addMedicine);
  const families = useFamilyStore((s) => s.families);

  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM);
  const [showBarcode, setShowBarcode] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);
  const [showOCR, setShowOCR] = useState(false);
  const [autocomplete, setAutocomplete] = useState<string[]>([]);
  const [savedNames, setSavedNames] = useState<string[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [familyList, setFamilyList] = useState<FamilyRecord[]>([]);

  useEffect(() => {
    async function loadSupporting(): Promise<void> {
      try {
        const [names, prescs, fams] = await Promise.all([
          getMedicineNames(),
          getPrescriptions(),
          getFamilies(),
        ]);
        setSavedNames(names);
        setPrescriptions(prescs);
        setFamilyList(fams);
      } catch (error) {
        console.error('Failed to load supporting data:', error);
      }
    }
    loadSupporting();
  }, []);

  // suppress unused warning – families from store is used for context but familyList is local
  void families;

  function updateField<K extends keyof FormData>(key: K, value: FormData[K]): void {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }

  function handleNameChange(text: string): void {
    updateField('name', text);
    if (text.length >= 2) {
      const dbSuggestions = savedNames.filter((n) =>
        n.toLowerCase().includes(text.toLowerCase()),
      );
      const drugSuggestions = searchByName(text).map((d) => d.name);
      const merged = [...new Set([...dbSuggestions, ...drugSuggestions])].slice(0, 8);
      setAutocomplete(merged);
    } else {
      setAutocomplete([]);
    }
  }

  function handleBarcodeResult(barcode: string): void {
    setShowBarcode(false);
    updateField('barcode', barcode);
    const drug = lookupByBarcode(barcode);
    if (drug !== null) {
      updateField('name', drug.name);
      if (drug.form !== undefined) {
        updateField('form', drug.form as MedicineForm);
      }
    }
    setStep(2);
  }

  function handlePhotoResult(uri: string): void {
    setShowPhoto(false);
    updateField('photoUri', uri);
    setStep(2);
  }

  function handleOCRDate(date: Date): void {
    setShowOCR(false);
    updateField('expiryDate', formatExpiryForDisplay(date));
  }

  async function handleSave(): Promise<void> {
    if (formData.name.trim().length === 0) {
      Alert.alert('Required', 'Medicine name is required.');
      return;
    }

    try {
      const total = formData.totalQty.length > 0 ? parseFloat(formData.totalQty) : undefined;
      const remaining = formData.remainingQty.length > 0
        ? parseFloat(formData.remainingQty)
        : total;
      const defaultDose = formData.defaultDose.length > 0 ? parseFloat(formData.defaultDose) : undefined;

      let expiryISO: string | undefined;
      if (formData.expiryDate.length > 0) {
        const parts = formData.expiryDate.split('/');
        if (parts.length === 2) {
          expiryISO = `${parts[1]}-${parts[0].padStart(2, '0')}-01`;
        } else {
          expiryISO = formData.expiryDate;
        }
      }

      const created = await createMedicine({
        name: formData.name.trim(),
        barcode: formData.barcode.length > 0 ? formData.barcode : undefined,
        photo_uri: formData.photoUri.length > 0 ? formData.photoUri : undefined,
        form: formData.form ?? undefined,
        dosage_unit: formData.dosageUnit ?? undefined,
        total_quantity: total,
        remaining_quantity: remaining,
        default_dose_quantity: defaultDose,
        expiry_date: expiryISO,
        purpose: formData.purpose.trim().length > 0 ? formData.purpose.trim() : undefined,
        notes: formData.notes.trim().length > 0 ? formData.notes.trim() : undefined,
        prescription_id: formData.prescriptionId.length > 0 ? formData.prescriptionId : undefined,
        family_member_id: formData.familyMemberId.length > 0 ? formData.familyMemberId : undefined,
      });

      addMedicine(created);
      await rescheduleAllNotifications();
      router.back();
    } catch (error) {
      console.error('Failed to save medicine:', error);
      Alert.alert('Error', 'Failed to save medicine. Please try again.');
    }
  }

  if (showBarcode) {
    return (
      <Modal visible animationType="slide" onRequestClose={() => setShowBarcode(false)}>
        <BarcodeScanner onScan={handleBarcodeResult} onClose={() => setShowBarcode(false)} />
      </Modal>
    );
  }

  if (showPhoto) {
    return (
      <Modal visible animationType="slide" onRequestClose={() => setShowPhoto(false)}>
        <PhotoCapture onCapture={handlePhotoResult} onClose={() => setShowPhoto(false)} />
      </Modal>
    );
  }

  if (showOCR) {
    return (
      <Modal visible animationType="slide" onRequestClose={() => setShowOCR(false)}>
        <ExpiryOCRScanner onDateConfirmed={handleOCRDate} onClose={() => setShowOCR(false)} />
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
        <Text style={styles.navTitle}>Add Medicine</Text>
        <View style={styles.stepIndicator}>
          <Text style={styles.stepText}>Step {step}/3</Text>
        </View>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${(step / 3) * 100}%` }]} />
      </View>

      {step === 1 && (
        <View style={styles.stepContainer}>
          <Text style={styles.stepHeading}>How would you like to add?</Text>
          <View style={styles.optionsGrid}>
            <TouchableOpacity
              style={styles.optionCard}
              onPress={() => setShowBarcode(true)}
              accessibilityRole="button"
              accessibilityLabel="Scan barcode"
              accessibilityHint="Opens the camera to scan a medicine barcode and auto-fill details"
            >
              <PlatformIcon name="barcode" size={40} color={Colors.primary} />
              <Text style={styles.optionTitle}>Scan Barcode</Text>
              <Text style={styles.optionSubtitle}>Auto-fill from database</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.optionCard}
              onPress={() => setShowPhoto(true)}
              accessibilityRole="button"
              accessibilityLabel="Take photo of medicine package"
              accessibilityHint="Opens the camera to photograph the medicine package"
            >
              <PlatformIcon name="camera" size={40} color={Colors.primary} />
              <Text style={styles.optionTitle}>Take Photo</Text>
              <Text style={styles.optionSubtitle}>Capture the package</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.optionCard}
              onPress={() => setStep(2)}
              accessibilityRole="button"
              accessibilityLabel="Enter medicine details manually"
              accessibilityHint="Opens the form to type in medicine details"
            >
              <PlatformIcon name="edit" size={40} color={Colors.primary} />
              <Text style={styles.optionTitle}>Enter Manually</Text>
              <Text style={styles.optionSubtitle}>Type in details</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {step === 2 && (
        <ScrollView contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.fieldLabel}>Medicine Name *</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={handleNameChange}
            placeholder="e.g. Crocin 500mg"
            placeholderTextColor={Colors.textSecondary}
            accessibilityLabel="Medicine name"
            accessibilityHint="Required field. Type the medicine name to search suggestions"
          />
          {autocomplete.length > 0 && (
            <View style={styles.autocompleteList}>
              {autocomplete.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={styles.autocompleteItem}
                  onPress={() => {
                    updateField('name', item);
                    setAutocomplete([]);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${item}`}
                >
                  <Text style={styles.autocompleteText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={styles.fieldLabel}>Form</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {FORM_OPTIONS.map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.chip, formData.form === f && styles.chipSelected]}
                onPress={() => updateField('form', f)}
                accessibilityRole="button"
                accessibilityLabel={`Form: ${f}`}
                accessibilityState={{ selected: formData.form === f }}
              >
                <Text style={[styles.chipText, formData.form === f && styles.chipTextSelected]}>
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.fieldLabel}>Unit</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {UNIT_OPTIONS.map((u) => (
              <TouchableOpacity
                key={u}
                style={[styles.chip, formData.dosageUnit === u && styles.chipSelected]}
                onPress={() => updateField('dosageUnit', u)}
                accessibilityRole="button"
                accessibilityLabel={`Unit: ${u}`}
                accessibilityState={{ selected: formData.dosageUnit === u }}
              >
                <Text style={[styles.chipText, formData.dosageUnit === u && styles.chipTextSelected]}>
                  {u}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.twoCol}>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Total quantity</Text>
              <TextInput
                style={styles.input}
                value={formData.totalQty}
                onChangeText={(v) => {
                  updateField('totalQty', v);
                  if (formData.remainingQty.length === 0) updateField('remainingQty', v);
                }}
                keyboardType="decimal-pad"
                placeholder="e.g. 30"
                placeholderTextColor={Colors.textSecondary}
                accessibilityLabel="Total quantity"
              />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Remaining</Text>
              <TextInput
                style={styles.input}
                value={formData.remainingQty}
                onChangeText={(v) => updateField('remainingQty', v)}
                keyboardType="decimal-pad"
                placeholder="Defaults to total"
                placeholderTextColor={Colors.textSecondary}
                accessibilityLabel="Remaining quantity"
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Default dose</Text>
          <TextInput
            style={styles.input}
            value={formData.defaultDose}
            onChangeText={(v) => updateField('defaultDose', v)}
            keyboardType="decimal-pad"
            placeholder="e.g. 1"
            placeholderTextColor={Colors.textSecondary}
            accessibilityLabel="Default dose amount"
          />

          <View style={styles.expiryRow}>
            <View style={styles.expiryInput}>
              <Text style={styles.fieldLabel}>Expiry date (MM/YYYY)</Text>
              <TextInput
                style={styles.input}
                value={formData.expiryDate}
                onChangeText={(v) => updateField('expiryDate', v)}
                placeholder="e.g. 12/2026"
                placeholderTextColor={Colors.textSecondary}
                keyboardType="numbers-and-punctuation"
                accessibilityLabel="Expiry date in MM/YYYY format"
              />
            </View>
            <TouchableOpacity
              style={styles.ocrButton}
              onPress={() => setShowOCR(true)}
              accessibilityRole="button"
              accessibilityLabel="Scan expiry date"
              accessibilityHint="Opens camera to scan the expiry date from the package"
            >
              <PlatformIcon name="scan" size={20} color={Colors.primary} />
              <Text style={styles.ocrButtonText}>Scan</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.fieldLabel}>Purpose</Text>
          <TextInput
            style={styles.input}
            value={formData.purpose}
            onChangeText={(v) => updateField('purpose', v)}
            placeholder="e.g. Fever, headache"
            placeholderTextColor={Colors.textSecondary}
            accessibilityLabel="Purpose of this medicine"
          />

          <Text style={styles.fieldLabel}>Notes</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={formData.notes}
            onChangeText={(v) => updateField('notes', v)}
            placeholder="Any additional notes"
            placeholderTextColor={Colors.textSecondary}
            multiline
            numberOfLines={3}
            accessibilityLabel="Additional notes"
          />

          <Text style={styles.fieldLabel}>Family member</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {familyList.map((fm) => (
              <TouchableOpacity
                key={fm.id}
                style={[styles.chip, formData.familyMemberId === fm.id && styles.chipSelected]}
                onPress={() => updateField('familyMemberId', fm.id)}
                accessibilityRole="button"
                accessibilityLabel={`Assign to ${fm.name}`}
                accessibilityState={{ selected: formData.familyMemberId === fm.id }}
              >
                <Text style={[styles.chipText, formData.familyMemberId === fm.id && styles.chipTextSelected]}>
                  {fm.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {prescriptions.length > 0 && (
            <>
              <Text style={styles.fieldLabel}>Link prescription (optional)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                {prescriptions.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={[styles.chip, formData.prescriptionId === p.id && styles.chipSelected]}
                    onPress={() => updateField('prescriptionId', p.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Link to prescription from ${p.doctor_name ?? 'unknown doctor'}${p.date !== null ? ' on ' + p.date : ''}`}
                    accessibilityState={{ selected: formData.prescriptionId === p.id }}
                  >
                    <Text style={[styles.chipText, formData.prescriptionId === p.id && styles.chipTextSelected]}>
                      {p.doctor_name ?? 'Prescription'} {p.date !== null ? `(${p.date})` : ''}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}

          <TouchableOpacity
            style={styles.nextButton}
            onPress={() => setStep(3)}
            accessibilityRole="button"
            accessibilityLabel="Review medicine details"
            accessibilityHint="Proceeds to the review step before saving"
          >
            <Text style={styles.nextButtonText}>Review</Text>
            <PlatformIcon name="chevron-right" size={20} color={Colors.surface} />
          </TouchableOpacity>
        </ScrollView>
      )}

      {step === 3 && (
        <ScrollView contentContainerStyle={styles.formContent}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>{formData.name}</Text>
            {formData.form !== null && <Text style={styles.summaryDetail}>Form: {formData.form}</Text>}
            {formData.dosageUnit !== null && <Text style={styles.summaryDetail}>Unit: {formData.dosageUnit}</Text>}
            {formData.totalQty.length > 0 && <Text style={styles.summaryDetail}>Total: {formData.totalQty}</Text>}
            {formData.remainingQty.length > 0 && <Text style={styles.summaryDetail}>Remaining: {formData.remainingQty}</Text>}
            {formData.defaultDose.length > 0 && <Text style={styles.summaryDetail}>Default dose: {formData.defaultDose}</Text>}
            {formData.expiryDate.length > 0 && <Text style={styles.summaryDetail}>Expiry: {formData.expiryDate}</Text>}
            {formData.purpose.length > 0 && <Text style={styles.summaryDetail}>Purpose: {formData.purpose}</Text>}
            {formData.barcode.length > 0 && <Text style={styles.summaryDetail}>Barcode: {formData.barcode}</Text>}
          </View>

          <TouchableOpacity
            style={styles.backStepButton}
            onPress={() => setStep(2)}
            accessibilityRole="button"
            accessibilityLabel="Edit medicine details"
            accessibilityHint="Goes back to the details form"
          >
            <PlatformIcon name="chevron-right" size={20} color={Colors.primary} />
            <Text style={styles.backStepText}>Edit details</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            accessibilityRole="button"
            accessibilityLabel="Save medicine"
            accessibilityHint="Saves the medicine to your list"
          >
            <PlatformIcon name="check" size={22} color={Colors.surface} />
            <Text style={styles.saveButtonText}>Save Medicine</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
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
  stepIndicator: {
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  stepText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  progressBar: {
    height: 3,
    backgroundColor: Colors.border,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  stepContainer: {
    flex: 1,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  stepHeading: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
  optionsGrid: {
    gap: Spacing.md,
  },
  optionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  optionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  optionSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  formContent: {
    padding: Spacing.md,
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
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
    minHeight: 80,
    textAlignVertical: 'top',
  },
  autocompleteList: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginTop: 2,
  },
  autocompleteItem: {
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  autocompleteText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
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
    textTransform: 'capitalize',
  },
  chipTextSelected: {
    color: Colors.surface,
    fontWeight: '600',
  },
  twoCol: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  halfField: {
    flex: 1,
  },
  expiryRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  expiryInput: {
    flex: 1,
  },
  ocrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    gap: 4,
    marginBottom: 1,
  },
  ocrButtonText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '600',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  nextButtonText: {
    color: Colors.surface,
    fontSize: FontSize.lg,
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.sm,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  summaryDetail: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  backStepButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: 4,
  },
  backStepText: {
    fontSize: FontSize.md,
    color: Colors.primary,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  saveButtonText: {
    color: Colors.surface,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
});
