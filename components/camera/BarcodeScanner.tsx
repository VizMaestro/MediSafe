import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCAN_BOX_SIZE = SCREEN_WIDTH * 0.7;
const DEBOUNCE_MS = 1500;

export default function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps): React.JSX.Element {
  const [permission, requestPermission] = useCameraPermissions();
  const lastScanTime = useRef<number>(0);
  const [scanned, setScanned] = useState(false);

  // Scan line animation using RN built-in Animated
  const scanLineY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineY, {
          toValue: SCAN_BOX_SIZE - 4,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(scanLineY, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [scanLineY]);

  async function handleBarcodeScan({ data }: { data: string }): Promise<void> {
    const now = Date.now();
    if (now - lastScanTime.current < DEBOUNCE_MS) return;
    if (scanned) return;
    lastScanTime.current = now;
    setScanned(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onScan(data);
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
        <Text style={styles.messageText}>Camera permission is required to scan barcodes.</Text>
        <TouchableOpacity
          style={styles.permButton}
          onPress={requestPermission}
          accessibilityRole="button"
          accessibilityLabel="Grant camera permission"
          accessibilityHint="Allows the app to use the camera for barcode scanning"
        >
          <Text style={styles.permButtonText}>Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.manualButton}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Enter medicine details manually"
          accessibilityHint="Closes the scanner and returns to the manual entry form"
        >
          <Text style={styles.manualText}>Enter manually instead</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'code128', 'code39', 'qr'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScan}
      />

      <View style={styles.overlay}>
        <View
          style={styles.scanBox}
          accessibilityLabel="Barcode scanning area"
          accessibilityHint="Align the medicine barcode within this frame"
        >
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
          <Animated.View
            style={[styles.scanLine, { transform: [{ translateY: scanLineY }] }]}
          />
        </View>
        <Text style={styles.hint}>Align barcode within the frame</Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.manualButton}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Enter medicine details manually"
          accessibilityHint="Closes the scanner and returns to the manual entry form"
        >
          <Text style={styles.manualText}>Enter manually instead</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cancel barcode scan"
        >
          <Text style={styles.closeText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const CORNER_SIZE = 20;
const CORNER_THICKNESS = 3;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    backgroundColor: '#000000',
    gap: Spacing.md,
  },
  messageText: { color: Colors.surface, fontSize: FontSize.md, textAlign: 'center' },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  scanBox: { width: SCAN_BOX_SIZE, height: SCAN_BOX_SIZE, position: 'relative', overflow: 'hidden' },
  corner: { position: 'absolute', width: CORNER_SIZE, height: CORNER_SIZE, borderColor: Colors.surface },
  cornerTL: { top: 0, left: 0, borderTopWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS },
  cornerTR: { top: 0, right: 0, borderTopWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.primary,
    opacity: 0.8,
  },
  hint: { marginTop: Spacing.lg, color: Colors.surface, fontSize: FontSize.sm, opacity: 0.8 },
  footer: {
    position: 'absolute',
    bottom: Spacing.xl,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: Spacing.md,
  },
  manualButton: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.round,
  },
  manualText: { color: Colors.surface, fontSize: FontSize.md },
  closeButton: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm },
  closeText: { color: '#AAAAAA', fontSize: FontSize.md },
  permButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.round,
  },
  permButtonText: { color: Colors.surface, fontSize: FontSize.md, fontWeight: '600' },
});
