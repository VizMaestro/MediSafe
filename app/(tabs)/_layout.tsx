import React from 'react';
import { Tabs } from 'expo-router';
import PlatformIcon from '../../components/ui/PlatformIcon';
import { Colors } from '../../constants/theme';

export default function TabsLayout(): React.JSX.Element {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          borderTopColor: Colors.border,
          backgroundColor: Colors.surface,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home tab',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <PlatformIcon name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="prescriptions"
        options={{
          title: 'Prescriptions',
          tabBarAccessibilityLabel: 'Prescriptions tab',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <PlatformIcon name="document" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alerts',
          tabBarAccessibilityLabel: 'Alerts tab',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <PlatformIcon name="alert" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarAccessibilityLabel: 'Settings tab',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <PlatformIcon name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
