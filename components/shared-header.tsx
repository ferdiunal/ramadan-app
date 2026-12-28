import { useAuth } from '@/context/AuthContext';
import { useLocation } from '@/hooks/use-location';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Link } from 'expo-router';
import { MapPin as MapPinLucide } from 'lucide-react-native';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

interface SharedHeaderProps {
    title?: string;
    showProfile?: boolean;
    showLocation?: boolean;
}

export function SharedHeader({ title, showProfile = true, showLocation = true }: SharedHeaderProps) {
    const colors = useThemeColors();
    const { profile } = useAuth();
    const { requestLocation, loading: locationLoading } = useLocation();

    // If title is provided, show a simple centered title header
    if (title && !showProfile) {
        return (
            <View className="flex-row items-center justify-center px-6 pt-2 pb-4">
                <Text className="text-xl font-bold text-foreground dark:text-foreground-dark">{title}</Text>
            </View>
        );
    }

    return (
        <View className="flex-row items-center justify-between px-6 pt-2 pb-4">
            <Link href="/profile" asChild>
                <TouchableOpacity accessibilityLabel="Profil" className="flex-row items-center gap-3">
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
                </TouchableOpacity>
            </Link>
                {showLocation && (
                    <TouchableOpacity
                        accessibilityLabel="Konumu güncelle"
                        onPress={requestLocation}
                        disabled={locationLoading}
                        className="flex-row items-center bg-surface dark:bg-surface-dark px-3 py-1.5 rounded-full border border-border dark:border-border-dark"
                    >
                        <MapPinLucide size={14} color={colors.accent} />
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-bold ml-1">
                            {locationLoading ? "..." : (profile.location?.toLocaleUpperCase("tr-TR") || "İSTANBUL")}
                        </Text>
                    </TouchableOpacity>
                )}
        </View>
    );
}
