import { Download, MapPin } from "lucide-react-native";
import { useRef } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useThemeColors } from "@/hooks/use-theme-color";

// Mock Imsakiye Data for Ramazan 1447 (2026)
const IMSAKIYE = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    date: `${i + 1} Mart`,
    imsak: "05:00",
    gunes: "06:23",
    ogle: "13:20",
    ikindi: "16:45",
    aksam: "19:30",
    yatsi: "20:50",
    isToday: i === 3, // Mock today as the 4th day for demo
}));

export default function CalendarScreen() {
    const flatListRef = useRef<FlatList>(null);
    const colors = useThemeColors();

    const renderHeader = () => (
        <View className="flex-row justify-between items-center bg-card dark:bg-card-dark py-3.5 px-4 rounded-t-2xl mb-1.5 border-b border-accent/20 dark:border-accent-dark/20">
            <Text className="w-8 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">GÜN</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">İMSAK</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">GÜNEŞ</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">ÖĞLE</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">İKİNDİ</Text>
            <Text className="flex-1 text-center text-accent dark:text-accent-dark font-bold text-[10px] tracking-wider">AKŞAM</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">YATSI</Text>
        </View>
    );

    const renderItem = ({ item }: { item: typeof IMSAKIYE[0] }) => (
        <View
            className={`flex-row justify-between items-center py-3.5 px-4 mb-1.5 rounded-xl border ${item.isToday
                ? "bg-accent/10 dark:bg-accent-dark/10 border-accent/30 dark:border-accent-dark/30"
                : "bg-card dark:bg-card-dark border-border dark:border-border-dark"
                }`}
        >
            <View className={`w-8 items-center justify-center rounded-lg h-8 ${item.isToday ? "bg-accent dark:bg-accent-dark shadow-lg" : "bg-secondary dark:bg-secondary-dark"}`}>
                <Text className={`font-bold ${item.isToday ? "text-background dark:text-background-dark" : "text-foreground dark:text-foreground-dark"}`}>{item.day}</Text>
            </View>
            <Text className="flex-1 text-center text-foreground dark:text-foreground-dark font-medium text-xs">{item.imsak}</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark text-xs">{item.gunes}</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark text-xs">{item.ogle}</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark text-xs">{item.ikindi}</Text>
            <Text className={`flex-1 text-center font-bold text-xs ${item.isToday ? "text-accent dark:text-accent-dark" : "text-foreground dark:text-foreground-dark"}`}>{item.aksam}</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark text-xs">{item.yatsi}</Text>
        </View>
    );

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1 px-4 pt-2" edges={['top']}>
                {/* Header Section */}
                <View className="flex-row justify-between items-end mb-6 px-2">
                    <View>
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-medium mb-1 uppercase tracking-widest">HİCRİ 1447</Text>
                        <Text className="text-3xl font-bold text-foreground dark:text-foreground-dark tracking-tight">Ramazan İmsakiyesi</Text>
                        <View className="flex-row items-center gap-1.5 mt-2 bg-card dark:bg-card-dark self-start px-3 py-1.5 rounded-full border border-border dark:border-border-dark">
                            <MapPin size={14} color={colors.accent} />
                            <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-medium">İstanbul, Türkiye</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        activeOpacity={0.7}
                        className="bg-accent dark:bg-accent-dark p-3 rounded-2xl shadow-lg"
                    >
                        <Download size={22} color={colors.background} />
                    </TouchableOpacity>
                </View>

                {/* Calendar List */}
                <FlatList
                    ref={flatListRef}
                    data={IMSAKIYE}
                    renderItem={renderItem}
                    ListHeaderComponent={renderHeader}
                    keyExtractor={(item) => item.day.toString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    stickyHeaderIndices={[0]}
                />
            </SafeAreaView>
        </View>
    );
}
