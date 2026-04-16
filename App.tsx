import React, { useCallback, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useFonts, Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import * as SplashScreen from 'expo-splash-screen';
import { useAzan } from './src/hooks/useAzan';


SplashScreen.preventAutoHideAsync();

export default function App() {
  useAzan();
  const [fontsLoaded] = useFonts({
    'QuranFont': Amiri_400Regular,
    'QuranFontBold': Amiri_700Bold,
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {

      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider onLayout={onLayoutRootView}>
      <NavigationContainer>
        <RootNavigator />
        <StatusBar style="dark" />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}