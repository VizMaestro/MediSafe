import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { parseExpiryDate, formatExpiryForDisplay } from '../../lib/ocr/expiryParser';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

interface ExpiryOCRScannerProps {
  onDateConfirmed: (date: Date) => void;
  onClose: () => void;
}

export default function ExpiryOCRScanner({
  onDateConfirmed,
  onClose,
}: ExpiryOCRScannerProps): React.JSX.Element {
  const [permission, requestPermission] = useCameraPermissions();
  const [isProcessing, setIsProcessing] = useState(false);
  const cameraRef = useRef<React.ComponentRef<typeof CameraView>>(null);

  async function handleCapture(): Promise<void> {
    if (cameraRef.current === null || isProcessing) return;
    setIsProcessing(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8, base64: false });
      if (photo === undefined) {
        setIsProcessing(false);
        return;
      }

      const result = await TextRecognition.recognize(photo.uri);
      const fullText = result.text ?? '';

      const parsedDate = parseExpiryDate(fullText);

      if (parsedDate === null) {
        Alert.alert(
          'No date found',
          'Could not detect an expiry date. Please try again or enter manually.',
          [{ text: 'OK', onPress: () => setIsProcessing(false) }],
        );
        return;
      }

      const displayDate = formatExpiryForDisplay(parsedDate);

      Alert.alert(
        'Expiry date detected',
        `Found: ${displayDate}\n\nIs this correct?`,
        [
          {
            text: 'No, retry',
            onPress: () => setIsProcessing(false),
          },
          {
            text: 'Yes, use this',
            onPress: () => {
              setIsProcessing(false);
              onDateConfirmed(parsedDate);
            },
          },
        ],
      );
    } catch (error) {
      console.error('OCR capture failed:', error);
      Alert.alert('Error', 'Failed to process image. Please try again.');
      setIsProcessing(false);
    }
  }

  if (!permission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.messageText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.messageText}>Camera access is required.</Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={requestPermission}
          accessibilityRole="button"
          accessibilityLabel="Grant camera permission"
          accessibilityHint="Allows the app to use the camera to scan expiry dates"
        >
          <Text style={styles.primaryButtonText}>Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cancel"
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />

      <View style={styles.overlay}>
        <Text style={styles.instructionText}>Point camera at the expiry date on the package</Text>
        <View style={styles.targetBox} />
      </View>

      <View style={styles.footer}>
        {isProcessing ? (
          <View style={styles.processingContainer}>
            <ActivityIndicator color={Colors.surface} size="large" />
            <Text style={styles.processingText}>Reading expiry date...</Text>
          </View>
        ) : (
          <>
            <TouchableOpacity
              style={styles.captureButton}
              onPress={handleCapture}
              accessibilityRole="button"
              accessibilityLabel="Capture expiry date"
              accessibilityHint="Takes a photo and reads the expiry date using OCR"
            >
              <View style={styles.captureInner} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cancel expiry scan"
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    backgroundColor: '#000000',
    gap: Spacing.md,
  },
  messageText: {
    color: Colors.surface,
    fontSize: FontSize.md,
    textAlign: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  instructionText: {
    color: Colors.surface,
    fontSize: FontSize.md,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  targetBox: {
    width: 280,
    height: 100,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(33,150,243,0.1)',
  },
  footer: {
    position: 'absolute',
    bottom: Spacing.xl,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: Spacing.md,
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surface,
  },
  cancelButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  cancelText: {
    color: '#AAAAAA',
    fontSize: FontSize.md,
  },
  processingContainer: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  processingText: {
    color: Colors.surface,
    fontSize: FontSize.md,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.round,
  },
  primaryButtonText: {
    color: Colors.surface,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
});
