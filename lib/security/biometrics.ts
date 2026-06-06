import * as LocalAuthentication from 'expo-local-authentication';

export interface BiometricAvailability {
  isAvailable: boolean;
  biometricTypes: string[];
  hasEnrolled: boolean;
}

export async function checkBiometricAvailability(): Promise<BiometricAvailability> {
  try {
    const isAvailable = await LocalAuthentication.hasHardwareAsync();
    const hasEnrolled = await LocalAuthentication.isEnrolledAsync();
    const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();

    const biometricTypes = supportedTypes.map((t) => {
      if (t === LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION) return 'Face ID';
      if (t === LocalAuthentication.AuthenticationType.FINGERPRINT) return 'Touch ID';
      if (t === LocalAuthentication.AuthenticationType.IRIS) return 'Iris';
      return 'Biometric';
    });

    return { isAvailable, biometricTypes, hasEnrolled };
  } catch (error) {
    console.error('Failed to check biometric availability:', error);
    return { isAvailable: false, biometricTypes: [], hasEnrolled: false };
  }
}

export async function authenticateWithBiometrics(reason: string): Promise<boolean> {
  try {
    const availability = await checkBiometricAvailability();
    if (!availability.isAvailable || !availability.hasEnrolled) {
      return true;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: reason,
      fallbackLabel: 'Use PIN',
      disableDeviceFallback: false,
      cancelLabel: 'Cancel',
    });

    return result.success;
  } catch (error) {
    console.error('Biometric authentication failed:', error);
    return false;
  }
}
