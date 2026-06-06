// Logical icon names shared between iOS and Android implementations.
// Add new names here and map them in PlatformIcon.ios.tsx / PlatformIcon.android.tsx.

export type AppIconName =
  | 'add'
  | 'alert'
  | 'arrow-back'
  | 'barcode'
  | 'calendar'
  | 'camera'
  | 'check'
  | 'check-circle'
  | 'chevron-right'
  | 'close'
  | 'delete'
  | 'document'
  | 'edit'
  | 'face-id'       // iOS: faceid SF symbol  |  Android: face_unlock / face
  | 'fingerprint'   // iOS: touchid SF symbol  |  Android: fingerprint
  | 'home'
  | 'image'
  | 'info'
  | 'lock'
  | 'medical-bag'
  | 'people'
  | 'person'
  | 'person-add'
  | 'scan'
  | 'search'
  | 'settings'
  | 'share'
  | 'clock'
  | 'warning'
  | 'backspace'
  | 'notifications';

export interface PlatformIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
  accessibilityLabel?: string;
}
