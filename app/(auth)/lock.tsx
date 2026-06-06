import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import PlatformIcon from '../../components/ui/PlatformIcon';
import { authenticateWithBiometrics } from '../../lib/security/biometrics';
import { useAppStore } from '../../store/appStore';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

export default function LockScreen(): React.JSX.Element {
  const router = useRouter();
  const setAuthenticated = useAppStore((s) => s.setAuthenticated);
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  const handleBiometricUnlock = useCallback(async (): Promise<void> => {
    const success = await authenticateWithBiometrics('Unlock MediSafe');
    if (success) {
      setAuthenticated(true);
      router.replace('/(tabs)');
    } else {
      Alert.alert('Authentication failed', 'Please try again.');
    }
  }, [setAuthenticated, router]);

  function handlePinChange(value: string): void {
    if (value.length <= 6) setPin(value);
  }

  function handlePinSubmit(): void {
    if (pin.length < 6) {
      Alert.alert('Invalid PIN', 'Please enter a 6-digit PIN.');
      return;
    }
    Alert.alert('PIN not set', 'Please use biometric authentication.');
    setPin('');
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>

      {/* ── Brand block ── */}
      <View style={styles.brand}>
        <View style={styles.iconWrap}>
          <PlatformIcon name="lock" size={28} color={Colors.primary} />
        </View>
        <Text style={styles.appName}>MediSafe</Text>
        <Text style={styles.subtitle}>
          Your private{'\n'}medicine tracker.
        </Text>
      </View>

      {/* ── Pushes buttons to bottom ── */}
      <View style={styles.spacer} />

      {/* ── Action block ── */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.biometricButton}
          onPress={handleBiometricUnlock}
          accessibilityRole="button"
          accessibilityLabel="Unlock MediSafe with biometrics"
          accessibilityHint="Authenticates using Face ID or Touch ID"
        >
          <PlatformIcon name="fingerprint" size={32} color="#121212" />
          <Text style={styles.biometricText}>Unlock with Face ID / Touch ID</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowPin(!showPin)}
          style={styles.pinToggleWrap}
          accessibilityRole="button"
          accessibilityLabel={showPin ? 'Hide PIN entry' : 'Use PIN instead'}
        >
          <Text style={styles.pinToggle}>
            {showPin ? 'Hide PIN entry' : 'Use PIN instead'}
          </Text>
        </TouchableOpacity>

        {showPin && (
          <View style={styles.pinContainer}>
            <TextInput
              style={styles.pinInput}
              value={pin}
              onChangeText={handlePinChange}
              keyboardType="numeric"
              secureTextEntry
              maxLength={6}
              placeholder="Enter 6-digit PIN"
              placeholderTextColor={Colors.textSecondary}
              accessibilityLabel="6-digit PIN"
              accessibilityHint="Enter your 6-digit PIN to unlock the app"
            />
            <TouchableOpacity
              style={styles.pinSubmit}
              onPress={handlePinSubmit}
              accessibilityRole="button"
              accessibilityLabel="Unlock with PIN"
            >
              <Text style={styles.pinSubmitText}>Unlock</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  brand: {
    gap: Spacing.sm,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  appName: {
    fontSize: FontSize.hero,
    color: Colors.surface,
    fontWeight: '700',
    lineHeight: FontSize.hero * 1.1,
  },
  subtitle: {
    fontSize: FontSize.lg,
    color: '#888888',
    lineHeight: FontSize.lg * 1.4,
  },
  spacer: {
    flex: 1,
  },
  actions: {
    gap: Spacing.sm,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xl,
    gap: Spacing.sm,
  },
  biometricText: {
    color: '#121212',
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  pinToggleWrap: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  pinToggle: {
    color: '#666666',
    fontSize: FontSize.sm,
  },
  pinContainer: {
    gap: Spacing.sm,
  },
  pinInput: {
    backgroundColor: '#1E1E1E',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    color: Colors.surface,
    fontSize: FontSize.lg,
    textAlign: 'center',
    letterSpacing: 8,
  },
  pinSubmit: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  pinSubmitText: {
    color: Colors.surface,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
});
