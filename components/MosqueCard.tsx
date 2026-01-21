import { useThemeColors } from '@/hooks/use-theme-color';
import { MaterialIcons } from '@expo/vector-icons';
import { MapPin, Navigation } from 'lucide-react-native';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

export interface Mosque {
    id: string;
    name: string;
    description: string;
    distance: number; // in meters
    isOpen?: boolean;
    imageUrl?: string;
    latitude: number;
    longitude: number;
}

interface MosqueCardProps {
    mosque: Mosque;
    isActive?: boolean;
    onPress?: () => void;
    onDirections?: () => void;
}

export function MosqueCard({ mosque, isActive = false, onPress, onDirections }: MosqueCardProps) {
    const colors = useThemeColors();

    const formatDistance = (meters: number) => {
        if (meters < 1000) {
            return `${meters}m`;
        }
        return `${(meters / 1000).toFixed(1)}km`;
    };

    const getStatusBadge = () => {
        if (mosque.isOpen === undefined) return null;

        if (mosque.isOpen) {
            return (
                <View className="px-1.5 py-0.5 rounded bg-accent/20 dark:bg-accent-dark/20 border border-accent/20 dark:border-accent-dark/20">
                    <Text className="text-accent dark:text-accent-dark text-[10px] font-bold uppercase tracking-wider">
                        Açık
                    </Text>
                </View>
            );
        }

        return (
            <View className="px-1.5 py-0.5 rounded bg-green-900/40 border border-green-500/20">
                <Text className="text-green-400 text-[10px] font-bold uppercase tracking-wider">
                    Çok Yakın
                </Text>
            </View>
        );
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.9}
            className="w-[300px] rounded-2xl overflow-hidden"
        >
            <View className="bg-card dark:bg-card-dark border border-border dark:border-border-dark flex-row p-3 gap-3 rounded-2xl shadow-lg">
                {/* Left Info */}
                <View className="flex-1 justify-between py-1">
                    <View>
                        <View className="flex-row items-center gap-1 mb-1">
                            {getStatusBadge()}
                            <View className="flex-row items-center">
                                <MapPin size={12} color={colors.textMuted} />
                                <Text className="text-xs text-foreground-muted dark:text-foreground-muted-dark ml-0.5">
                                    {formatDistance(mosque.distance)}
                                </Text>
                            </View>
                        </View>
                        <Text className="text-foreground dark:text-foreground-dark text-lg font-bold leading-tight mb-1" numberOfLines={1}>
                            {mosque.name}
                        </Text>
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs" numberOfLines={2}>
                            {mosque.description}
                        </Text>
                    </View>

                    <TouchableOpacity
                        onPress={onDirections}
                        className={`mt-3 flex-row items-center justify-center gap-2 h-9 rounded-lg px-4 self-start ${isActive
                            ? 'bg-accent dark:bg-accent-dark'
                            : 'bg-secondary dark:bg-secondary-dark border border-border dark:border-border-dark'
                            }`}
                    >
                        <Navigation size={16} color={isActive ? colors.background : colors.accent} />
                        <Text className={`font-bold text-sm ${isActive ? 'text-background dark:text-background-dark' : 'text-foreground dark:text-foreground-dark'}`}>
                            Yol Tarifi
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Right Image */}
                <View className="w-24 h-28 rounded-xl overflow-hidden bg-gray-800">
                    {mosque.imageUrl ? (
                        <Image
                            source={{ uri: mosque.imageUrl }}
                            className="w-full h-full"
                            resizeMode="cover"
                        />
                    ) : (
                        <View className="w-full h-full items-center justify-center bg-secondary dark:bg-secondary-dark">
                            <MaterialIcons name="mosque" size={32} color={colors.accent} />
                        </View>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
}

export default MosqueCard;
