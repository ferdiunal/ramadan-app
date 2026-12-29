import AsyncStorage from "@react-native-async-storage/async-storage";
import { ONBOARDING_KEY } from "@/context/ProfileContext";
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColors } from '@/hooks/use-theme-color';

const ONBOARDING_DATA = [
    {
        id: 'welcome',
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuChoBEVr_bi3RYAXASWzc2J9NQhy6d84VZU74Y7U_wMu91H2_CkkUWgbVhgUdU7Er239qTr1YDa8yqu5Ul8Hj5_ICw6k6HjGOROroajjBIHx3Cj0nZZiysRJifwoP6oxhpX-E2mctQCW06eK98pmaZAyeeyxoY1vl__w_qsoFtmCBXbu6AHo4yoW-KH5rsNg3uzUokBvXonrrLT5si91QxKmb77Qv0H5rHqL7BngEIsWtMsZWSm6sepyfo8_NDODmOTeoZqixGFs14",
        title: "Ramazan Yolculuğunuza Hoş Geldiniz",
        description: "Maneviyatınızı güçlendirecek dualar ve doğru namaz vakitleriyle Ramazan'ın huzurunu hissedin.",
        buttonText: "Sonraki",
    },
    {
        id: 'assistant',
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAK-LyE4CK4Ij2jNu-MbaIHYb6KhrnED_xkS6srsLLiY22pG2yBF5_HYS3uDrF2kljVOt5Ph2N4zi97_NGf5BDnVE_6U4CNyS37C3znFxXdkiAceqINNnBJeNREWJV2ZbLJe4sCGFvkwv8Nq2tyDh_vwotwy11GDs5q5nKHqITa3Vm2_xN8qG3t6BvfCNgFdL5C6CoextVQQaFmQ87IrcM6Z26-4HqEbPfL-VfMHWhL4wzMaI5F3_4q7UbYnqjJbjf56lOJH4z7YfQ",
        title: "Size Özel AI Asistanı",
        description: "Beslenme tercihlerinize göre her güne özel iftar menüleri ve ilham verici içerikler alın.",
        buttonText: "Sonraki",
    },
    {
        id: 'organization',
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCbfaJnLFKcT5VN-Ysk-JoTVhHxUxnstU1FJhWPOShjHozColiS3ehyfyZ7FcG7G-ShzV_SPZ-9Ae4aYQ9m-6wNVBzUo0DFybcDkOxI8gehnlOH7w8WtnIiure_ZP26XzT5ltle5J8GdQPeNVzd0ass71JUqMwHvzwwm7tUgsxNVlgFfPPZ4o0aN7uC4Vp7WKF7YH3PPQWl4xIHaf8ndCluMj2FVf5wzlccQEXTcraFPUviR4qn6gRgzGDtDGzltrZ3pIc3xVS2USA",
        title: "Her Şey Kontrol Altında",
        description: "Alışveriş listelerinizi hazırlayın, iftar vakitlerini kaçırmamak için bildirimlerinizi kurun.",
        buttonText: "Başlayalım",
    }
];

export default function OnboardingScreen() {
    const router = useRouter();
    const { width } = useWindowDimensions();
    const swiperRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const colors = useThemeColors();
    const { colorScheme } = useColorScheme();
    const isDark = colorScheme === 'dark';

    const handleNext = () => {
        if (currentIndex < ONBOARDING_DATA.length - 1) {
            const nextIndex = currentIndex + 1;
            swiperRef.current?.scrollTo({ x: nextIndex * width });
            setCurrentIndex(nextIndex);
        } else {
            router.push('/onboarding/preferences');
        }
    };

    const handleSkip = async () => {
        await AsyncStorage.setItem(ONBOARDING_KEY, "1").catch(console.warn);
        router.replace('/(tabs)/home');
    };

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <StatusBar style={isDark ? "light" : "dark"} />

            {/* Top Bar with Skip */}
            <SafeAreaView className="absolute top-0 w-full z-50 flex-row justify-end pr-4">
                <TouchableOpacity onPress={handleSkip} className="px-4 py-2">
                    <Text className="text-accent dark:text-accent-dark text-base font-semibold tracking-wide">Atla</Text>
                </TouchableOpacity>
            </SafeAreaView>

            <ScrollView
                horizontal
                pagingEnabled
                ref={swiperRef}
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={({ nativeEvent }) => {
                    setCurrentIndex(Math.round(nativeEvent.contentOffset.x / width));
                }}
            >
                {ONBOARDING_DATA.map(item => (
                    <View key={item.id} style={{ width }} className="relative">
                        {/* Background Color */}
                        <View className="absolute inset-0 bg-background dark:bg-background-dark" />

                        {/* Content Container */}
                        <View className="flex-1 items-center justify-center px-6">

                            {/* Image Section */}
                            <View className="w-full aspect-square max-w-[500px] mb-8 relative items-center justify-center">
                                {/* Glow Effect */}
                                <View className="absolute inset-0 bg-accent/10 dark:bg-accent-dark/10 blur-[80px] rounded-full" />

                                <View className="relative w-full h-full overflow-hidden rounded-[40px] bg-card/50 dark:bg-card-dark/50 border border-border dark:border-border-dark items-center justify-center shadow-2xl">
                                    <Image
                                        source={{ uri: item.image }}
                                        className="w-full h-full"
                                        resizeMode="contain"
                                    />
                                </View>
                            </View>

                            {/* Text Section */}
                            <View className="w-full items-center">
                                <Text className="text-foreground dark:text-foreground-dark text-3xl font-bold text-center mb-4 leading-tight tracking-tight">
                                    {item.title}
                                </Text>
                                <Text className="text-foreground-muted dark:text-foreground-muted-dark text-lg text-center leading-relaxed px-2">
                                    {item.description}
                                </Text>
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>
            <View className="absolute bottom-32 self-center flex-row gap-2">
                {ONBOARDING_DATA.map((item, index) => (
                    <View key={item.id} style={{
                        height: 8, borderRadius: 4,
                        width: currentIndex === index ? 24 : 8,
                        backgroundColor: currentIndex === index ? colors.accent : colors.border,
                    }} />
                ))}
            </View>

            {/* Bottom Button Area */}
            <View className="absolute bottom-12 left-0 right-0 px-6">
                <TouchableOpacity
                    onPress={handleNext}
                    className="w-full bg-accent dark:bg-accent-dark py-4 rounded-xl shadow-lg active:scale-[0.98] items-center justify-center flex-row gap-2"
                >
                    <Text className="text-background dark:text-background-dark font-bold text-lg">
                        {currentIndex === ONBOARDING_DATA.length - 1 ? 'Başlayalım' : 'Sonraki'}
                    </Text>
                    {currentIndex === ONBOARDING_DATA.length - 1 && (
                        <MaterialIcons name="arrow-forward" size={24} color={colors.background} />
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}
