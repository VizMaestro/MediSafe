import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BorderRadius, FontSize } from '../../constants/theme';

interface FamilyAvatarProps {
  name: string;
  color: string;
  size?: number;
  isSelected?: boolean;
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters = words.slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '');
  return letters.join('');
}

export default function FamilyAvatar({
  name,
  color,
  size = 48,
  isSelected = false,
}: FamilyAvatarProps): React.JSX.Element {
  const initials = getInitials(name);
  const fontSize = size * 0.38;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        isSelected && styles.selected,
      ]}
    >
      <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 1,
  },
  selected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: BorderRadius.sm,
    elevation: 4,
  },
});
