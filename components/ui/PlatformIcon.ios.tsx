// iOS implementation — uses Apple SF Symbols via expo-symbols.
// Metro resolves this file automatically on iOS builds.
import React from 'react';
import { SymbolView, SFSymbol } from 'expo-symbols';
import { AppIconName, PlatformIconProps } from './PlatformIcon.types';

// Maps logical app icon names → SF Symbol names
const ICON_MAP: Record<AppIconName, SFSymbol> = {
  'add':          'plus',
  'alert':        'bell',
  'arrow-back':   'chevron.left',
  'barcode':      'barcode.viewfinder',
  'calendar':     'calendar',
  'camera':       'camera',
  'check':        'checkmark',
  'check-circle': 'checkmark.circle.fill',
  'chevron-right':'chevron.right',
  'close':        'xmark',
  'delete':       'trash',
  'document':     'doc.text',
  'edit':         'pencil',
  'face-id':      'faceid',
  'fingerprint':  'touchid',
  'home':         'house',
  'image':        'photo',
  'info':         'info.circle',
  'lock':         'lock',
  'medical-bag':  'cross.case',
  'people':       'person.2',
  'person':       'person',
  'person-add':   'person.badge.plus',
  'scan':         'viewfinder',
  'search':       'magnifyingglass',
  'settings':     'gearshape',
  'share':        'square.and.arrow.up',
  'clock':        'clock',
  'warning':      'exclamationmark.triangle',
  'backspace':    'delete.left',
  'notifications':'bell.badge',
};

export default function PlatformIcon({
  name,
  size = 24,
  color = '#000000',
  accessibilityLabel,
}: PlatformIconProps): React.JSX.Element {
  const symbolName = ICON_MAP[name] ?? 'questionmark.circle';
  return (
    <SymbolView
      name={symbolName}
      size={size}
      tintColor={color}
      type="hierarchical"
      accessibilityLabel={accessibilityLabel}
    />
  );
}
