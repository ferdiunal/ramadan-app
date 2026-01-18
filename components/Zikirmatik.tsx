import * as Haptics from "expo-haptics";
import { RotateCcw } from "lucide-react-native";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

export const Zikirmatik = () => {
    const [count, setCount] = useState(0);

    const handlePress = () => {
        setCount((prev) => prev + 1);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handleReset = () => {
        setCount(0);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    return (
        <View className="bg-card-dark rounded-[24px] p-6 border border-white/5 shadow-lg min-h-[250px] relative">
            <View className="flex-row justify-between items-center mb-2">
                <Text className="text-gray-400 font-medium text-base">Zikirmatik</Text>
                <TouchableOpacity onPress={handleReset} className="p-2 bg-white/5 rounded-full">
                    <RotateCcw size={16} color="#94A3B8" />
                </TouchableOpacity>
            </View>

            <View className="flex-1 items-center justify-center py-4">
                {/* Outer Ring */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handlePress}
                    className="w-40 h-40 rounded-full border-4 border-antique-gold/90 items-center justify-center shadow-[0_0_30px_rgba(255,215,0,0.15)]"
                    style={{
                        backgroundColor: '#0F172A' // Inner dark background
                    }}
                >
                    {/* Inner Content */}
                    <Text className="text-5xl font-mono text-white tracking-widest font-light">
                        {count}
                    </Text>
                </TouchableOpacity>
            </View>

            <Text className="text-center text-antique-gold font-medium text-sm mt-2">Dokun ve Hisset</Text>
        </View>
    );
};
