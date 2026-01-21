/**
 * Özel Gün Mesajları Ana Ekranı
 * 
 * Kullanıcının özel günleri görebildiği ve mesaj oluşturmak için seçim yapabildiği ekran.
 */

import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHeader } from '@/components/PageHeader';
import { SharedHeader } from '@/components/shared-header';
import { SPECIAL_DAY_CATEGORIES } from '@/contents/special-day-templates';
import { useSpecialDays, type SpecialDayWithCountdown } from '@/hooks/use-special-days';
import { useThemeColors } from '@/hooks/use-theme-color';

// Özel Gün Kartı Bileşeni
const SpecialDayCard = ({
    day,
    onPress,
    size = 'normal'
}: {
    day: SpecialDayWithCountdown;
    onPress: () => void;
    size?: 'normal' | 'large';
}) => {
    const colors = useThemeColors();
    const isLarge = size === 'large';

    return (
        <TouchableOpacity
            onPress={onPress}
            className={`${isLarge ? 'flex-1' : 'w-28'} mr-3`}
            activeOpacity={0.8}
        >
            <LinearGradient
                colors={day.backgrounds as [string, string, ...string[]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className={`rounded-2xl ${isLarge ? 'p-5' : 'p-4'} ${isLarge ? 'h-36' : 'h-28'}`}
            >
                {/* Badge */}
                {day.isToday && (
                    <View className="absolute top-2 right-2 bg-white/90 px-2 py-0.5 rounded-full">
                        <Text className="text-[10px] font-bold text-gray-800">BUGÜN</Text>
                    </View>
                )}

                {/* Emoji */}
                <Text className={`${isLarge ? 'text-4xl' : 'text-2xl'} mb-2`}>{day.emoji}</Text>

                {/* İsim */}
                <Text
                    className={`text-white font-bold ${isLarge ? 'text-lg' : 'text-sm'} mb-1`}
                    numberOfLines={2}
                >
                    {day.nameShort}
                </Text>

                {/* Geri sayım */}
                {!day.isToday && (
                    <Text className="text-white/80 text-xs font-medium">
                        {day.daysUntil} gün
                    </Text>
                )}
            </LinearGradient>
        </TouchableOpacity>
    );
};

export default function SpecialMessagesScreen() {
    const colors = useThemeColors();
    const { todaySpecialDay, upcomingDays, getDaysByCategory, allDays } = useSpecialDays();

    const handleDayPress = (dayId: string) => {
        router.push({
            pathname: '/message-creator',
            params: { dayId }
        });
    };

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Header */}
                <SharedHeader />

                {/* Page Title */}
                {/* Page Title */}
                {/* Page Title */}
                <PageHeader
                    title="Özel Gün Mesajları"
                    subtitle="Sevdiklerinize özel mesajlar gönderin"
                />

                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{ paddingBottom: 100 }}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Bugün Özel Gün Varsa */}
                    {todaySpecialDay && (
                        <View className="px-6 mb-6">
                            <View className="flex-row items-center gap-2 mb-3">
                                <View className="w-2 h-2 rounded-full bg-green-500" />
                                <Text className="text-accent dark:text-accent-dark font-bold text-xs uppercase tracking-widest">
                                    Bugün Özel Gün
                                </Text>
                            </View>

                            <TouchableOpacity
                                onPress={() => handleDayPress(todaySpecialDay.id)}
                                activeOpacity={0.9}
                            >
                                <LinearGradient
                                    colors={todaySpecialDay.backgrounds as [string, string, ...string[]]}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                    className="rounded-3xl p-6 relative overflow-hidden"
                                >
                                    {/* Dekoratif daireler */}
                                    <View className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
                                    <View className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-white/5" />

                                    <View className="flex-row items-center justify-between">
                                        <View className="flex-1">
                                            <Text className="text-5xl mb-3">{todaySpecialDay.emoji}</Text>
                                            <Text className="text-white text-2xl font-bold mb-2">
                                                {todaySpecialDay.name}
                                            </Text>
                                            <Text className="text-white/80 text-sm">
                                                Şimdi mesaj oluştur ve sevdiklerinle paylaş
                                            </Text>
                                        </View>

                                        <View className="bg-white/20 p-3 rounded-full">
                                            <MaterialIcons name="arrow-forward" size={24} color="white" />
                                        </View>
                                    </View>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Yaklaşan Günler */}
                    {upcomingDays.length > 0 && (
                        <View className="mb-6">
                            <View className="px-6 mb-3">
                                <Text className="text-foreground dark:text-foreground-dark font-bold text-lg">
                                    Yaklaşan Günler
                                </Text>
                            </View>

                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ paddingHorizontal: 24 }}
                            >
                                {upcomingDays.map(day => (
                                    <SpecialDayCard
                                        key={day.id}
                                        day={day}
                                        onPress={() => handleDayPress(day.id)}
                                    />
                                ))}
                            </ScrollView>
                        </View>
                    )}

                    {/* Kategoriler */}
                    <View className="px-6">
                        <Text className="text-foreground dark:text-foreground-dark font-bold text-lg mb-4">
                            Tüm Özel Günler
                        </Text>

                        {SPECIAL_DAY_CATEGORIES.map(category => {
                            const categoryDays = getDaysByCategory(category.id as any);
                            if (categoryDays.length === 0) return null;

                            return (
                                <View key={category.id} className="mb-6">
                                    <View className="flex-row items-center gap-2 mb-3">
                                        <Text className="text-lg">{category.emoji}</Text>
                                        <Text className="text-foreground-muted dark:text-foreground-muted-dark font-semibold">
                                            {category.label}
                                        </Text>
                                    </View>

                                    <View className="flex-row flex-wrap gap-2">
                                        {categoryDays.map(day => (
                                            <TouchableOpacity
                                                key={day.id}
                                                onPress={() => handleDayPress(day.id)}
                                                className="bg-card dark:bg-card-dark border border-border dark:border-border-dark rounded-xl px-4 py-3 flex-row items-center gap-2"
                                            >
                                                <Text>{day.emoji}</Text>
                                                <Text className="text-foreground dark:text-foreground-dark font-medium text-sm">
                                                    {day.nameShort}
                                                </Text>
                                                {day.isToday && (
                                                    <View className="bg-green-500 w-2 h-2 rounded-full" />
                                                )}
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
