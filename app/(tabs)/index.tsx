
import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from "expo-router";
import { CalendarDays, CloudSun, Fingerprint, MapPin as MapPinLucide, Moon as MoonLucide, RotateCcw, Sparkles, Sun, Sunset, Wand2 } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { FlatList, Image, ImageBackground, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Defs, Stop, LinearGradient as SvgLinearGradient } from "react-native-svg";

import { useThemeColors } from "@/hooks/use-theme-color";

import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

import { PrayerCard } from "@/components/PrayerCard";
import { useDhikr } from "@/hooks/use-dhikr";
import { useLocation } from "@/hooks/use-location";
import { usePrayerTimes } from "@/hooks/use-prayer-times";
import { useRamadanCountdown } from "@/hooks/use-ramadan-countdown";

export default function DashboardScreen() {
  const colors = useThemeColors();
  const { user } = useAuth();
  const { requestLocation, loading: locationLoading } = useLocation();
  const [profile, setProfile] = useState<{ displayName: string; location: string; coordinates?: { latitude: number; longitude: number } } | null>(null);

  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        try {
          const docRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setProfile({
              displayName: data.displayName || "Misafir",
              location: data.location || "İstanbul",
              coordinates: data.coordinates
            });
          }
        } catch (error) {
          console.error("Error fetching profile:", error);
        }
      };
      fetchProfile();
    }
  }, [user]);

  const { prayerTimes, nextPrayer, rawTimes, hijriDate, ramadanStatus, tomorrowPrayerTimes } = usePrayerTimes(profile?.coordinates?.latitude, profile?.coordinates?.longitude);

  // Ramazan sayacı (canlı güncelleme için)
  const ramadanCountdown = useRamadanCountdown(profile?.coordinates?.latitude, profile?.coordinates?.longitude);

  const handleLocationPress = async () => {
    if (user) {
      const city = await requestLocation(user.uid);
      if (city) {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile(prev => ({
            displayName: prev?.displayName || "Misafir",
            location: city,
            coordinates: data.coordinates
          }));
        }
      }
    }
  };

  // Timer Countdown Logic - Ramazan sayacı hook'undan alınıyor
  // Ramazan'daysa: İftar sayacı
  // Ramazan değilse: Ramazan'a kalan gün
  const timeLeft = ramadanCountdown.timeToIftar || "00:00:00";
  const [timerHours, timerMinutes] = timeLeft.split(':');

  // Sayaç başlığı
  const timerTitle = ramadanStatus?.isRamadan ? "İFTAR'A" : "RAMAZAN'A";
  const timerSubtitle = ramadanStatus?.isRamadan ? "SAAT KALDI" : "GÜN KALDI";

  // Zikir State & Logic (Persistence + Logging)
  const {
    count: zikirCount,
    step: zikirStep,
    currentZikir,
    increment,
    goal: ZIKIR_GOAL
  } = useDhikr(user?.uid);

  const handleZikirPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    increment();
  };



  const PRAYER_KEYS = ['imsak', 'gunes', 'ogle', 'ikindi', 'aksam', 'yatsi'] as const;

  const PRAYER_LIST = [
    // Bugünün vakitleri
    { key: 'today_imsak', baseKey: 'imsak', title: 'Kalan', day: 'Bugün', icon: MoonLucide }, // Başlık dinamik değişecek
    { key: 'today_gunes', baseKey: 'gunes', title: 'Güneş', day: 'Bugün', icon: Sun },
    { key: 'today_ogle', baseKey: 'ogle', title: 'Öğle', day: 'Bugün', icon: Sun },
    { key: 'today_ikindi', baseKey: 'ikindi', title: 'İkindi', day: 'Bugün', icon: CloudSun },
    { key: 'today_aksam', baseKey: 'aksam', title: 'Akşam', day: 'Bugün', icon: Sunset },
    { key: 'today_yatsi', baseKey: 'yatsi', title: 'Yatsı', day: 'Bugün', icon: MoonLucide },
    // Yarının vakitleri
    { key: 'tomorrow_imsak', baseKey: 'imsak', title: 'İmsak', day: 'Yarın', icon: MoonLucide },
    { key: 'tomorrow_gunes', baseKey: 'gunes', title: 'Güneş', day: 'Yarın', icon: Sun },
    { key: 'tomorrow_ogle', baseKey: 'ogle', title: 'Öğle', day: 'Yarın', icon: Sun },
    { key: 'tomorrow_ikindi', baseKey: 'ikindi', title: 'İkindi', day: 'Yarın', icon: CloudSun },
    { key: 'tomorrow_aksam', baseKey: 'aksam', title: 'Akşam', day: 'Yarın', icon: Sunset },
    { key: 'tomorrow_yatsi', baseKey: 'yatsi', title: 'Yatsı', day: 'Yarın', icon: MoonLucide },
  ] as const;

  const prayerListRef = useRef<FlatList>(null);

  // Aktif kartın indexini hesapla
  const activePrayerIndex = (() => {
    if (!nextPrayer || !rawTimes) return -1;

    const baseIdx = PRAYER_KEYS.indexOf(nextPrayer as any);
    if (baseIdx === -1) return -1;

    const now = new Date();
    // Eğer şu an Yatsı'dan sonraysa (veya gece yarısından sonra ama imsaktan önce değilse, ki o zaman gün dönmüş olur)
    // Basit mantık: rawTimes bugünün vakitleri. 
    // Eğer now > rawTimes.isha -> O zaman biz bugünün sonundayız, sıradaki vakit yarının listesinde olmalı.
    // Ancak nextPrayer 'imsak' dönecektir.

    if (now > rawTimes.isha) {
      // Gece yarısına kadar olan süre: Yarın listesinden göster
      return baseIdx + 6;
    }

    return baseIdx;
  })();

  useEffect(() => {
    if (activePrayerIndex !== -1 && prayerListRef.current) {
      // Layout'un hazır olduğundan emin olmak için kısa bir gecikme
      setTimeout(() => {
        prayerListRef.current?.scrollToIndex({
          index: activePrayerIndex,
          animated: true,
          viewPosition: 0.5 // Kartı ortalar
        });
      }, 500);
    }
  }, [activePrayerIndex]);

  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      <View className="absolute inset-0 bg-background dark:bg-background-dark" />
      <View className="absolute inset-0 opacity-30 bg-background dark:bg-background-dark" />

      <SafeAreaView className="flex-1" edges={['top']}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          className="flex-1"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Link href="/profile" asChild>
            <TouchableOpacity className="flex-row items-center justify-between px-6 pt-2 mb-6">
              <View className="flex-row items-center gap-3">
                <View className="w-12 h-12 bg-secondary dark:bg-secondary-dark rounded-full items-center justify-center border-2 border-accent dark:border-accent-dark relative">
                  <Image
                    source={{ uri: "https://avatar.iran.liara.run/public/boy" }}
                    className="w-full h-full rounded-full"
                  />
                  <View className="absolute bottom-0 right-0 w-3 h-3 bg-success dark:bg-success-dark rounded-full border border-background dark:border-background-dark" />
                </View>
                <View>
                  <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-medium">Selamun Aleyküm,</Text>
                  <Text className="text-foreground dark:text-foreground-dark text-lg font-bold">{profile?.displayName || "Misafir"}</Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={handleLocationPress}
                disabled={locationLoading}
                className="flex-row items-center bg-surface dark:bg-surface-dark px-3 py-1.5 rounded-full border border-border dark:border-border-dark"
              >
                <MapPinLucide size={14} color={colors.accent} />
                <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-bold ml-1">
                  {locationLoading ? "..." : (profile?.location?.toUpperCase() || "KONUM SEÇ")}
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </Link>

          {/* Eid Special Banner */}
          {/* ... keep existing ... */}
          <Link href="/eid-greeting" asChild>
            <TouchableOpacity className="mx-6 mb-6 rounded-2xl overflow-hidden relative h-28 justify-center border border-accent/30 dark:border-accent-dark/30">
              <ImageBackground
                source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuAhckWUha9sDkLESHMagm7f_sSZTRiR6yZdYeIxgLgArAs4Nv4cjwvED7bogTOQgOZTx88st2VRzv-prBl68ylUZynU46zH0CNHO9ccU7yCGATASXPnxqcNfwR3E8BrHO6uJg3eG3w7JNHUz99z0wGfKPiaZWxsqRf0_T1Ik5t6ybUkC7sFglfri80Jpz_QpgnW5sc6tzvKg1SdikVNaXlJz4luuQQ5zcHjxZLHCciwRDOMTCDVy-6ILsZ7EfaSrkcvKxUw-S3HGN8" }}
                className="absolute inset-0 opacity-60"
                resizeMode="cover"
              />
              <LinearGradient
                colors={['rgba(15, 23, 42, 0.9)', 'transparent']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                className="absolute inset-0"
              />
              <View className="px-6 flex-row items-center justify-between">
                <View>
                  <View className="flex-row items-center gap-2 mb-1">
                    <Sparkles size={14} color={colors.accent} />
                    <Text className="text-accent dark:text-accent-dark font-bold text-xs uppercase tracking-widest">BAYRAM ÖZEL</Text>
                  </View>
                  <Text className="text-foreground dark:text-foreground-dark font-bold text-xl leading-snug">Ramazan Bayramınız{'\n'}Mübarek Olsun</Text>
                </View>
                <View className="bg-accent dark:bg-accent-dark rounded-full p-2.5 shadow-lg">
                  <MaterialIcons name="arrow-forward" size={20} color={colors.background} />
                </View>
              </View>
            </TouchableOpacity>
          </Link>

          {/* Circular Timer Section */}
          <View className="items-center justify-center py-4 mb-6 relative">
            <View className="absolute w-64 h-64 bg-accent/5 dark:bg-accent-dark/5 blur-[80px] rounded-full" />
            <View className="relative w-64 h-64 items-center justify-center">
              <Svg width="256" height="256" viewBox="0 0 256 256" className="transform -rotate-90">
                <Defs>
                  <SvgLinearGradient id="goldGradient" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor={colors.accent} stopOpacity="1" />
                    <Stop offset="1" stopColor={colors.accentLight} stopOpacity="1" />
                  </SvgLinearGradient>
                </Defs>
                <Circle cx="128" cy="128" r="110" stroke={colors.card} strokeWidth="6" fill="transparent" />
                <Circle
                  cx="128"
                  cy="128"
                  r="110"
                  stroke="url(#goldGradient)"
                  strokeWidth="6"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 110}
                  strokeDashoffset={2 * Math.PI * 110 * 0.25}
                  strokeLinecap="round"
                />
              </Svg>
              <View className="absolute inset-0 items-center justify-center">
                <View className="flex-row items-center gap-2 mb-1 opacity-70">
                  {ramadanStatus?.isRamadan ? (
                    <MoonLucide size={14} color={colors.accent} />
                  ) : (
                    <CalendarDays size={14} color={colors.accent} />
                  )}
                  <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-medium uppercase tracking-widest">{timerTitle}</Text>
                </View>
                {ramadanStatus?.isRamadan ? (
                  <View className="flex-row items-baseline gap-1 mt-1">
                    <Text className="text-[3.5rem] leading-none font-bold text-foreground dark:text-foreground-dark tracking-tighter">{timerHours}</Text>
                    <Text className="text-2xl font-bold text-accent/80 dark:text-accent-dark/80 mb-4">:</Text>
                    <Text className="text-[3.5rem] leading-none font-bold text-foreground dark:text-foreground-dark tracking-tighter">{timerMinutes}</Text>
                  </View>
                ) : (
                  <View className="flex-row items-baseline gap-1 mt-1">
                    <Text className="text-[4rem] leading-none font-bold text-foreground dark:text-foreground-dark tracking-tighter">
                      {ramadanCountdown.daysUntilRamadan || "--"}
                    </Text>
                  </View>
                )}
                <View className="mt-3 bg-accent/10 dark:bg-accent-dark/10 px-3 py-1 rounded-full border border-accent/20 dark:border-accent-dark/20">
                  <Text className="text-[10px] text-accent/90 dark:text-accent-dark/90 font-bold uppercase tracking-widest">{timerSubtitle}</Text>
                </View>
              </View>
              <View
                className="absolute w-4 h-4 bg-accent dark:bg-accent-dark rounded-full z-10"
                style={{ top: 128, left: 18, transform: [{ translateY: -8 }] }}
              />
            </View>
          </View>

          {/* Zikir Card */}
          {/* ... keep existing ... */}
          <View className="mx-6 mb-6 bg-card dark:bg-card-dark rounded-[32px] p-5 shadow-xl border border-border dark:border-border-dark relative overflow-hidden">
            <View className="flex-row justify-between items-center z-10">
              <View className="flex-1">
                <View className="flex-row items-center gap-1.5 mb-1">
                  <RotateCcw size={14} color={colors.accent} />
                  <Text className="text-accent dark:text-accent-dark text-[10px] font-bold uppercase tracking-widest opacity-80">GÜNLÜK ZİKİR ({zikirStep + 1}/3)</Text>
                </View>
                <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark mb-2">{currentZikir.label}</Text>
                <View className="flex-row items-center gap-2">
                  <View className="h-1.5 w-24 bg-background dark:bg-background-dark rounded-full overflow-hidden border border-border dark:border-border-dark">
                    <View
                      className="h-full bg-accent dark:bg-accent-dark"
                      style={{ width: `${(zikirCount / ZIKIR_GOAL) * 100}%` }}
                    />
                  </View>
                  <Text className="text-[10px] text-foreground-muted dark:text-foreground-muted-dark font-mono">{zikirCount}/{ZIKIR_GOAL}</Text>
                </View>
              </View>
              <View className="flex-row items-center gap-5">
                <Text className="text-5xl font-bold text-foreground/90 dark:text-foreground-dark/90 tracking-tighter">{zikirCount}</Text>
                <TouchableOpacity
                  onPress={handleZikirPress}
                  activeOpacity={0.8}
                  className="w-16 h-16 rounded-full bg-accent dark:bg-accent-dark items-center justify-center border-[3px] border-background dark:border-background-dark shadow-lg"
                >
                  <Fingerprint size={32} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* AI Manevi Rehber Card */}
          {/* ... keep existing ... */}
          <View className="mx-6 mb-8 rounded-[32px] p-[1px] relative">
            <LinearGradient
              colors={['rgba(59, 130, 246, 0.2)', 'rgba(168, 85, 247, 0.1)']}
              className="absolute inset-0 rounded-[32px]"
            />
            <View className="bg-card/90 dark:bg-card-dark/90 backdrop-blur-md rounded-[32px] p-5 overflow-hidden">
              <View className="absolute -right-4 -bottom-4 opacity-5 rotate-12">
                <Sparkles size={110} color={colors.text} />
              </View>
              <View className="relative z-10">
                <View className="inline-flex flex-row items-center self-start gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 dark:bg-primary-dark/10 border border-primary/20 dark:border-primary-dark/20 mb-2">
                  <Sparkles size={12} color={colors.primary} />
                  <Text className="text-primary dark:text-primary-dark text-[10px] font-bold uppercase tracking-wide">TERCİHLERİNİZE GÖRE</Text>
                </View>
                <Text className="text-lg font-bold text-foreground dark:text-foreground-dark mb-1">Al Manevi Rehber</Text>
                <Text className="text-foreground-muted dark:text-foreground-muted-dark text-sm mb-4 leading-relaxed">Bugünkü ruh halinize ve vaktinize özel manevi tavsiyeler.</Text>
                <TouchableOpacity
                  onPress={() => router.push("/ai-guide")}
                  className="w-full py-3.5 rounded-xl bg-foreground dark:bg-foreground-dark flex-row items-center justify-center gap-2 shadow-lg active:scale-[0.98]"
                >
                  <Wand2 size={18} color={colors.background} />
                  <Text className="text-background dark:text-background-dark font-bold text-sm">İçerik Oluştur</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Motivation Widget */}
          {/* ... keep existing ... */}
          <View className="mx-6 mb-8 bg-card dark:bg-card-dark rounded-[32px] p-6 border border-border dark:border-border-dark shadow-lg relative overflow-hidden">
            <View className="absolute top-4 right-4 opacity-10">
              <Sparkles size={80} color={colors.accent} />
            </View>
            <View className="flex-row items-center gap-2 mb-3">
              <View className="w-1 h-4 bg-accent dark:bg-accent-dark rounded-full" />
              <Text className="text-accent dark:text-accent-dark text-xs font-bold uppercase tracking-widest">GÜNÜN MOTİVASYONU</Text>
            </View>
            <Text className="text-foreground dark:text-foreground-dark text-xl font-medium leading-relaxed mb-4 italic">
              "Niyetin temizse, yolun daima aydınlıktır. Sabret, şükret ve seyret."
            </Text>
            <View className="flex-row items-center justify-between">
              <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-medium">Mevlana Celaleddin Rumi</Text>
              <TouchableOpacity className="bg-accent/10 dark:bg-accent-dark/10 p-2 rounded-full border border-accent/20 dark:border-accent-dark/20">
                <MaterialIcons name="share" size={18} color={colors.accent} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Prayer Times Horizontal Scroll */}
          <View className="pl-6 mb-8">
            <View className="flex-row items-center justify-between pr-6 mb-4">
              <View className="flex-row items-center gap-2">
                <MoonLucide size={20} color={colors.accent} />
                <Text className="text-base font-bold text-foreground dark:text-foreground-dark">Namaz Vakitleri</Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/(tabs)/calendar')}>
                <Text className="text-xs text-accent dark:text-accent-dark font-medium">Tümünü Gör</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              ref={prayerListRef}
              data={PRAYER_LIST}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 24, paddingTop: 16, paddingBottom: 16, gap: 12 }}
              keyExtractor={(item) => item.key}
              renderItem={({ item, index }) => {
                const Icon = item.icon;
                let time = "";

                // Vakti belirle
                if (item.day === 'Bugün' && prayerTimes) {
                  time = (prayerTimes as any)[item.baseKey];
                } else if (item.day === 'Yarın' && tomorrowPrayerTimes) {
                  time = (tomorrowPrayerTimes as any)[item.baseKey];
                }

                const isActive = index === activePrayerIndex;

                return (
                  <View>
                    {/* Yarın etiketi */}
                    {item.day === 'Yarın' && isActive && (
                      <View className="absolute -top-3 left-0 right-0 items-center z-10">
                        <View className="bg-accent px-2 py-0.5 rounded-full">
                          <Text className="text-[8px] text-background font-bold uppercase">YARIN</Text>
                        </View>
                      </View>
                    )}

                    <PrayerCard
                      title={item.title === 'Kalan' ? 'İMSAK' : item.title.toUpperCase()}
                      time={time}
                      icon={<Icon size={14} color={isActive ? colors.background : colors.textMuted} />}
                      isActive={isActive}
                      colors={colors}
                    />
                  </View>
                );
              }}
              ListEmptyComponent={<Text className="text-foreground-muted">Yükleniyor...</Text>}
              onScrollToIndexFailed={(info) => {
                const wait = new Promise(resolve => setTimeout(resolve, 500));
                wait.then(() => {
                  prayerListRef.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0.5 });
                });
              }}
            />
          </View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}


