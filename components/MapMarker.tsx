import { useThemeColors } from '@/hooks/use-theme-color';
import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';

interface MapMarkerProps {
    isActive?: boolean;
    label?: string;
}

export function MapMarker({ isActive = false, label }: MapMarkerProps) {
    const colors = useThemeColors();
    const pulseScale = useSharedValue(1);

    React.useEffect(() => {
        if (isActive) {
            pulseScale.value = withRepeat(
                withTiming(1.5, { duration: 1000 }),
                -1,
                true
            );
        } else {
            pulseScale.value = 1;
        }
    }, [isActive, pulseScale]);

    const pulseStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale.value }],
        opacity: 2 - pulseScale.value,
    }));

    return (
        <View className="items-center">
            {/* Pulse Effect for Active Marker */}
            {isActive && (
                <Animated.View
                    style={pulseStyle}
                    className="absolute w-12 h-12 rounded-full bg-accent/30 dark:bg-accent-dark/30"
                />
            )}

            {/* Marker Icon */}
            <View className={`${isActive ? 'scale-125' : ''}`}>
                <MaterialIcons
                    name="location-on"
                    size={isActive ? 48 : 36}
                    color={isActive ? colors.accent : '#fff'}
                />
            </View>

            {/* Label */}
            {label && isActive && (
                <View className="bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded mt-1">
                    <Text className="text-accent dark:text-accent-dark text-xs font-bold">
                        {label}
                    </Text>
                </View>
            )}
        </View>
    );
}

export default MapMarker;
