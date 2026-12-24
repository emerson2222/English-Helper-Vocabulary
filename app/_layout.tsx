import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { syncNow } from '../src/data/sync';
import { c } from '../src/theme';

export default function Layout() {
  const [loaded, error] = useFonts({ Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });
  useEffect(() => {
    syncNow();
    const timer = setInterval(syncNow, 30000);
    const sub = AppState.addEventListener('change', (state) => { if (state === 'active') syncNow(); });
    return () => { clearInterval(timer); sub.remove(); };
  }, []);
  if (!loaded && !error) return null;
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade_from_bottom', contentStyle: { backgroundColor: c.app } }} />
    </>
  );
}
