import { usePrayerReminders } from "@/hooks/use-prayer-reminders";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../global.css";

import { ProfileProvider } from "@/context/ProfileContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { migrationService } from "../services/migration.service";
import { migrateLocalProfile } from "../services/local-profile-migration";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// Configure splash screen animation
SplashScreen.setOptions({
  duration: 1000,
  fade: true,
});

function PrayerReminders() {
  usePrayerReminders();
  return null;
}

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const initApp = async () => {
      try {
        await migrationService.migrateIfNeeded();
        await migrateLocalProfile();
      } catch (e) {
        console.error(e);
      } finally {
        setReady(true);
      }
    };
    initApp();
  }, []);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  // Read saved settings only after migration, and render local dates on the client.
  if (!ready) return null;

  const isDark = colorScheme === "dark";

  return (
    <View className={`flex-1 ${isDark ? "dark" : ""}`}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ProfileProvider>
            <PrayerReminders />
            <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="modal" options={{ presentation: 'modal', headerShown: false }} />
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="onboarding" options={{ headerShown: false }} />
                <Stack.Screen name="profile" options={{ headerShown: false }} />
                <Stack.Screen name="eid-greeting" options={{ headerShown: false }} />
                <Stack.Screen name="eid-card-maker" options={{ headerShown: false }} />
                <Stack.Screen name="notifications" options={{ headerShown: false }} />
                <Stack.Screen name="special-messages" options={{ headerShown: false }} />
                <Stack.Screen name="+not-found" />
              </Stack>
              <StatusBar style={isDark ? "light" : "dark"} />
            </ThemeProvider>
          </ProfileProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </View>
  );
}
