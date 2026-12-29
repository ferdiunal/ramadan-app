import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, deleteUser, onAuthStateChanged, signInAnonymously, signOut } from 'firebase/auth';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useDhikrStore } from "@/store/dhikr-store";
import { useFavoritesStore } from "@/store/favorites-store";
import { useSettingsStore } from "@/store/settings-store";
import { dbService } from "@/services/database.service";
import { auth, db } from '../firebaseConfig';

interface PrayerLocation {
    location: string;
    coordinates: { latitude: number; longitude: number };
}

interface Profile extends Partial<PrayerLocation> {
    displayName?: string;
}

export const ONBOARDING_KEY = '@onboarding_complete';
const LOCATION_KEY = '@prayer_location';

interface AuthContextType {
    user: User | null;
    profile: Profile;
    updateLocation: (location: PrayerLocation) => Promise<void>;
    loading: boolean;
    signInAnonymously: () => Promise<void>;
    logout: () => Promise<void>;
    deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    profile: {},
    updateLocation: async () => {},
    loading: true,
    signInAnonymously: async () => { },
    logout: async () => { },
    deleteAccount: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const [profile, setProfile] = useState<Profile>({});
    const [localLocation, setLocalLocation] = useState<PrayerLocation>();

    useEffect(() => {
        AsyncStorage.getItem(LOCATION_KEY).then(value => {
            if (value) setLocalLocation(current => current ?? JSON.parse(value));
        }).catch(console.warn);
    }, []);

    useEffect(() => {
        if (!user) return;
        let active = true;
        getDoc(doc(db, "users", user.uid)).then(snapshot => {
            if (active && snapshot.exists()) {
                const { displayName, location, coordinates } = snapshot.data();
                setProfile({ displayName, location, coordinates });
            }
        }).catch(console.warn);
        return () => { active = false; };
    }, [user]);

    const updateLocation = async (location: PrayerLocation) => {
        setLocalLocation(location);
        await AsyncStorage.setItem(LOCATION_KEY, JSON.stringify(location));
        if (user) {
            void setDoc(doc(db, "users", user.uid), {
                ...location, updatedAt: new Date()
            }, { merge: true }).catch(console.warn);
        }
    };

    useEffect(() => {
        let active = true;
        const timeout = setTimeout(() => setLoading(false), 4000);
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setProfile({});
            if (user) {
                clearTimeout(timeout);
                setLoading(false);
            } else {
                signInAnonymously(auth).catch(() => {
                    if (active) setLoading(false);
                });
            }
        });

        return () => {
            active = false;
            clearTimeout(timeout);
            unsubscribe();
        };
    }, []);

    const signIn = async () => {
        try {
            await signInAnonymously(auth);
        } catch (error) {
            console.error("Error signing in anonymously:", error);
        }
    };

    const resetSession = async () => {
        setLocalLocation(undefined);
        setProfile({});
        await AsyncStorage.multiRemove([ONBOARDING_KEY, LOCATION_KEY]);
    };

    const logout = async () => {
        await signOut(auth);
        await resetSession();
    };

    const deleteAccount = async () => {
        if (auth.currentUser) await deleteUser(auth.currentUser);
        await dbService.init();
        await dbService.clearAll();
        useDhikrStore.setState(useDhikrStore.getInitialState());
        useFavoritesStore.setState(useFavoritesStore.getInitialState());
        useSettingsStore.setState({ ...useSettingsStore.getInitialState(), loading: false });
        const keys = await AsyncStorage.getAllKeys();
        await AsyncStorage.multiRemove(keys.filter(key =>
            key.startsWith("@dietary/") || key.startsWith("dhikr_state_") ||
            ["@migration_v1_complete", "@favorites_v1", "@notification_settings"].includes(key)
        ));
        await resetSession();
    };

    return (
        <AuthContext.Provider value={{ user, profile: { ...profile, ...localLocation }, updateLocation, loading, signInAnonymously: signIn, logout, deleteAccount }}>
            {children}
        </AuthContext.Provider>
    );
}
