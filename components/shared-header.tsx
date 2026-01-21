import { useAuth } from '@/context/AuthContext';
import { db } from '@/firebaseConfig';
import { useLocation } from '@/hooks/use-location';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Link } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import { MapPin as MapPinLucide } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

interface SharedHeaderProps {
    title?: string;
    showProfile?: boolean;
    showLocation?: boolean;
}

export function SharedHeader({ title, showProfile = true, showLocation = true }: SharedHeaderProps) {
    const colors = useThemeColors();
    const { user } = useAuth();
    const { requestLocation, loading: locationLoading } = useLocation();
    const [profile, setProfile] = useState<{ displayName: string; location: string; coordinates?: { latitude: number; longitude: number } } | null>(null);

    useEffect(() => {
        if (user) {
            const fetchProfile = async () => {
                try {
                    const docRef = doc(db, "users", user.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        setProfile({
                            displayName: data.displayName || "Misafir",
                            location: data.location || "İstanbul",
                            coordinates: data.coordinates
                        });
                    }
                } catch (error) {
                    console.error("Error fetching profile:", error);
                }
            };
            fetchProfile();
        }
    }, [user]);

    const handleLocationPress = async () => {
        if (user) {
            const city = await requestLocation(user.uid);
            if (city) {
                const docRef = doc(db, "users", user.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setProfile(prev => ({
                        displayName: prev?.displayName || "Misafir",
                        location: city,
                        coordinates: data.coordinates
                    }));
                }
            }
        }
    };

    // If title is provided, show a simple centered title header
    if (title && !showProfile) {
        return (
            <View className="flex-row items-center justify-center px-6 pt-2 pb-4">
                <Text className="text-xl font-bold text-foreground dark:text-foreground-dark">{title}</Text>
            </View>
        );
    }

    return (
        <Link href="/profile" asChild>
            <TouchableOpacity className="flex-row items-center justify-between px-6 pt-2 pb-4">
                <View className="flex-row items-center gap-3">
                    <View className="w-12 h-12 bg-secondary dark:bg-secondary-dark rounded-full items-center justify-center border-2 border-accent dark:border-accent-dark relative">
                        <Image
                            source={{ uri: "https://avatar.iran.liara.run/public/boy" }}
                            className="w-full h-full rounded-full"
                        />
                        <View className="absolute bottom-0 right-0 w-3 h-3 bg-success dark:bg-success-dark rounded-full border border-background dark:border-background-dark" />
                    </View>
                    <View>
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-medium">Selamun Aleyküm,</Text>
                        <Text className="text-foreground dark:text-foreground-dark text-lg font-bold">{profile?.displayName || "Misafir"}</Text>
                    </View>
                </View>
                {showLocation && (
                    <TouchableOpacity
                        onPress={handleLocationPress}
                        disabled={locationLoading}
                        className="flex-row items-center bg-surface dark:bg-surface-dark px-3 py-1.5 rounded-full border border-border dark:border-border-dark"
                    >
                        <MapPinLucide size={14} color={colors.accent} />
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-bold ml-1">
                            {locationLoading ? "..." : (profile?.location?.toUpperCase() || "KONUM SEÇ")}
                        </Text>
                    </TouchableOpacity>
                )}
            </TouchableOpacity>
        </Link>
    );
}

// Export profile state for use in other components
export function useProfile() {
    const { user } = useAuth();
    const [profile, setProfile] = useState<{ displayName: string; location: string; coordinates?: { latitude: number; longitude: number } } | null>(null);

    useEffect(() => {
        if (user) {
            const fetchProfile = async () => {
                try {
                    const docRef = doc(db, "users", user.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        setProfile({
                            displayName: data.displayName || "Misafir",
                            location: data.location || "İstanbul",
                            coordinates: data.coordinates
                        });
                    }
                } catch (error) {
                    console.error("Error fetching profile:", error);
                }
            };
            fetchProfile();
        }
    }, [user]);

    return { profile, user };
}
