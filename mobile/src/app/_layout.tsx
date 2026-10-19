import {
  Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, Inter_900Black, useFonts,
} from '@expo-google-fonts/inter';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { IntroAnimation } from '@/components/intro-animation';
import { WelcomeBack } from '@/components/welcome-back';
import { Brand } from '@/constants/brand';
import { AppStateProvider } from '@/lib/app-state';
import { OpeningContext } from '@/lib/opening';
import { PortfolioProvider } from '@/lib/portfolio';
import { ProgressProvider } from '@/lib/progress';

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: Brand.primary, background: Brand.background, card: Brand.background },
};

/**
 * Root navigator: the tab bar, plus the coin detail screen that opens on top of it.
 * PortfolioProvider shares the user's portfolio with every screen.
 */

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, Inter_900Black,
  });
  // Each time the app opens: the fox bumps into the lamppost.
  // Coming back after leaving it in the background: the "Coucou toi" animation.
  const [opening, setOpening] = useState<'launch' | 'back' | null>('launch');
  const leftAt = useRef<number | null>(null);

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  // Say hi each time the user comes back to the app
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') leftAt.current = Date.now();
      if (state === 'active' && leftAt.current) setOpening('back'); // back from the background = "Coucou toi"
      if (state === 'active') leftAt.current = null;
    });
    return () => sub.remove();
  }, []);

  function openingDone() {
    setOpening(null);
  }

  if (!fontsLoaded) return null; // the splash screen stays up meanwhile

  return (
    <ThemeProvider value={theme}>
      <AppStateProvider>
      <PortfolioProvider>
      <ProgressProvider>
        <StatusBar style="dark" />
        <OpeningContext.Provider value={opening !== null}>
        <Stack screenOptions={{ headerTintColor: Brand.primary, headerShadowVisible: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="sign-in" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="auth-callback" options={{ headerShown: false }} />
          <Stack.Screen name="coin/[id]" options={{ title: '', headerBackTitle: 'Retour' }} />
          <Stack.Screen name="account" options={{ title: '', headerBackTitle: 'Retour' }} />
          <Stack.Screen name="legal" options={{ title: '', headerBackTitle: 'Retour' }} />
          <Stack.Screen name="finances" options={{ title: '', headerBackTitle: 'Accueil' }} />
          <Stack.Screen name="game/[id]" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
          <Stack.Screen name="lesson/[id]" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
        </Stack>
        </OpeningContext.Provider>
        {opening === 'launch' && <IntroAnimation onDone={openingDone} />}
        {opening === 'back' && <WelcomeBack onDone={openingDone} />}
      </ProgressProvider>
      </PortfolioProvider>
      </AppStateProvider>
    </ThemeProvider>
  );
}
