import { DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { KhataProvider, useKhata } from '@/data/khataStore';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { hasSeenLanding, isAuthenticated, hasSeenGuide, isUnlocked } = useKhata();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    const current = segments[0];

    if (!hasSeenLanding) {
      if (current !== 'landing') router.replace('/landing');
      return;
    }

    if (!isAuthenticated || !isUnlocked) {
      if (current !== 'auth') router.replace('/auth');
      return;
    }

    if (!hasSeenGuide) {
      if (current !== 'guide') router.replace('/guide');
      return;
    }

    if (current === 'landing' || current === 'auth' || current === 'guide') {
      router.replace('/(tabs)');
    }
  }, [hasSeenLanding, isAuthenticated, hasSeenGuide, isUnlocked, router, segments]);

  return (
    <Stack>
      <Stack.Screen name="landing" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="guide" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="borrower/[id]" options={{ title: 'Borrower Details' }} />
      <Stack.Screen name="loan/[id]" options={{ title: 'Loan Details' }} />
      <Stack.Screen name="loan/form" options={{ title: 'Loan' }} />
      <Stack.Screen name="loan/payment" options={{ title: 'Record Payment' }} />
      <Stack.Screen name="loan/delay" options={{ title: 'Record Delay' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <KhataProvider>
        <RootNavigator />
      </KhataProvider>
    </ThemeProvider>
  );
}
