import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import PlatformIcon from '../../components/ui/PlatformIcon';
import { getPrescriptions, PrescriptionRecord } from '../../lib/db/prescriptions';
import { useAppStore } from '../../store/appStore';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

export default function PrescriptionsScreen(): React.JSX.Element {
  const router = useRouter();
  const isDbReady = useAppStore((s) => s.isDbReady);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);

  const loadPrescriptions = useCallback(async (): Promise<void> => {
    if (!isDbReady) return;
    try {
      const list = await getPrescriptions();
      setPrescriptions(list);
    } catch (error) {
      console.error('Failed to load prescriptions:', error);
    }
  }, [isDbReady]);

  useEffect(() => {
    loadPrescriptions();
  }, [loadPrescriptions]);

  function handleAdd(): void {
    router.push('/prescription/add');
  }

  function handlePress(id: string): void {
    router.push(`/prescription/${id}`);
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Prescriptions</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAdd}
          accessibilityRole="button"
          accessibilityLabel="Add prescription"
          accessibilityHint="Opens the add prescription screen"
        >
          <PlatformIcon name="add" size={22} color={Colors.surface} />
        </TouchableOpacity>
      </View>

      {prescriptions.length === 0 ? (
        <View style={styles.emptyState}>
          <PlatformIcon name="document" size={64} color={Colors.border} />
          <Text style={styles.emptyTitle}>No prescriptions yet</Text>
          <Text style={styles.emptySubtitle}>Tap + to add your first prescription</Text>
        </View>
      ) : (
        <FlatList<PrescriptionRecord>
          data={prescriptions}
          numColumns={2}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => handlePress(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Prescription from ${item.doctor_name ?? 'unknown doctor'}${item.date !== null ? ', ' + new Date(item.date).toLocaleDateString('en-IN') : ''}`}
              accessibilityHint="Opens prescription details"
            >
              {item.photo_uri !== null ? (
                <Image
                  source={{ uri: item.photo_uri }}
                  style={styles.cardImage}
                  accessible={true}
                  accessibilityLabel={`Prescription photo from ${item.doctor_name ?? 'unknown doctor'}`}
                />
              ) : (
                <View style={styles.cardPlaceholder}>
                  <PlatformIcon name="document" size={32} color={Colors.primary} />
                </View>
              )}
              <View style={styles.cardInfo}>
                <Text style={styles.doctorName} numberOfLines={1}>
                  {item.doctor_name ?? 'Unknown doctor'}
                </Text>
                <Text style={styles.cardDate}>
                  {item.date !== null
                    ? new Date(item.date).toLocaleDateString('en-IN')
                    : 'No date'}
                </Text>
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  screenTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    margin: Spacing.xs,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: 120,
    resizeMode: 'cover',
  },
  cardPlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    padding: Spacing.sm,
    gap: 2,
  },
  doctorName: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  cardDate: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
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
    color: Colors.textSecondary,
  },
  emptySubtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  listContent: {
    padding: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  columnWrapper: {
    gap: Spacing.xs,
  },
});
