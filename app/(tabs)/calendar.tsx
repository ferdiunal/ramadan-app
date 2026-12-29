/**
 * Takvim / İmsakiye Ekranı
 * 
 * Ramazan imsakiyesini dinamik olarak görüntüler.
 * Konum bazlı vakitler, Hicri tarihler ve özel günler gösterilir.
 */

import { useToday } from "@/hooks/use-clock";
import { CalendarCheck, ChevronLeft, ChevronRight, MapPin, Sparkles } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SharedHeader } from "@/components/shared-header";
import { useProfile } from "@/context/ProfileContext";
import { generateCurrentRamadanImsakiye, getMonthlyImsakiye } from "@/services/imsakiye-service";
import { DEFAULT_COORDINATES } from "@/services/prayer-service";
import { useThemeColors } from "@/hooks/use-theme-color";
import { type ImsakiyeDay } from "@/services/imsakiye-service";

export default function CalendarScreen() {
    const flatListRef = useRef<FlatList>(null);
    const colors = useThemeColors();
    const { profile } = useProfile();
    const today = useToday();
    const [selectedMonth, setSelectedMonth] = useState<Date | null>(null);
    const [ramadanOnly, setRamadanOnly] = useState(false);
    const currentDate = useMemo(() => selectedMonth ?? new Date(today), [selectedMonth, today]);
    const { latitude, longitude } = profile?.coordinates ?? DEFAULT_COORDINATES;
    const city = profile.location;
    const result = useMemo(() => {
        try {
            return ramadanOnly
                ? generateCurrentRamadanImsakiye(latitude, longitude, "turkey", city, new Date(today))
                : getMonthlyImsakiye(currentDate.getFullYear(), currentDate.getMonth(), latitude, longitude);
        } catch {
            return null;
        }
    }, [currentDate, latitude, longitude, city, ramadanOnly, today]);
    const days = result?.days ?? [];
    const todayIndex = result?.todayIndex ?? -1;

    const changeMonth = (offset: number) => {
        const base = ramadanOnly && result ? result.ramadanStartDate : currentDate;
        setRamadanOnly(false);
        setSelectedMonth(new Date(base.getFullYear(), base.getMonth() + offset, 1));
    };

    const goToToday = () => {
        setSelectedMonth(null);
        setRamadanOnly(false);
        if (todayIndex >= 0 && !ramadanOnly) {
            flatListRef.current?.scrollToIndex({ index: todayIndex, viewPosition: 0.3 });
        }
    };

    useEffect(() => {
        if (!days.length) return;
        const timer = setTimeout(() => {
            flatListRef.current?.scrollToIndex({
                index: Math.max(todayIndex, 0), animated: false, viewPosition: 0.3,
            });
        }, 200);
        return () => clearTimeout(timer);
    }, [todayIndex, days.length, currentDate, ramadanOnly]);

    const headerInfo = ramadanOnly && result ? {
        title: `Ramazan ${result.hijriYear}`,
        subtitle: `${days[0].gregorianDateShort} – ${days[days.length - 1].gregorianDate}`,
    } : {
        title: currentDate.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }),
        subtitle: "Namaz Vakitleri",
    };

    // Tablo başlığı
    const renderHeader = () => (
        <View className="flex-row justify-between items-center bg-card dark:bg-card-dark py-3.5 px-4 rounded-t-2xl mb-1.5 border-b border-accent/20 dark:border-accent-dark/20">
            <Text className="w-14 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">TARİH</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">İMSAK</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">GÜNEŞ</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">ÖĞLE</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">İKİNDİ</Text>
            <Text className="flex-1 text-center text-accent dark:text-accent-dark font-bold text-[10px] tracking-wider">{ramadanOnly ? "İFTAR" : "AKŞAM"}</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">YATSI</Text>
        </View>
    );

    // İmsakiye satırı
    const renderItem = ({ item }: { item: ImsakiyeDay }) => {
        return (
            <View testID={`day-${item.date.getMonth() + 1}-${item.date.getDate()}`} className="mb-1.5">
                {/* Özel Gün Başlığı */}
                {item.isReligiousDay && item.specialDay && (
                    <View className="bg-amber-500/20 dark:bg-amber-500/20 px-4 py-1.5 rounded-t-xl border-t border-x border-amber-500/30 dark:border-amber-500/30 flex-row items-center justify-center gap-2">
                        <Sparkles size={12} color={colors.accent} style={{ opacity: 0.8 }} />
                        <Text className="text-amber-700 dark:text-amber-400 text-[10px] font-bold tracking-wider uppercase">
                            {item.specialDay}
                        </Text>
                        <Sparkles size={12} color={colors.accent} style={{ opacity: 0.8 }} />
                    </View>
                )}

                <View
                    className={`flex-row justify-between items-center py-3.5 px-4 rounded-xl border ${item.isToday
                        ? "bg-accent/10 dark:bg-accent-dark/10 border-accent/30 dark:border-accent-dark/30"
                        : item.isReligiousDay
                            ? "bg-amber-500/10 dark:bg-amber-500/10 border-amber-500/30 dark:border-amber-500/30 rounded-t-none"
                            : "bg-card dark:bg-card-dark border-border dark:border-border-dark"
                        }`}
                >
                    {/* Miladi tarih (gün + ay) */}
                    <View className="w-14 items-center">
                        <View
                            className={`w-10 h-12 items-center justify-center rounded-xl ${item.isToday
                                ? "bg-accent dark:bg-accent-dark shadow-lg"
                                : item.isReligiousDay
                                    ? "bg-amber-500 dark:bg-amber-600 shadow-lg"
                                    : "bg-secondary dark:bg-secondary-dark"
                                }`}
                        >
                            {/* Miladi gün */}
                            <Text
                                className={`font-bold text-base leading-tight ${item.isToday || item.isReligiousDay
                                    ? "text-background dark:text-background-dark"
                                    : "text-foreground dark:text-foreground-dark"
                                    }`}
                            >
                                {new Date(item.date).getDate()}
                            </Text>
                            {/* Ay kısaltması */}
                            <Text
                                className={`text-[8px] font-medium text-center ${item.isToday || item.isReligiousDay
                                    ? "text-background/90 dark:text-background-dark/90"
                                    : "text-foreground-muted dark:text-foreground-muted-dark"
                                    }`}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                            >
                                {new Date(item.date).toLocaleDateString('tr-TR', { month: 'short' }).toLocaleUpperCase('tr-TR')}
                            </Text>
                        </View>
                        {/* Özel gün işareti */}
                        {item.isReligiousDay && (
                            <View className="flex-row items-center mt-0.5">
                                <Sparkles size={8} color={colors.accent} />
                            </View>
                        )}
                    </View>

                    {/* Vakitler */}
                    <Text className="flex-1 text-center text-foreground dark:text-foreground-dark font-medium text-xs">
                        {item.imsak}
                    </Text>
                    <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark text-xs">
                        {item.gunes}
                    </Text>
                    <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark text-xs">
                        {item.ogle}
                    </Text>
                    <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark text-xs">
                        {item.ikindi}
                    </Text>
                    <Text
                        className={`flex-1 text-center font-bold text-xs ${item.isToday
                            ? "text-accent dark:text-accent-dark"
                            : "text-foreground dark:text-foreground-dark"
                            }`}
                    >
                        {item.aksam}
                    </Text>
                    <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark text-xs">
                        {item.yatsi}
                    </Text>
                </View>
            </View>
        );
    };

    // Scroll hata işleyici
    const onScrollToIndexFailed = (info: {
        index: number;
        highestMeasuredFrameIndex: number;
        averageItemLength: number;
    }) => {
        flatListRef.current?.scrollToOffset({ offset: info.index * info.averageItemLength });
    };

    if (!result) {
        return <Text>İmsakiye oluşturulamadı.</Text>;
    }

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Shared Header */}
                <SharedHeader />

                {/* Calendar Header Section */}
                <View className="flex-row justify-between items-center mb-6 px-6">
                    {/* Sol Ok */}
                    <TouchableOpacity
                        accessibilityLabel="Önceki ay"
                        onPress={() => changeMonth(-1)}
                        className="p-2 bg-card dark:bg-card-dark rounded-full border border-border dark:border-border-dark"
                    >
                        <ChevronLeft size={24} color={colors.textMuted} />
                    </TouchableOpacity>

                    {/* Başlık */}
                    <View className="items-center">
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-medium mb-1 uppercase tracking-widest">
                            {headerInfo.subtitle}
                        </Text>
                        <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark tracking-tight">
                            {headerInfo.title}
                        </Text>

                        {/* Konum ve Bugün Butonu */}
                        <View className="flex-row items-center gap-2 mt-2">
                            {/* Konum */}
                            <View className="flex-row items-center gap-1.5 bg-card dark:bg-card-dark px-3 py-1 rounded-full border border-border dark:border-border-dark">
                                <MapPin size={12} color={colors.accent} />
                                <Text className="text-foreground-muted dark:text-foreground-muted-dark text-[10px] font-medium">
                                    {city || "İstanbul"}
                                </Text>
                            </View>

                            {/* Bugüne Git Butonu */}
                            <TouchableOpacity
                                onPress={goToToday}
                                className="flex-row items-center gap-1.5 bg-accent/10 dark:bg-accent-dark/10 px-3 py-1 rounded-full border border-accent/20 dark:border-accent-dark/20"
                            >
                                <CalendarCheck size={12} color={colors.accent} />
                                <Text className="text-accent dark:text-accent-dark text-[10px] font-bold">
                                    BUGÜN
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Sağ Ok */}
                    <TouchableOpacity
                        accessibilityLabel="Sonraki ay"
                        onPress={() => changeMonth(1)}
                        className="p-2 bg-card dark:bg-card-dark rounded-full border border-border dark:border-border-dark"
                    >
                        <ChevronRight size={24} color={colors.textMuted} />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    onPress={() => setRamadanOnly(value => !value)}
                    className="self-center mb-3 px-4 py-2 rounded-full bg-accent/10 dark:bg-accent-dark/10"
                >
                    <Text className="text-accent dark:text-accent-dark font-bold">
                        {ramadanOnly ? "Aylık takvim" : "Ramazan imsakiyesi"}
                    </Text>
                </TouchableOpacity>
                <FlatList
                    ref={flatListRef}
                    data={days}
                    renderItem={renderItem}
                    ListHeaderComponent={renderHeader}
                    keyExtractor={(item) => item.date.toISOString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 16 }}
                    stickyHeaderIndices={[0]}
                    onScrollToIndexFailed={onScrollToIndexFailed}
                />
            </SafeAreaView>
        </View>
    );
}
