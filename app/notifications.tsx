import { useThemeColors } from "@/hooks/use-theme-color";
import { Link, router } from "expo-router";
import { ArrowLeft, Bell, BellOff, ChevronDown, SlidersHorizontal, Volume2 } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Prayer Times Data Mock
const PRAYER_TIMES = [
    { id: 'imsak', label: 'İmsak', time: 'Vaktinde', type: 'Ezan Sesi', active: true },
    { id: 'gunes', label: 'Güneş', time: '15 dk önce', type: 'Standart', active: true },
    { id: 'ogle', label: 'Öğle', time: 'Vaktinde', type: 'Ezan Sesi', active: true },
    { id: 'ikindi', label: 'İkindi', time: 'Vaktinde', type: 'Ezan Sesi', active: true },
    { id: 'aksam', label: 'Akşam', time: 'Vaktinde', type: 'Ezan Sesi', active: true },
    { id: 'yatsi', label: 'Yatsı', time: '30 dk önce', type: 'Standart', active: true },
];

export default function NotificationsScreen() {
    const colors = useThemeColors();
    const [soundPreference, setSoundPreference] = useState<'standard' | 'ezan' | 'silent'>('standard');
    const [prayerSettings, setPrayerSettings] = useState(PRAYER_TIMES);

    const togglePrayer = (id: string) => {
        setPrayerSettings(prev => prev.map(p =>
            p.id === id ? { ...p, active: !p.active } : p
        ));
    };

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>

                {/* Header */}
                <View className="flex-row items-center px-4 py-4 border-b border-border dark:border-border-dark bg-background/90 dark:bg-background-dark/90 backdrop-blur-xl sticky top-0 z-50">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-full active:bg-secondary/10 dark:active:bg-secondary-dark/10"
                    >
                        <ArrowLeft size={24} color={colors.accent} />
                    </TouchableOpacity>
                    <Text className="text-foreground dark:text-foreground-dark text-lg font-bold flex-1 text-center pr-10">Bildirim ve Ezan Ayarları</Text>
                </View>

                <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 120 }}>

                    {/* Sound Preference Section */}
                    <View className="px-4 py-6">
                        <Text className="text-accent dark:text-accent-dark text-[11px] font-bold uppercase tracking-[0.1em] mb-3 ml-1">Bildirim Sesi Tercihi</Text>
                        <View className="flex-row gap-1 bg-card dark:bg-card-dark p-1 rounded-2xl border border-border dark:border-border-dark">
                            <TouchableOpacity
                                onPress={() => setSoundPreference('standard')}
                                className={`flex-1 items-center justify-center gap-1 py-3 px-2 rounded-xl transition-all ${soundPreference === 'standard' ? 'bg-accent dark:bg-accent-dark' : 'bg-transparent'}`}
                            >
                                <Bell size={20} color={soundPreference === 'standard' ? 'white' : colors.textMuted} />
                                <Text className={`text-[11px] font-bold ${soundPreference === 'standard' ? 'text-white' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>Standart</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setSoundPreference('ezan')}
                                className={`flex-1 items-center justify-center gap-1 py-3 px-2 rounded-xl transition-all ${soundPreference === 'ezan' ? 'bg-accent dark:bg-accent-dark' : 'bg-transparent'}`}
                            >
                                <Volume2 size={20} color={soundPreference === 'ezan' ? 'white' : colors.textMuted} />
                                <Text className={`text-[11px] font-bold ${soundPreference === 'ezan' ? 'text-white' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>Ezan Sesi</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setSoundPreference('silent')}
                                className={`flex-1 items-center justify-center gap-1 py-3 px-2 rounded-xl transition-all ${soundPreference === 'silent' ? 'bg-accent dark:bg-accent-dark' : 'bg-transparent'}`}
                            >
                                <BellOff size={20} color={soundPreference === 'silent' ? 'white' : colors.textMuted} />
                                <Text className={`text-[11px] font-bold ${soundPreference === 'silent' ? 'text-white' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>Sessiz</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View className="h-4" />

                    {/* Prayer Times List */}
                    <View className="px-4 mb-2">
                        <Text className="text-foreground dark:text-foreground-dark text-lg font-bold">Vakit Bildirimleri</Text>
                    </View>

                    <View className="border-t border-border/10 dark:border-border-dark/10">
                        {prayerSettings.map((prayer) => (
                            <View key={prayer.id} className="bg-card/50 dark:bg-card-dark/50 active:bg-secondary/10 dark:active:bg-secondary-dark/10 px-4 py-4 flex-row items-center justify-between border-b border-border/10 dark:border-border-dark/10">
                                <View className="gap-1">
                                    <Text className={`font-semibold text-base ${prayer.label === 'Akşam' ? 'text-accent dark:text-accent-dark' : 'text-foreground dark:text-foreground-dark'}`}>{prayer.label}</Text>
                                    <View className="flex-row items-center gap-2">
                                        <TouchableOpacity className="flex-row items-center gap-1 bg-accent/10 dark:bg-accent-dark/10 px-2 py-0.5 rounded-md border border-accent/20 dark:border-accent-dark/20">
                                            <Text className="text-accent dark:text-accent-dark text-[10px] font-bold uppercase tracking-wider">{prayer.time}</Text>
                                            <ChevronDown size={12} color={colors.accent} />
                                        </TouchableOpacity>
                                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-[11px] font-medium">{prayer.type}</Text>
                                    </View>
                                </View>

                                <View className="flex-row items-center gap-4">
                                    <Link href={{
                                        pathname: "/notification-detail",
                                        params: { id: prayer.id, label: prayer.label }
                                    }} asChild>
                                        <TouchableOpacity>
                                            <SlidersHorizontal size={20} color={colors.textMuted} />
                                        </TouchableOpacity>
                                    </Link>
                                    <Switch
                                        value={prayer.active}
                                        onValueChange={() => togglePrayer(prayer.id)}
                                        trackColor={{ false: colors.border, true: colors.accent }}
                                        thumbColor={'#FFFFFF'}
                                    />
                                </View>
                            </View>
                        ))}
                    </View>

                    <View className="px-6 py-8">
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs text-center leading-relaxed">
                            Bildirim ayarları cihazınızın sistem ayarlarına bağlıdır. {'\n'}
                            Ezan sesi için sesin açık olduğundan emin olun.
                        </Text>
                    </View>

                </ScrollView>

                {/* Bottom Action */}
                <View className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background dark:from-background-dark via-background dark:via-background-dark to-transparent">
                    <TouchableOpacity className="w-full bg-accent dark:bg-accent-dark py-4 rounded-2xl shadow-lg shadow-accent/20 dark:shadow-accent-dark/20 flex-row items-center justify-center gap-2 active:scale-[0.98]">
                        <Bell size={20} color="white" />
                        <Text className="text-white font-bold text-base">Test Bildirimi Gönder</Text>
                    </TouchableOpacity>
                </View>

            </SafeAreaView>
        </View>
    );
}
