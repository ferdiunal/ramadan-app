import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { dbService } from "@/services/database.service";
import { flushDhikr, useDhikrStore } from "@/store/dhikr-store";
import { useFavoritesStore } from "@/store/favorites-store";
import { useSettingsStore } from "@/store/settings-store";

interface PrayerLocation {
    location: string;
    coordinates: { latitude: number; longitude: number };
}

export const ONBOARDING_KEY = "@onboarding_complete";
const LOCATION_KEY = "@prayer_location";
const AVATAR_KEY = "@ramazan/avatar";

interface LocalProfile {
    profile: Partial<PrayerLocation>;
    avatar?: string;
    updateLocation: (location: PrayerLocation) => Promise<void>;
    updateAvatar: (uri: string) => Promise<void>;
    clearData: () => Promise<void>;
}

const ProfileContext = createContext<LocalProfile | null>(null);

export function useProfile() {
    const context = useContext(ProfileContext);
    if (!context) throw new Error("ProfileProvider is missing");
    return context;
}

export function ProfileProvider({ children }: { children: ReactNode }) {
    const [profile, setProfile] = useState<Partial<PrayerLocation>>({});
    const [avatar, setAvatar] = useState<string>();
    const [ready, setReady] = useState(false);

    useEffect(() => {
        AsyncStorage.multiGet([LOCATION_KEY, AVATAR_KEY]).then(([[, location], [, image]]) => {
            if (image) setAvatar(image);
            if (location) setProfile(JSON.parse(location) ?? {});
        }).catch(console.warn).finally(() => setReady(true));
    }, []);

    const updateLocation = async (location: PrayerLocation) => {
        setProfile(location);
        await AsyncStorage.setItem(LOCATION_KEY, JSON.stringify(location));
    };

    const updateAvatar = async (uri: string) => {
        await AsyncStorage.setItem(AVATAR_KEY, uri);
        setAvatar(uri);
    };

    const clearData = async () => {
        await flushDhikr();
        await dbService.init();
        await dbService.clearAll();
        const keys = await AsyncStorage.getAllKeys();
        const profileKeys = [ONBOARDING_KEY, LOCATION_KEY, AVATAR_KEY, "@migration_v1_complete",
            "@favorites_v1", "@notification_settings"];
        await AsyncStorage.multiRemove(keys.filter(key =>
            key.startsWith("@dietary/") || key.startsWith("dhikr_state_") ||
            key.startsWith("@ramazan/guide/") || profileKeys.includes(key)
        ));
        useDhikrStore.setState(useDhikrStore.getInitialState());
        useFavoritesStore.setState(useFavoritesStore.getInitialState());
        useSettingsStore.setState({ ...useSettingsStore.getInitialState(), loading: false });
        setProfile({});
        setAvatar(undefined);
    };

    if (!ready) return null;
    return (
        <ProfileContext.Provider value={{ profile, avatar, updateLocation, updateAvatar, clearData }}>
            {children}
        </ProfileContext.Provider>
    );
}
