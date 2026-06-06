import React, { useEffect, useRef, useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  AppState,
  AppStateStatus,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authenticateWithBiometrics } from '../../lib/security/biometrics';
import { useAppStore } from '../../store/appStore';
import PinPad from './PinPad';
import PlatformIcon from './PlatformIcon';

// ─── Flip to true when building with `npx expo run:ios` / EAS Build.
// When false, biometrics are skipped and any 6-digit PIN is accepted (Expo Go).
const BIOMETRIC_ENABLED = false;

const SECURE_PIN_KEY = 'medisafe_pin';

interface BiometricGateProps {
  children: React.ReactNode;
}

export default function BiometricGate({ children }: BiometricGateProps): React.JSX.Element {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const setAuthenticated = useAppStore((s) => s.setAuthenticated);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  const [showPin, setShowPin] = useState(false);
  const [storedPin, setStoredPin] = useState<string | null>(null);
  const [pinLoaded, setPinLoaded] = useState(false);

  useEffect(() => {
    async function loadPin(): Promise<void> {
      try {
        const pin = await SecureStore.getItemAsync(SECURE_PIN_KEY);
        setStoredPin(pin);
      } catch {
        setStoredPin(null);
      } finally {
        setPinLoaded(true);
      }
    }
    loadPin();
  }, []);

  const handleBiometric = useCallback(async (): Promise<void> => {
    if (!BIOMETRIC_ENABLED) {
      setAuthenticated(true);
      return;
    }
    const success = await authenticateWithBiometrics(
      'Unlock MediSafe to access your medicines',
    );
    if (success) setAuthenticated(true);
  }, [setAuthenticated]);

  useEffect(() => {
    if (!BIOMETRIC_ENABLED) return;
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      const prev = appStateRef.current;
      appStateRef.current = next;
      if (next === 'active' && (prev === 'background' || prev === 'inactive')) {
        setAuthenticated(false);
      }
    });
    return () => sub.remove();
  }, [setAuthenticated]);

  function handlePinSuccess(): void {
    setShowPin(false);
    setAuthenticated(true);
  }

  async function handlePinSet(pin: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(SECURE_PIN_KEY, pin);
      setStoredPin(pin);
    } catch {
      // SecureStore may be restricted in Expo Go — dev bypass still works
    }
  }

  if (isAuthenticated) return <>{children}</>;

  if (!pinLoaded) return <View style={styles.splash} />;

  // iOS shows Face ID icon; Android shows Fingerprint icon — no text label
  const biometricIcon = Platform.OS === 'ios' ? 'face-id' : 'fingerprint';

  return (
    <>
      <StatusBar barStyle="light-content" />

      <View style={styles.container}>

        {/* ── Logo + headline grouped together, centred vertically ── */}
        <View style={styles.contentGroup}>
          <View style={styles.logoRow}>
            <View style={styles.logoBox}>
              <View style={styles.crossH} />
              <View style={styles.crossV} />
            </View>
            <Text style={styles.logoText}>MediSafe</Text>
          </View>

          <View style={styles.headlineArea}>
            <Text style={styles.headline}>{'Your private\nfamily\nmedicine\ntracker.'}</Text>
            <Text style={styles.subheadline}>
              {'Keep every prescription, dose\nand expiry in one safe place.'}
            </Text>
          </View>
        </View>

        {/* ── Buttons ── */}
        <View style={styles.ctaRow}>
          <TouchableOpacity
            style={styles.pinButton}
            onPress={() => setShowPin(true)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Login with PIN"
          >
            <Text style={styles.pinButtonText}>Login with PIN</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.bioButton}
            onPress={handleBiometric}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={Platform.OS === 'ios' ? 'Unlock with Face ID' : 'Unlock with fingerprint'}
          >
            <PlatformIcon name={biometricIcon as 'face-id' | 'fingerprint'} size={28} color="#0A1628" />
          </TouchableOpacity>
        </View>

      </View>

      <PinPad
        visible={showPin}
        onSuccess={handlePinSuccess}
        onDismiss={() => setShowPin(false)}
        devBypass={!BIOMETRIC_ENABLED}
        storedPin={storedPin}
        onPinSet={handlePinSet}
      />
    </>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#0A1628',
  },
  container: {
    flex: 1,
    backgroundColor: '#0A1628',
    paddingHorizontal: 28,
    paddingTop: Platform.OS === 'ios' ? 60 : 44,
    paddingBottom: Platform.OS === 'ios' ? 88 : 72,
  },

  // Logo + headline grouped as one unit, centred vertically with breathing room
  contentGroup: {
    flex: 1,
    justifyContent: 'center',
    gap: 28,
  },

  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBox: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  crossH: {
    position: 'absolute',
    width: 20,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#FFFFFF',
  },
  crossV: {
    position: 'absolute',
    width: 5,
    height: 20,
    borderRadius: 2.5,
    backgroundColor: '#FFFFFF',
  },
  logoText: {
    fontFamily: 'OpenSans_700Bold',
    fontSize: 20,
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },

  // Headline — sits directly under the logo within the centred group
  headlineArea: {
    gap: 16,
  },
  headline: {
    fontFamily: 'OpenSans_700Bold',
    fontSize: 42,
    color: '#FFFFFF',
    lineHeight: 50,
    letterSpacing: -0.8,
  },
  subheadline: {
    fontFamily: 'OpenSans_400Regular',
    fontSize: 15,
    color: 'rgba(255,255,255,0.50)',
    lineHeight: 23,
  },

  // CTA row — pinned to bottom
  ctaRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  pinButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinButtonText: {
    fontFamily: 'OpenSans_600SemiBold',
    fontSize: 16,
    color: '#0A1628',
    letterSpacing: 0.1,
  },
  // Square biometric button — icon only, no label
  bioButton: {
    width: 58,
    height: 58,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
