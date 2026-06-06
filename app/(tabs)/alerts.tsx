import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlatformIcon from '../../components/ui/PlatformIcon';
import { getMedicines, updateMedicine, MedicineRecord } from '../../lib/db/medicines';
import { getNotificationPermissionStatus, requestNotificationPermission } from '../../lib/notifications/scheduler';
import { useAppStore } from '../../store/appStore';
import ExpiryBadge from '../../components/ui/ExpiryBadge';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

interface AlertSection {
  title: string;
  data: MedicineRecord[];
  color: string;
}

function categorizeMedicines(medicines: MedicineRecord[]): AlertSection[] {
  const expired: MedicineRecord[] = [];
  const expiringSoon: MedicineRecord[] = [];
  const expiring: MedicineRecord[] = [];

  const now = new Date();

  for (const med of medicines) {
    if (med.expiry_date === null) continue;
    const expiry = new Date(med.expiry_date);
    const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      expired.push(med);
    } else if (diffDays <= 30) {
      expiringSoon.push(med);
    } else if (diffDays <= 90) {
      expiring.push(med);
    }
  }

  const sections: AlertSection[] = [];
  if (expired.length > 0) sections.push({ title: 'Already Expired', data: expired, color: Colors.danger });
  if (expiringSoon.length > 0) sections.push({ title: 'Expiring Soon (< 30 days)', data: expiringSoon, color: Colors.expiryRed });
  if (expiring.length > 0) sections.push({ title: 'Expiring (30–90 days)', data: expiring, color: Colors.expiryOrange });
  return sections;
}

export default function AlertsScreen(): React.JSX.Element {
  const isDbReady = useAppStore((s) => s.isDbReady);
  const [sections, setSections] = useState<AlertSection[]>([]);
  const [hasNotifPermission, setHasNotifPermission] = useState(true);

  const loadAlerts = useCallback(async (): Promise<void> => {
    if (!isDbReady) return;
    try {
      const allMeds = await getMedicines();
      setSections(categorizeMedicines(allMeds));

      const isGranted = await getNotificationPermissionStatus();
      setHasNotifPermission(isGranted);
    } catch (error) {
      console.error('Failed to load alerts:', error);
    }
  }, [isDbReady]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  async function handleMarkDisposed(medicine: MedicineRecord): Promise<void> {
    Alert.alert(
      'Mark as disposed',
      `Remove ${medicine.name} from your list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Dispose',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateMedicine(medicine.id, { remaining_quantity: 0 });
              await loadAlerts();
            } catch (error) {
              console.error('Failed to mark as disposed:', error);
            }
          },
        },
      ],
    );
  }

  async function handleRequestPermission(): Promise<void> {
    const granted = await requestNotificationPermission();
    setHasNotifPermission(granted);
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.screenTitle}>Expiry Alerts</Text>

      {!hasNotifPermission && (
        <View style={styles.permBanner}>
          <PlatformIcon name="warning" size={18} color={Colors.warning} />
          <Text style={styles.permBannerText}>
            Enable notifications to get expiry reminders
          </Text>
          <TouchableOpacity
            onPress={handleRequestPermission}
            accessibilityRole="button"
            accessibilityLabel="Enable notifications"
            accessibilityHint="Requests permission to send expiry reminders"
          >
            <Text style={styles.permBannerAction}>Enable</Text>
          </TouchableOpacity>
        </View>
      )}

      {sections.length === 0 ? (
        <View style={styles.emptyState}>
          <PlatformIcon name="check-circle" size={64} color={Colors.success} />
          <Text style={styles.emptyTitle}>All clear!</Text>
          <Text style={styles.emptySubtitle}>No expiring medicines found</Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderSectionHeader={({ section }) => (
            <View style={[styles.sectionHeader, { borderLeftColor: section.color }]}>
              <Text style={[styles.sectionTitle, { color: section.color }]}>
                {section.title}
              </Text>
            </View>
          )}
          renderItem={({ item }) => (
            <View style={styles.alertCard}>
              <View style={styles.alertInfo}>
                <Text style={styles.medicineName}>{item.name}</Text>
                <ExpiryBadge expiryDate={item.expiry_date} />
              </View>
              <TouchableOpacity
                style={styles.disposeButton}
                onPress={() => handleMarkDisposed(item)}
                accessibilityRole="button"
                accessibilityLabel={`Dispose ${item.name}`}
                accessibilityHint="Marks this medicine as disposed and removes it from the list"
              >
                <Text style={styles.disposeText}>Dispose</Text>
              </TouchableOpacity>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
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
  permBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    borderColor: Colors.warning,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    padding: Spacing.sm,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  permBannerText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  permBannerAction: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '600',
  },
  sectionHeader: {
    borderLeftWidth: 4,
    paddingLeft: Spacing.sm,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  alertCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  alertInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  medicineName: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  disposeButton: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  disposeText: {
    fontSize: FontSize.sm,
    color: Colors.danger,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  listContent: {
    paddingBottom: Spacing.xl,
  },
});
