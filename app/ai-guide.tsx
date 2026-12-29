import AsyncStorage from "@react-native-async-storage/async-storage";
import { format } from "date-fns";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, Heart, Share2, Sparkles, Star } from "lucide-react-native";
import { Linking, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useToday } from "@/hooks/use-clock";
import { getDailyVerse } from "@/services/daily-verse";
import { useThemeColors } from "@/hooks/use-theme-color";

const GUIDE_PREFIX = "@ramazan/guide/";

function dailyGuide(day: number) {
    return {
        date: format(day, "yyyy-MM-dd"),
        verse: getDailyVerse(day),
        advice: "Bugün biraz yorgun hissediyor olabilirsin. Unutma ki sabır, sadece beklemek değil, beklerken kalbini ferah tutmaktır. Kendine ve Rabbine zaman ayır.",
        esma: {
            name: "El-Latîf",
            meaning: "En ince işlerin bütün inceliklerini bilen, lütuf ve keremi bol olan."
        },
        action: "Bugün eski bir dostunu ara ve halini hatırını sor. Gönül almak sadakadır.",
    };
}

type Guide = ReturnType<typeof dailyGuide>;

export default function AIGuideScreen() {
    const colors = useThemeColors();
    const today = dailyGuide(useToday());
    const [savedDates, setSavedDates] = useState<string[]>([]);
    const [selected, setSelected] = useState<Guide>();
    const [error, setError] = useState("");
    const guide = selected ?? today;
    const { verse } = guide;
    const saved = savedDates.includes(guide.date);

    useEffect(() => {
        AsyncStorage.getAllKeys().then(keys => {
            const dates = keys.filter(key => key.startsWith(GUIDE_PREFIX)).map(key => key.slice(GUIDE_PREFIX.length));
            setSavedDates(current => [...new Set([...current, ...dates])].sort().reverse());
        }).catch(() => setError("Kayıtlar okunamadı."));
    }, []);

    const handleSave = async () => {
        try {
            await AsyncStorage.setItem(GUIDE_PREFIX + guide.date, JSON.stringify(guide));
            setSavedDates(dates => dates.includes(guide.date) ? dates : [guide.date, ...dates]);
            setError("");
        } catch {
            setError("Rehber bu cihaza kaydedilemedi.");
        }
    };

    const openGuide = async (date: string) => {
        try {
            const data = await AsyncStorage.getItem(GUIDE_PREFIX + date);
            if (!data) throw new Error("Missing guide");
            const entry: Guide = JSON.parse(data);
            if (entry.date !== date || !entry.verse?.text || !entry.esma?.name) throw new Error("Invalid guide");
            setSelected(entry);
            setError("");
        } catch {
            setError("Kayıtlı rehber açılamadı.");
        }
    };

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Header */}
                <View className="flex-row items-center justify-between px-4 py-3 border-b border-border/5 dark:border-border-dark/5 bg-background dark:bg-background-dark">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center -ml-2"
                    >
                        <ArrowLeft size={24} color={colors.accent} />
                    </TouchableOpacity>
                    <Text className="text-foreground dark:text-foreground-dark text-lg font-bold flex-1 text-center pr-8">AI Manevi Rehber</Text>
                </View>

                <ScrollView className="flex-1" contentContainerStyle={{ padding: 24, paddingBottom: 120 }}>

                    {savedDates.length > 0 && (
                        <ScrollView horizontal className="mb-5" showsHorizontalScrollIndicator={false}>
                            <TouchableOpacity onPress={() => setSelected(undefined)} className="mr-3 py-2">
                                <Text className="text-accent dark:text-accent-dark font-bold">Bugün</Text>
                            </TouchableOpacity>
                            {savedDates.map(date => (
                                <TouchableOpacity key={date} onPress={() => openGuide(date)}
                                    accessibilityState={{ selected: selected?.date === date }}
                                    className="mr-2 px-3 py-2 rounded-full bg-surface dark:bg-surface-dark">
                                    <Text className="text-foreground dark:text-foreground-dark">
                                        {date.split("-").reverse().join(".")}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}
                    {error ? <Text accessibilityRole="alert" className="text-red-500 mb-3">{error}</Text> : null}

                    {/* 1. Günün Ayeti */}
                    <View className="mb-6 bg-card dark:bg-card-dark rounded-2xl border border-accent/30 dark:border-accent-dark/30 p-6 relative overflow-hidden shadow-sm">
                        <View className="absolute top-0 right-0 p-4 opacity-5">
                            <BookOpen size={100} color={colors.accent} />
                        </View>

                        <View className="flex-row items-center gap-2 mb-4">
                            <View className="w-8 h-8 rounded-full bg-accent/10 dark:bg-accent-dark/10 items-center justify-center">
                                <BookOpen size={16} color={colors.accent} />
                            </View>
                            <Text className="text-accent dark:text-accent-dark text-xs font-bold uppercase tracking-widest">GÜNÜN AYETİ</Text>
                        </View>

                        <Text className="text-2xl text-foreground dark:text-foreground-dark text-right font-serif leading-loose mb-4" style={{ fontFamily: 'System' }}>
                            {verse.text}
                        </Text>

                        <Text className="text-foreground-subtle dark:text-foreground-subtle-dark text-base italic leading-relaxed mb-4">
                            {verse.translation}
                        </Text>

                        <View className="flex-row items-center gap-2">
                            <View className="h-px w-8 bg-accent/50 dark:bg-accent-dark/50" />
                            <Text className="text-accent dark:text-accent-dark text-xs font-bold">{verse.source}</Text>
                        </View>
                        <Text
                            accessibilityRole="link"
                            onPress={() => Linking.openURL("https://tanzil.net/")}
                            className="mt-3 text-xs text-foreground-muted dark:text-foreground-muted-dark underline"
                        >
                            Elmalılı Hamdi Yazır · Tanzil Project
                        </Text>
                    </View>

                    {/* 2. Manevi Tavsiye */}
                    <View className="mb-6 bg-surface dark:bg-surface-dark rounded-2xl border border-border/5 dark:border-border-dark/5 p-6 relative">
                        <View className="flex-row items-center gap-2 mb-3">
                            <Sparkles size={16} color="#818cf8" />
                            <Text className="text-[#818cf8] text-xs font-bold uppercase tracking-widest">MANEVİ TAVSİYE</Text>
                        </View>

                        <Text className="text-foreground dark:text-foreground-dark text-lg font-medium leading-relaxed">
                            {guide.advice}
                        </Text>
                    </View>

                    {/* 3. Günün Esması */}
                    <View className="mb-6 bg-card dark:bg-card-dark rounded-2xl border border-border/5 dark:border-border-dark/5 p-6 flex-row items-center gap-4">
                        <View className="w-16 h-16 rounded-full bg-accent/10 dark:bg-accent-dark/10 items-center justify-center border border-accent/20 dark:border-accent-dark/20">
                            <Star size={24} color={colors.accent} />
                        </View>
                        <View className="flex-1">
                            <Text className="text-accent dark:text-accent-dark text-xs font-bold uppercase tracking-widest mb-1">GÜNÜN ESMASI</Text>
                            <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark mb-1">{guide.esma.name}</Text>
                            <Text className="text-foreground-muted dark:text-foreground-muted-dark text-sm">{guide.esma.meaning}</Text>
                        </View>
                    </View>

                    {/* 4. Günün Ameli */}
                    <View className="mb-6 bg-gradient-to-br from-surface to-background dark:from-surface-dark dark:to-background-dark rounded-2xl border border-green-500/20 p-6 relative overflow-hidden">
                        <View className="absolute right-0 top-0 w-24 h-24 bg-green-500/5 rounded-full -mr-8 -mt-8" />

                        <View className="flex-row items-center gap-2 mb-3">
                            <Heart size={16} color="#4ade80" />
                            <Text className="text-green-600 dark:text-green-400 text-xs font-bold uppercase tracking-widest">GÜNÜN AMELİ</Text>
                        </View>

                        <Text className="text-foreground dark:text-foreground-dark text-lg font-semibold leading-snug">
                            &quot;{guide.action}&quot;
                        </Text>
                    </View>

                </ScrollView>

                {/* Sticky Footer */}
                <View className="absolute bottom-0 left-0 right-0 p-6 bg-background/95 dark:bg-background-dark/95 border-t border-border/5 dark:border-border-dark/5 flex-row gap-4 backdrop-blur-md">
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={saved}
                        className="flex-1 bg-surface dark:bg-surface-dark border border-border/10 dark:border-border-dark/10 py-4 rounded-xl flex-row items-center justify-center gap-2 active:bg-surface/80 dark:active:bg-surface-dark/80">
                        <BookOpen size={20} color={colors.text} />
                        <Text className="text-foreground dark:text-foreground-dark font-bold text-base">{saved ? "Kaydedildi" : "Kaydet"}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity className="flex-1 bg-accent dark:bg-accent-dark py-4 rounded-xl shadow-lg shadow-accent/20 dark:shadow-accent-dark/20 flex-row items-center justify-center gap-2 active:opacity-90">
                        <Share2 size={20} color="#0F172A" />
                        <Text className="text-[#0F172A] font-bold text-base">Paylaş</Text>
                    </TouchableOpacity>
                </View>

            </SafeAreaView>
        </View>
    );
}
