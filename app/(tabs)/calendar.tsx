/**
 * Takvim / İmsakiye Ekranı
 * 
 * Ramazan imsakiyesini dinamik olarak görüntüler.
 * Konum bazlı vakitler, Hicri tarihler ve özel günler gösterilir.
 */

import { useFocusEffect } from "expo-router";
import { CalendarCheck, Calendar as CalendarIcon, ChevronLeft, ChevronRight, MapPin, Sparkles } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SharedHeader } from "@/components/shared-header";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebaseConfig";
import { useMonthlyImsakiye } from "@/hooks/use-monthly-imsakiye";
import { useThemeColors } from "@/hooks/use-theme-color";
import { type ImsakiyeDay } from "@/services/imsakiye-service";
import { doc, getDoc } from "firebase/firestore";

export default function CalendarScreen() {
    const flatListRef = useRef<FlatList>(null);
    const colors = useThemeColors();
    const { user } = useAuth();

    // Kullanıcı profili (konum bilgisi için)
    const [profile, setProfile] = useState<{
        location: string;
        coordinates?: { latitude: number; longitude: number };
    } | null>(null);

    useEffect(() => {
        if (user) {
            const fetchProfile = async () => {
                try {
                    const docRef = doc(db, "users", user.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        setProfile({
                            location: data.location || "İstanbul",
                            coordinates: data.coordinates,
                        });
                    }
                } catch (error) {
                    console.error("Error fetching profile:", error);
                }
            };
            fetchProfile();
        }
    }, [user]);

    // Seçilen ay (Varsayılan: Bugün)
    const [currentDate, setCurrentDate] = useState(new Date());

    // Aylık İmsakiye hook'u
    const {
        days,
        loading,
        error,
    } = useMonthlyImsakiye(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        profile?.coordinates?.latitude,
        profile?.coordinates?.longitude,
        profile?.location
    );

    // Bugünün index'ini bul
    const todayIndex = useMemo(() => days.findIndex(d => d.isToday), [days]);

    // Ay değiştirme fonksiyonları
    const handlePrevMonth = () => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };

    // Bugüne Git Fonksiyonu
    const goToToday = () => {
        const now = new Date();
        const isSameMonth = now.getMonth() === currentDate.getMonth() && now.getFullYear() === currentDate.getFullYear();

        if (!isSameMonth) {
            setCurrentDate(now);
            // useEffect (todayIndex değişimi) scroll işlemini halledecek
        } else {
            // Aynı aydayız, manuel scroll yap
            if (todayIndex >= 0 && flatListRef.current) {
                flatListRef.current.scrollToIndex({
                    index: todayIndex,
                    animated: true,
                    viewPosition: 0.3, // Ekranın üst 1/3'ünde
                });
            }
        }
    };

    // Sayfadan ayrılınca tarihi bugüne eşitle
    useFocusEffect(
        useCallback(() => {
            return () => {
                setCurrentDate(new Date());
            };
        }, [])
    );

    // Bugüne scroll yap (useEffect)
    useEffect(() => {
        if (todayIndex >= 0 && flatListRef.current && days.length > 0) {
            // Küçük bir gecikme ile scroll (render tamamlansın)
            // Sadece sayfa ilk yüklendiğinde ya da ay değiştiğinde (currentDate değiştiğinde) tetiklenmeli mi?
            // Evet, today index değişiminde tetiklenir.
            setTimeout(() => {
                flatListRef.current?.scrollToIndex({
                    index: todayIndex,
                    animated: true,
                    viewPosition: 0.3, // Ekranın üst 1/3'ünde
                });
            }, 500);
        }
    }, [todayIndex, days.length]); // currentDate bağımlılığı dolaylı olarak days üzerinden var

    // Başlık bilgileri
    const headerInfo = useMemo(() => {
        const monthName = currentDate.toLocaleDateString('tr-TR', { month: 'long' });
        const year = currentDate.getFullYear();

        return {
            title: `${monthName} ${year}`,
            subtitle: "Namaz Vakitleri",
        };
    }, [currentDate]);

    // Tablo başlığı
    const renderHeader = () => (
        <View className="flex-row justify-between items-center bg-card dark:bg-card-dark py-3.5 px-4 rounded-t-2xl mb-1.5 border-b border-accent/20 dark:border-accent-dark/20">
            <Text className="w-14 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">TARİH</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">İMSAK</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">GÜNEŞ</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">ÖĞLE</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">İKİNDİ</Text>
            <Text className="flex-1 text-center text-accent dark:text-accent-dark font-bold text-[10px] tracking-wider">AKŞAM</Text>
            <Text className="flex-1 text-center text-foreground-muted dark:text-foreground-muted-dark font-bold text-[10px] tracking-wider">YATSI</Text>
        </View>
    );

    // İmsakiye satırı
    const renderItem = ({ item }: { item: ImsakiyeDay }) => {
        return (
            <View className="mb-1.5">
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
                                {new Date(item.date).toLocaleDateString('tr-TR', { month: 'short' }).toUpperCase()}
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
        // Eğer scroll başarısız olursa, biraz bekle ve tekrar dene
        setTimeout(() => {
            flatListRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
            });
        }, 100);
    };

    // Yükleniyor durumu
    if (loading) {
        return (
            <View className="flex-1 bg-background dark:bg-background-dark items-center justify-center">
                <ActivityIndicator size="large" color={colors.accent} />
                <Text className="text-foreground-muted dark:text-foreground-muted-dark mt-4">
                    İmsakiye hazırlanıyor...
                </Text>
            </View>
        );
    }

    // Hata durumu
    if (error) {
        return (
            <View className="flex-1 bg-background dark:bg-background-dark items-center justify-center px-6">
                <CalendarIcon size={48} color={colors.textMuted} />
                <Text className="text-foreground dark:text-foreground-dark text-lg font-bold mt-4">
                    Bir Hata Oluştu
                </Text>
                <Text className="text-foreground-muted dark:text-foreground-muted-dark text-center mt-2">
                    {error}
                </Text>
            </View>
        );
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
                        onPress={handlePrevMonth}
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
                                    {profile?.location || "İstanbul"}, Türkiye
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
                        onPress={handleNextMonth}
                        className="p-2 bg-card dark:bg-card-dark rounded-full border border-border dark:border-border-dark"
                    >
                        <ChevronRight size={24} color={colors.textMuted} />
                    </TouchableOpacity>
                </View>

                {/* Calendar List */}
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
