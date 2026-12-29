import { useProfile } from "@/context/ProfileContext";
import { DEFAULT_COORDINATES } from "@/services/prayer-service";
import { useNotificationSettings } from "@/hooks/use-notification-settings";
import { useThemeColors } from "@/hooks/use-theme-color";
import { requestNotifications, sendTestNotification, refreshReminders } from "@/services/notification-service";
import { getExactAlarmPermissionsAsync, requestExactAlarmPermissionsAsync } from "expo-notifications";
import { Link, router } from "expo-router";
import { ArrowLeft, Bell, BellOff, ChevronDown, SlidersHorizontal, Volume2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Platform, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificationsScreen() {
    const colors = useThemeColors();
    const { profile } = useProfile();
    const [feedback, setFeedback] = useState("");
    const { settings, updateSetting, loading, saveSettings } = useNotificationSettings();
    const { latitude, longitude } = profile.coordinates ?? DEFAULT_COORDINATES;
    const [requested, setRequested] = useState(false);
    const [canEnableExact, setCanEnableExact] = useState(false);
    const checkExactPermission = async () => {
        if (Platform.OS !== "android") return;
        const permission = await getExactAlarmPermissionsAsync();
        setCanEnableExact(!permission.granted && permission.canAskAgain);
    };

    useEffect(() => {
        if (Platform.OS === "web" || loading || requested) return;
        requestNotifications().then(async granted => {
            setRequested(true);
            if (!granted) setFeedback("Bildirim izni gerekli");
            else {
                void refreshReminders(latitude, longitude, settings);
                await checkExactPermission();
            }
        }).catch(() => setFeedback("Bildirim izni alınamadı"));
    }, [latitude, longitude, loading, requested, settings]);

    const enableExact = async () => {
        try {
            const permission = await requestExactAlarmPermissionsAsync();
            if (permission.granted) {
                setCanEnableExact(false);
                setFeedback("Tam zamanında hatırlatma izni verildi");
                await refreshReminders(latitude, longitude, settings);
            }
        } catch {
            setFeedback("Alarm ayarları açılamadı");
        }
    };

    const soundPreference = settings.every(item => item.sound === settings[0].sound)
        ? settings[0].sound : undefined;

    const handleGlobalSoundChange = (sound: "standard" | "ezan" | "silent") => {
        void saveSettings(settings.map(setting => ({ ...setting, sound })));
    };

    const handleTestNotification = async () => {
        try {
            if (!await requestNotifications()) {
                setFeedback("Bildirim izni gerekli");
                return;
            }
            await sendTestNotification();
            await checkExactPermission();
            // Reapply the saved schedule when permission is first granted.
            await refreshReminders(latitude, longitude, settings);
            setFeedback("Test bildirimi gönderildi");
        } catch {
            setFeedback("Bildirim gönderilemedi");
        }
    };

    if (loading) {
        return (
            <View className="flex-1 bg-background dark:bg-background-dark items-center justify-center">
                <Text className="text-foreground dark:text-foreground-dark">Yükleniyor...</Text>
            </View>
        );
    }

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
                        <Text className="text-accent dark:text-accent-dark text-[11px] font-bold uppercase tracking-[0.1em] mb-3 ml-1">Bildirim Sesi Tercihi (Tümü)</Text>
                        <View className="flex-row gap-1 bg-card dark:bg-card-dark p-1 rounded-2xl border border-border dark:border-border-dark">
                            <TouchableOpacity
                                onPress={() => handleGlobalSoundChange('standard')}
                                className={`flex-1 items-center justify-center gap-1 py-3 px-2 rounded-xl transition-all ${soundPreference === 'standard' ? 'bg-accent dark:bg-accent-dark' : 'bg-transparent'}`}
                            >
                                <Bell size={20} color={soundPreference === 'standard' ? 'white' : colors.textMuted} />
                                <Text className={`text-[11px] font-bold ${soundPreference === 'standard' ? 'text-white' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>Standart</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => handleGlobalSoundChange('ezan')}
                                className={`flex-1 items-center justify-center gap-1 py-3 px-2 rounded-xl transition-all ${soundPreference === 'ezan' ? 'bg-accent dark:bg-accent-dark' : 'bg-transparent'}`}
                            >
                                <Volume2 size={20} color={soundPreference === 'ezan' ? 'white' : colors.textMuted} />
                                <Text className={`text-[11px] font-bold ${soundPreference === 'ezan' ? 'text-white' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>Ezan Sesi</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => handleGlobalSoundChange('silent')}
                                className={`flex-1 items-center justify-center gap-1 py-3 px-2 rounded-xl transition-all ${soundPreference === 'silent' ? 'bg-accent dark:bg-accent-dark' : 'bg-transparent'}`}
                            >
                                <BellOff size={20} color={soundPreference === 'silent' ? 'white' : colors.textMuted} />
                                <Text className={`text-[11px] font-bold ${soundPreference === 'silent' ? 'text-white' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>Sessiz</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {canEnableExact && (
                        <View className="mx-4 mb-5 gap-2">
                            <Text className="text-sm text-foreground dark:text-foreground-dark">
                                Alarm izni olmadan Android vakit bildirimlerini geciktirebilir.
                            </Text>
                            <TouchableOpacity accessibilityRole="button" onPress={enableExact} className="py-3">
                                <Text className="font-bold text-accent dark:text-accent-dark">Tam zamanında hatırlat</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Prayer Times List */}
                    <View className="px-4 mb-2">
                        <Text className="text-foreground dark:text-foreground-dark text-lg font-bold">Vakit Bildirimleri</Text>
                    </View>

                    <View className="border-t border-border/10 dark:border-border-dark/10">
                        {settings.map((prayer) => (
                            <View testID={`setting-${prayer.id}`} key={prayer.id} className="bg-card/50 dark:bg-card-dark/50 active:bg-secondary/10 dark:active:bg-secondary-dark/10 px-4 py-4 flex-row items-center justify-between border-b border-border/10 dark:border-border-dark/10">
                                <View className="gap-1">
                                    <Text className={`font-semibold text-base ${prayer.label === 'Akşam' ? 'text-accent dark:text-accent-dark' : 'text-foreground dark:text-foreground-dark'}`}>{prayer.label}</Text>
                                    <View className="flex-row items-center gap-2">
                                        <TouchableOpacity
                                            accessibilityLabel={prayer.label + " zamanlaması"}
                                            onPress={() => router.push({
                                                pathname: "/notification-detail",
                                                params: { id: prayer.id },
                                            })}
                                            className="flex-row items-center gap-1 bg-accent/10 dark:bg-accent-dark/10 px-2 py-0.5 rounded-md border border-accent/20 dark:border-accent-dark/20"
                                        >
                                            <Text className="text-accent dark:text-accent-dark text-[10px] font-bold uppercase tracking-wider">
                                                {prayer.offset === 0 ? 'Vaktinde' : `${prayer.offset} dk önce`}
                                            </Text>
                                            <ChevronDown size={12} color={colors.accent} />
                                        </TouchableOpacity>
                                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-[11px] font-medium">
                                            {prayer.sound === 'ezan' ? 'Ezan Sesi' : prayer.sound === 'silent' ? 'Sessiz' : 'Standart'}
                                        </Text>
                                    </View>
                                </View>

                                <View className="flex-row items-center gap-4">
                                    <Link href={{
                                        pathname: "/notification-detail",
                                        params: { id: prayer.id }
                                    }} asChild>
                                        <TouchableOpacity accessibilityLabel={prayer.label + " ayarları"}>
                                            <SlidersHorizontal size={20} color={colors.textMuted} />
                                        </TouchableOpacity>
                                    </Link>
                                    <Switch
                                        value={prayer.enabled}
                                        accessibilityLabel={prayer.label + " bildirimi"}
                                        onValueChange={enabled => updateSetting(prayer.id, { enabled })}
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
                            Sesli bildirimlerde cihazın varsayılan sesi kullanılır.
                        </Text>
                    </View>

                </ScrollView>

                {/* Bottom Action */}
                <View className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background dark:from-background-dark via-background dark:via-background-dark to-transparent">
                    <Text accessibilityLiveRegion="polite" className="text-center text-foreground dark:text-foreground-dark mb-2">
                        {feedback || (Platform.OS === "web" ? "Vakit hatırlatmaları mobil uygulamada çalışır." : "Vakitler her açılışta bugünden itibaren 10 gün için planlanır.")}
                    </Text>
                    <TouchableOpacity
                        onPress={handleTestNotification}
                        className="w-full bg-accent dark:bg-accent-dark py-4 rounded-2xl shadow-lg shadow-accent/20 dark:shadow-accent-dark/20 flex-row items-center justify-center gap-2 active:scale-[0.98]"
                    >
                        <Bell size={20} color="white" />
                        <Text className="text-white font-bold text-base">Test Bildirimi Gönder</Text>
                    </TouchableOpacity>
                </View>

            </SafeAreaView>
        </View>
    );
}
