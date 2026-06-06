// Android implementation — uses Google Material Icons via @expo/vector-icons.
// Metro resolves this file automatically on Android builds.
import React from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import { AppIconName, PlatformIconProps } from './PlatformIcon.types';

type MaterialIconName = React.ComponentProps<typeof MaterialIcons>['name'];

// Maps logical app icon names → Google Material icon names
const ICON_MAP: Record<AppIconName, MaterialIconName> = {
  'add':          'add',
  'alert':        'notifications',
  'arrow-back':   'arrow-back',
  'barcode':      'qr-code-scanner',
  'calendar':     'calendar-today',
  'camera':       'camera-alt',
  'check':        'check',
  'check-circle': 'check-circle',
  'chevron-right':'chevron-right',
  'close':        'close',
  'delete':       'delete',
  'document':     'description',
  'edit':         'edit',
  'face-id':      'face',
  'fingerprint':  'fingerprint',
  'home':         'home',
  'image':        'image',
  'info':         'info',
  'lock':         'lock',
  'medical-bag':  'medical-services',
  'people':       'people',
  'person':       'person',
  'person-add':   'person-add',
  'scan':         'document-scanner',
  'search':       'search',
  'settings':     'settings',
  'share':        'share',
  'clock':        'access-time',
  'warning':      'warning',
  'backspace':    'backspace',
  'notifications':'notifications',
};

export default function PlatformIcon({
  name,
  size = 24,
  color = '#000000',
  accessibilityLabel,
}: PlatformIconProps): React.JSX.Element {
  const iconName = ICON_MAP[name] ?? 'help-outline';
  return (
    <MaterialIcons
      name={iconName}
      size={size}
      color={color}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
