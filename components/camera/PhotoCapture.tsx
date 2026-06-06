import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

interface PhotoCaptureProps {
  onCapture: (uri: string) => void;
  onClose: () => void;
}

const PHOTO_DIR = `${FileSystem.documentDirectory ?? ''}medisafe/photos/`;
const PHOTO_MAX_DIMENSION = 800;
const PHOTO_QUALITY = 0.75;

async function ensurePhotoDirExists(): Promise<void> {
  const dirInfo = await FileSystem.getInfoAsync(PHOTO_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(PHOTO_DIR, { intermediates: true });
  }
}

export default function PhotoCapture({ onCapture, onClose }: PhotoCaptureProps): React.JSX.Element {
  const [permission, requestPermission] = useCameraPermissions();
  const [isSaving, setIsSaving] = useState(false);
  const cameraRef = useRef<React.ComponentRef<typeof CameraView>>(null);

  async function handleCapture(): Promise<void> {
    if (cameraRef.current === null || isSaving) return;
    setIsSaving(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 1, base64: false });
      if (photo === undefined) {
        setIsSaving(false);
        return;
      }

      const manipulated = await ImageManipulator.manipulateAsync(
        photo.uri,
        [{ resize: { width: PHOTO_MAX_DIMENSION, height: PHOTO_MAX_DIMENSION } }],
        { compress: PHOTO_QUALITY, format: ImageManipulator.SaveFormat.JPEG },
      );

      await ensurePhotoDirExists();
      const filename = `${Date.now()}.jpg`;
      const destUri = `${PHOTO_DIR}${filename}`;
      await FileSystem.moveAsync({ from: manipulated.uri, to: destUri });

      onCapture(destUri);
    } catch (error) {
      console.error('Photo capture failed:', error);
      setIsSaving(false);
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
        <Text style={styles.messageText}>Camera access is required to capture photos.</Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={requestPermission}
          accessibilityRole="button"
          accessibilityLabel="Grant camera permission"
          accessibilityHint="Allows the app to use the camera to take prescription photos"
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

      <View style={styles.footer}>
        {isSaving ? (
          <View style={styles.savingContainer}>
            <ActivityIndicator color={Colors.surface} size="large" />
            <Text style={styles.savingText}>Saving photo...</Text>
          </View>
        ) : (
          <>
            <TouchableOpacity
              style={styles.captureButton}
              onPress={handleCapture}
              accessibilityRole="button"
              accessibilityLabel="Take photo"
              accessibilityHint="Captures a photo of the medicine package or prescription"
            >
              <View style={styles.captureInner} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cancel photo capture"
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
  savingContainer: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  savingText: {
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
