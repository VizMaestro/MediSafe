import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts,
  OpenSans_400Regular,
  OpenSans_600SemiBold,
  OpenSans_700Bold,
} from '@expo-google-fonts/open-sans';
import * as SplashScreen from 'expo-splash-screen';
import BiometricGate from '../components/ui/BiometricGate';
import { getOrCreateEncryptionKey } from '../lib/security/encryption';
import { initDatabase } from '../lib/db/migrations';
import { requestNotificationPermissions } from '../lib/notifications/scheduler';
import { useAppStore } from '../store/appStore';

// Keep splash visible while fonts load
SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout(): React.JSX.Element {
  const setDbReady = useAppStore((s) => s.setDbReady);

  const [fontsLoaded] = useFonts({
    OpenSans_400Regular,
    OpenSans_600SemiBold,
    OpenSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsLoaded]);

  useEffect(() => {
    async function bootstrap(): Promise<void> {
      try {
        const key = await getOrCreateEncryptionKey();
        await initDatabase(key);
        setDbReady(true);
        await requestNotificationPermissions();
      } catch (error) {
        console.error('Bootstrap failed:', error);
      }
    }
    bootstrap();
  }, [setDbReady]);

  // Render nothing until fonts are ready — avoids FOUT on lock screen
  if (!fontsLoaded) return <></>;

  return (
    <SafeAreaProvider>
      <PaperProvider>
        <BiometricGate>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(auth)/lock" />
            <Stack.Screen name="medicine/add" options={{ presentation: 'modal' }} />
            <Stack.Screen name="medicine/[id]" />
            <Stack.Screen name="prescription/add" options={{ presentation: 'modal' }} />
            <Stack.Screen name="prescription/[id]" />
            <Stack.Screen name="family/index" />
          </Stack>
        </BiometricGate>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
