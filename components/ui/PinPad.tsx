import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Platform,
  Vibration,
} from 'react-native';
import PlatformIcon from './PlatformIcon';

// PIN length constant — change here to affect both display and verification
const PIN_LENGTH = 6;

interface PinPadProps {
  visible: boolean;
  onSuccess: () => void;
  onDismiss: () => void;
  // When BIOMETRIC_ENABLED is false we accept any complete PIN for Expo Go testing
  devBypass: boolean;
  // Expected PIN hash from SecureStore (null means none set yet — first launch)
  storedPin: string | null;
  onPinSet: (pin: string) => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

export default function PinPad({
  visible,
  onSuccess,
  onDismiss,
  devBypass,
  storedPin,
  onPinSet,
}: PinPadProps): React.JSX.Element {
  const [digits, setDigits] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<'enter' | 'confirm'>('enter');
  const [firstPin, setFirstPin] = useState<string | null>(null);

  const isSettingPin = storedPin === null;

  function resetState(): void {
    setDigits([]);
    setError(null);
    setPhase('enter');
    setFirstPin(null);
  }

  const handleKey = useCallback((key: string): void => {
    if (key === 'del') {
      setDigits((prev) => prev.slice(0, -1));
      setError(null);
      return;
    }
    if (digits.length >= PIN_LENGTH) return;

    const next = [...digits, key];
    setDigits(next);

    if (next.length < PIN_LENGTH) return;

    // PIN is complete — evaluate after a short visual delay
    setTimeout(() => {
      const entered = next.join('');

      if (devBypass) {
        // Expo Go test mode — any complete PIN succeeds
        onSuccess();
        resetState();
        return;
      }

      if (isSettingPin) {
        // First-time PIN setup
        if (phase === 'enter') {
          setFirstPin(entered);
          setPhase('confirm');
          setDigits([]);
        } else {
          // Confirmation phase
          if (entered === firstPin) {
            onPinSet(entered);
            onSuccess();
            resetState();
          } else {
            Vibration.vibrate(400);
            setError("PINs don't match. Try again.");
            setDigits([]);
            setPhase('enter');
            setFirstPin(null);
          }
        }
      } else {
        // Verify against stored PIN
        if (entered === storedPin) {
          onSuccess();
          resetState();
        } else {
          Vibration.vibrate(400);
          setError('Incorrect PIN. Try again.');
          setDigits([]);
        }
      }
    }, 80);
  }, [digits, devBypass, isSettingPin, phase, firstPin, storedPin, onSuccess, onPinSet]);

  function getTitle(): string {
    if (devBypass) return 'Enter any 6 digits';
    if (isSettingPin) return phase === 'enter' ? 'Create a PIN' : 'Confirm your PIN';
    return 'Enter PIN';
  }

  function getSubtitle(): string {
    if (devBypass) return 'Testing mode — any PIN works';
    if (isSettingPin && phase === 'confirm') return 'Re-enter your new PIN to confirm';
    return 'Enter your 6-digit PIN to unlock';
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onDismiss}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => { resetState(); onDismiss(); }}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close PIN entry"
          >
            <PlatformIcon name="close" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Heading */}
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{getTitle()}</Text>
          <Text style={styles.subtitle}>{getSubtitle()}</Text>
        </View>

        {/* PIN dots */}
        <View style={styles.dotsRow} accessibilityLabel={`${digits.length} of ${PIN_LENGTH} digits entered`}>
          {Array.from({ length: PIN_LENGTH }, (_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i < digits.length ? styles.dotFilled : styles.dotEmpty,
                error !== null ? styles.dotError : null,
              ]}
            />
          ))}
        </View>

        {/* Error */}
        <View style={styles.errorRow}>
          {error !== null && (
            <Text style={styles.errorText} accessibilityLiveRegion="polite">{error}</Text>
          )}
        </View>

        {/* Keypad */}
        <View style={styles.keypad}>
          {KEYS.map((key, idx) => {
            if (key === '') {
              return <View key={idx} style={styles.keyEmpty} />;
            }
            if (key === 'del') {
              return (
                <TouchableOpacity
                  key={idx}
                  style={styles.keyBtn}
                  onPress={() => handleKey('del')}
                  accessibilityRole="button"
                  accessibilityLabel="Delete last digit"
                >
                  <PlatformIcon name="backspace" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              );
            }
            return (
              <TouchableOpacity
                key={idx}
                style={styles.keyBtn}
                onPress={() => handleKey(key)}
                accessibilityRole="button"
                accessibilityLabel={`Digit ${key}`}
                activeOpacity={0.7}
              >
                <Text style={styles.keyText}>{key}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1628',
    paddingHorizontal: 32,
    paddingBottom: Platform.OS === 'ios' ? 48 : 32,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    alignItems: 'flex-end',
  },
  closeBtn: {
    padding: 8,
  },
  titleBlock: {
    marginTop: 32,
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '400',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 16,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  dotEmpty: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  dotFilled: {
    backgroundColor: '#4FC3F7',
    borderWidth: 0,
  },
  dotError: {
    backgroundColor: '#EF5350',
    borderColor: '#EF5350',
  },
  errorRow: {
    height: 24,
    alignItems: 'center',
    marginBottom: 32,
  },
  errorText: {
    fontSize: 13,
    color: '#EF5350',
    fontWeight: '500',
  },
  keypad: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  keyBtn: {
    width: '30%',
    aspectRatio: 1.4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyEmpty: {
    width: '30%',
    aspectRatio: 1.4,
  },
  keyText: {
    fontSize: 28,
    fontWeight: '400',
    color: '#FFFFFF',
    letterSpacing: 0,
  },
});
