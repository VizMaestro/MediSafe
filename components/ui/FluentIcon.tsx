// Thin wrapper around @fluentui/react-native-icons that provides a consistent
// size/color API matching the Ionicons usage it replaces.
import React from 'react';
import * as FluentIcons from '@fluentui/react-native-icons';
import { Colors } from '../../constants/theme';

export type FluentIconName = keyof typeof FluentIcons;

interface FluentIconProps {
  name: FluentIconName;
  size?: number;
  color?: string;
}

export default function FluentIcon({
  name,
  size = 24,
  color = Colors.textPrimary,
}: FluentIconProps): React.JSX.Element {
  const IconComponent = FluentIcons[name] as React.ComponentType<{ width: number; height: number; color?: string }>;
  if (!IconComponent) {
    // Fallback: render nothing if icon name not found
    return <></>;
  }
  return <IconComponent width={size} height={size} color={color} />;
}
