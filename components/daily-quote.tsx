import { Quote, quotesData } from '@/data/quotes';
import { useThemeColors } from '@/hooks/use-theme-color';
import { MaterialIcons } from '@expo/vector-icons';
import { Sparkles } from 'lucide-react-native';
import { useToday } from "@/hooks/use-clock";
import { format } from "date-fns";
import React, { useMemo } from 'react';
import { Share, Text, TouchableOpacity, View } from 'react-native';

const POSITIVE_MOODS = [
    "Umutlu", "Huzurlu", "İlham Verici",
    "Teselli Edici", "Şefkatli", "Coşkulu",
    "Mütevekkil", "Aydınlatıcı", "Birleştirici"
];

const RAMADAN_TAGS = [
    "Şükür", "Sabır", "Dua", "Rahmet",
    "Oruç", "Gönül", "Sevgi", "Umut",
    "Bereket", "Hoşgörü", "Tevekkül"
];

export function DailyQuote() {
    const colors = useThemeColors();
    const day = useToday();
    const quote = useMemo<Quote | null>(() => {
        // Filter quotes
        const filteredQuotes = quotesData.filter(q => {
            // 1. Mood check
            const isMoodPositive = q.mood && POSITIVE_MOODS.some(m => q.mood.includes(m));

            // 2. Tag check
            const hasRamadanTag = q.tags && q.tags.some(t => RAMADAN_TAGS.includes(t));

            // 3. Content clean check
            const contentLower = q.content.toLowerCase();
            const isCleanContent = !contentLower.includes("cehennem") && !contentLower.includes("münafık");

            return (isMoodPositive || hasRamadanTag) && isCleanContent;
        });

        if (filteredQuotes.length > 0) {
            // Simple daily hash based on date string "YYYY-MM-DD"
            const today = format(day, "yyyy-MM-dd");
            let hash = 0;
            for (let i = 0; i < today.length; i++) {
                hash = ((hash << 5) - hash) + today.charCodeAt(i);
                hash |= 0; // Convert to 32bit integer
            }

            const index = Math.abs(hash) % filteredQuotes.length;
            return filteredQuotes[index];
        }
        return null;
    }, [day]);

    const handleShare = async () => {
        if (!quote) return;
        try {
            await Share.share({
                message: `"${quote.content}" - ${quote.author}\n\n#RamazanApp`,
            });
        } catch (error) {
            console.error(error);
        }
    };

    if (!quote) return null;

    return (
        <View className="mx-6 mb-8 bg-card dark:bg-card-dark rounded-[32px] p-6 border border-border dark:border-border-dark shadow-lg relative overflow-hidden">
            <View className="absolute top-4 right-4 opacity-10">
                <Sparkles size={80} color={colors.accent} />
            </View>
            <View className="flex-row items-center gap-2 mb-3">
                <View className="w-1 h-4 bg-accent dark:bg-accent-dark rounded-full" />
                <Text className="text-accent dark:text-accent-dark text-xs font-bold uppercase tracking-widest">GÜNÜN MOTİVASYONU</Text>
            </View>
            <Text className="text-foreground dark:text-foreground-dark text-xl font-medium leading-relaxed mb-4 italic">
                &quot;{quote.content}&quot;
            </Text>
            <View className="flex-row items-center justify-between">
                <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-medium">{quote.author}</Text>
                <TouchableOpacity
                    onPress={handleShare}
                    className="bg-accent/10 dark:bg-accent-dark/10 p-2 rounded-full border border-accent/20 dark:border-accent-dark/20"
                >
                    <MaterialIcons name="share" size={18} color={colors.accent} />
                </TouchableOpacity>
            </View>
        </View>
    );
}
