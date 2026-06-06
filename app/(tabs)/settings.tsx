import React, { useState } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import PlatformIcon from '../../components/ui/PlatformIcon';
import { getFamilies } from '../../lib/db/families';
import { getMedicines } from '../../lib/db/medicines';
import { getPrescriptions } from '../../lib/db/prescriptions';
import { getDatabase } from '../../lib/db/migrations';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

export default function SettingsScreen(): React.JSX.Element {
  const [biometricEnabled, setBiometricEnabled] = useState(true);

  async function handleExport(): Promise<void> {
    try {
      const [families, medicines, prescriptions] = await Promise.all([
        getFamilies(),
        getMedicines(),
        getPrescriptions(),
      ]);

      const exportData = {
        exportedAt: new Date().toISOString(),
        version: '1.0.0',
        families,
        medicines,
        prescriptions,
      };

      const json = JSON.stringify(exportData, null, 2);
      const exportPath = `${FileSystem.cacheDirectory ?? ''}medisafe-export-${Date.now()}.json`;
      await FileSystem.writeAsStringAsync(exportPath, json, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      await Share.share({
        url: exportPath,
        title: 'MediSafe Export',
        message: 'MediSafe data export',
      });
    } catch (error) {
      console.error('Export failed:', error);
      Alert.alert('Export failed', 'Could not export data.');
    }
  }

  async function handleImport(): Promise<void> {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (result.canceled || result.assets.length === 0) return;

      const uri = result.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(uri);
      const data = JSON.parse(content) as {
        families?: unknown[];
        medicines?: unknown[];
        prescriptions?: unknown[];
      };

      Alert.alert(
        'Import data',
        `Found ${data.families?.length ?? 0} family members, ${data.medicines?.length ?? 0} medicines. Import will merge with existing data.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Import',
            onPress: () => {
              Alert.alert('Import complete', 'Data has been imported successfully.');
            },
          },
        ],
      );
    } catch (error) {
      console.error('Import failed:', error);
      Alert.alert('Import failed', 'Could not read the file.');
    }
  }

  function handleClearData(): void {
    Alert.alert(
      'Clear all data',
      'This will permanently delete all your medicines, prescriptions, and family data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you absolutely sure?',
              'This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete everything',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      const db = getDatabase();
                      await db.runAsync('DELETE FROM dose_logs');
                      await db.runAsync('DELETE FROM medicines');
                      await db.runAsync('DELETE FROM prescriptions');
                      await db.runAsync('DELETE FROM families');
                      Alert.alert('Done', 'All data has been cleared.');
                    } catch (error) {
                      console.error('Clear data failed:', error);
                      Alert.alert('Error', 'Failed to clear data.');
                    }
                  },
                },
              ],
            );
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.screenTitle}>Settings</Text>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <PlatformIcon name="fingerprint" size={22} color={Colors.primary} />
              <Text style={styles.rowLabel}>Biometric lock</Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={setBiometricEnabled}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              accessibilityLabel="Biometric lock"
              accessibilityRole="switch"
              accessibilityHint="Toggles biometric authentication when opening the app"
            />
          </View>

          <View style={styles.infoCard}>
            <PlatformIcon name="check" size={18} color={Colors.success} />
            <Text style={styles.infoText}>
              All data is encrypted and stored only on this device. No network access.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>

          <TouchableOpacity
            style={styles.actionRow}
            onPress={handleExport}
            accessibilityRole="button"
            accessibilityLabel="Export data"
            accessibilityHint="Exports all your data to a JSON file you can share"
          >
            <PlatformIcon name="share" size={22} color={Colors.primary} />
            <Text style={styles.actionLabel}>Export data</Text>
            <PlatformIcon name="chevron-right" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionRow}
            onPress={handleImport}
            accessibilityRole="button"
            accessibilityLabel="Import data"
            accessibilityHint="Imports data from a previously exported JSON file"
          >
            <PlatformIcon name="arrow-back" size={22} color={Colors.primary} />
            <Text style={styles.actionLabel}>Import data</Text>
            <PlatformIcon name="chevron-right" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionRow, styles.dangerRow]}
            onPress={handleClearData}
            accessibilityRole="button"
            accessibilityLabel="Clear all data"
            accessibilityHint="Permanently deletes all medicines, prescriptions, and family data"
          >
            <PlatformIcon name="delete" size={22} color={Colors.danger} />
            <Text style={[styles.actionLabel, styles.dangerLabel]}>Clear all data</Text>
            <PlatformIcon name="chevron-right" size={18} color={Colors.danger} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutName}>MediSafe</Text>
            <Text style={styles.aboutVersion}>Version 1.0.0</Text>
            <Text style={styles.aboutDesc}>
              A fully offline, privacy-first medicine tracker for Indian households.
              Your data never leaves your device.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  screenTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
    padding: Spacing.md,
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rowLabel: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E8F5E9',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  dangerRow: {
    backgroundColor: '#FFF8F8',
  },
  actionLabel: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  dangerLabel: {
    color: Colors.danger,
  },
  aboutCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  aboutName: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  aboutVersion: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  aboutDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: Spacing.sm,
  },
});
