import { Moon, Sun } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

export const Countdown = () => {
    // Mock timer for MVP
    const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 21, seconds: 28 });

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
                if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
                if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
                return prev;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <View className="bg-card-dark rounded-[24px] p-6 border border-white/5 relative overflow-hidden shadow-lg">
            {/* Background elements if needed */}
            <View className="absolute top-0 right-0 p-4 opacity-5 transform rotate-12">
                {/* Large decorative moon/icon could go here */}
                <Moon size={120} color="#FFD700" />
            </View>

            {/* Header */}
            <View className="flex-row items-center gap-2 mb-6">
                <Sun size={18} color="#FFD700" />
                <Text className="text-gray-400 font-medium text-xs uppercase tracking-widest">İFTAR&apos;A KALAN SÜRE</Text>
            </View>

            {/* Timer Boxes */}
            <View className="flex-row justify-center items-start gap-3 mb-6">
                <TimeBox value={timeLeft.hours} label="Saat" />
                <Text className="text-3xl font-bold text-antique-gold/60 mt-4">:</Text>
                <TimeBox value={timeLeft.minutes} label="Dakika" />
                <Text className="text-3xl font-bold text-antique-gold/60 mt-4">:</Text>
                <TimeBox value={timeLeft.seconds} label="Saniye" />
            </View>

            {/* Bottom Pill */}
            <View className="bg-[#0F172A] py-3 px-6 rounded-full self-center border border-white/5">
                <Text className="text-antique-gold font-bold text-sm">İftar Vakti: 19:23 (Tahmini)</Text>
            </View>
        </View>
    );
};

const TimeBox = ({ value, label }: { value: number; label: string }) => (
    <View className="items-center gap-2">
        <View className="w-[70px] h-[85px] bg-[#0F172A] rounded-2xl border border-white/5 items-center justify-center shadow-inner">
            <Text className="text-3xl font-bold text-white font-mono">
                {value.toString().padStart(2, "0")}
            </Text>
        </View>
        <Text className="text-[10px] text-gray-500 font-medium uppercase tracking-wide">{label}</Text>
    </View>
);
