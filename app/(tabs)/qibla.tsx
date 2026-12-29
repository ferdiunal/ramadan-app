import { useThemeColors } from '@/hooks/use-theme-color';
import { getCurrentLocation } from '@/services/location-service';
import { MaterialIcons } from '@expo/vector-icons';
import { useIsFocused, useNavigation } from 'expo-router';
import { Coordinates, Qibla } from 'adhan';
import * as Location from 'expo-location';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Platform, Pressable, Text, TouchableOpacity, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const CALIBRATION_TIPS = [
    { icon: 'gesture', text: 'Telefonunuzu havada 8 şeklinde hareket ettirin' },
    { icon: 'phone-android', text: 'Telefonu düz ve yatay tutun' },
    { icon: 'speaker-phone', text: 'Hoparlör ve mikrofon gibi manyetik cihazlardan uzak durun' },
    { icon: 'iron', text: 'Metal nesnelerden uzak durun' },
    { icon: 'refresh', text: 'Doğruluk düşükse ekrana dokunarak konumu yenileyin' },
];

export default function QiblaScreen() {
    const focused = useIsFocused();
    return focused ? <QiblaCompass /> : null;
}

function QiblaCompass() {
    const colors = useThemeColors();
    const navigation = useNavigation();
    const active = useRef(false);

    // State
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [qiblaAngle, setQiblaAngle] = useState<number>(0);
    const [distance, setDistance] = useState<number>(0);
    const [accuracy, setAccuracy] = useState<number | null>(null);
    const [locationName, setLocationName] = useState<string>('Konum Bekleniyor...');
    const [isRefreshing, setIsRefreshing] = useState(true);
    const [showCalibrationModal, setShowCalibrationModal] = useState(false);

    // Animations
    const heading = useSharedValue(0); // 0-360

    const refreshLocation = useCallback(async () => {
        try {
            // 1. Request Permissions
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (!active.current) return;
            if (status !== 'granted') {
                setLocationName("Konum izni gerekli");
                Alert.alert('İzin Gerekli', 'Kıble yönünü bulmak için konum iznine ihtiyacımız var.');
                setLocation(null);
                return;
            }

            // 2. Get Location
            const loc = await getCurrentLocation({
                accuracy: Location.Accuracy.High,
            });
            if (!active.current) return;
            // 3. Calculate Qibla
            const coords = new Coordinates(loc.coords.latitude, loc.coords.longitude);
            const qibla = Qibla(coords);
            setQiblaAngle(qibla);

            // Approximate distance to Mecca
            const R = 6371; // km
            const dLat = (21.4225 - loc.coords.latitude) * Math.PI / 180;
            const dLon = (39.8262 - loc.coords.longitude) * Math.PI / 180;
            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(loc.coords.latitude * Math.PI / 180) * Math.cos(21.4225 * Math.PI / 180) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            setDistance(Math.round(R * c));
            setLocation(loc);
            setLocationName("Konum Alındı");

            // Reverse Geocode
            try {
                const reverseGeocode = Platform.OS === "web" ? [] : await Location.reverseGeocodeAsync({
                    latitude: loc.coords.latitude,
                    longitude: loc.coords.longitude
                });
                if (reverseGeocode.length > 0) {
                    const place = reverseGeocode[0];
                    const name = place.city || place.subregion || place.region || 'Bilinmeyen Konum';
                    const country = place.country || '';
                    setLocationName(`${name}, ${country}`);
                }
            } catch (e) {
                console.log("Geocoding error", e);
                setLocationName("Konum Alındı");
            }
        } catch (error) {
            if (!active.current) return;
            setLocation(null);
            setLocationName("Konum alınamadı");
            console.warn("Location refresh error:", error);
            Alert.alert("Hata", "Konum güncellenemedi.");
        } finally {
            setIsRefreshing(false);
        }
    }, []);

    const handleRefresh = () => {
        if (isRefreshing) return;
        setIsRefreshing(true);
        void refreshLocation();
    };

    useEffect(() => {
        active.current = true;
        const timer = setTimeout(refreshLocation, 0);
        return () => {
            active.current = false;
            clearTimeout(timer);
        };
    }, [refreshLocation]);

    const hasLocation = location !== null;
    useEffect(() => {
        if (Platform.OS === "web" || !hasLocation) return;
        let cancelled = false;
        let subscription: Location.LocationSubscription | undefined;
        const onError = () => {
            if (!cancelled) setAccuracy(null);
        };
        void Location.watchHeadingAsync(reading => {
            if (cancelled) return;
            const angle = reading.trueHeading >= 0 ? reading.trueHeading : reading.magHeading;
            if (angle < 0) return onError();
            // Cross north via the shorter arc instead of rotating a full turn.
            const current = heading.get();
            const delta = ((angle - current) % 360 + 540) % 360 - 180;
            heading.set(withTiming(current + delta, { duration: 100, easing: Easing.linear }));
            setAccuracy(reading.accuracy);
        }, onError).then(watch => {
            if (cancelled) watch.remove();
            else subscription = watch;
        }).catch(onError);

        return () => {
            cancelled = true;
            subscription?.remove();
        };
    }, [hasLocation, heading]);

    const compassStyle = useAnimatedStyle(() => {
        return {
            transform: [{ rotate: `${accuracy === null ? 0 : -heading.value}deg` }],
        };
    });

    const isAligned = useDerivedValue(() => {
        if (!hasLocation || !accuracy) return false;
        const normalizedBodyHeading = (heading.value % 360 + 360) % 360;
        const diffAngle = Math.abs(normalizedBodyHeading - qiblaAngle);
        const trueDiff = Math.min(diffAngle, 360 - diffAngle);
        return trueDiff < 5;
    });

    const isAlignedState = useDerivedValue(() => {
        return isAligned.value ? 1 : 0;
    });

    const glowStyle = useAnimatedStyle(() => {
        const opacity = interpolate(isAlignedState.value, [0, 1], [0.1, 0.6]);
        return {
            opacity: withTiming(opacity, { duration: 500 })
        };
    });

    return (
        <Pressable onPress={handleRefresh} className="flex-1 bg-background dark:bg-background-dark relative">
            {/* Loading Overlay */}
            {isRefreshing && (
                <View className="absolute inset-0 z-50 bg-black/50 items-center justify-center">
                    <View className="bg-card dark:bg-card-dark p-6 rounded-2xl items-center">
                        <ActivityIndicator size="large" color={colors.accent} />
                        <Text className="text-foreground dark:text-foreground-dark mt-3 font-medium">Konum Güncelleniyor...</Text>
                    </View>
                </View>
            )}

            {/* Calibration Tips Modal */}
            <Modal
                visible={showCalibrationModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowCalibrationModal(false)}
            >
                <Pressable
                    className="flex-1 bg-black/60 items-center justify-center p-6"
                    onPress={() => setShowCalibrationModal(false)}
                >
                    <Pressable
                        className="bg-card dark:bg-card-dark rounded-3xl p-6 w-full max-w-sm"
                        onPress={(e) => e.stopPropagation()}
                    >
                        <View className="flex-row items-center justify-between mb-4">
                            <Text className="text-xl font-bold text-foreground dark:text-foreground-dark">Kalibrasyon İpuçları</Text>
                            <TouchableOpacity onPress={() => setShowCalibrationModal(false)}>
                                <MaterialIcons name="close" size={24} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>

                        <View className="space-y-4">
                            {CALIBRATION_TIPS.map((tip, index) => (
                                <View key={index} className="flex-row items-start gap-3 py-2">
                                    <View className="w-10 h-10 rounded-full bg-accent/10 items-center justify-center">
                                        <MaterialIcons name={tip.icon as any} size={20} color={colors.accent} />
                                    </View>
                                    <Text className="flex-1 text-foreground dark:text-foreground-dark text-sm leading-relaxed">
                                        {tip.text}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        <TouchableOpacity
                            className="mt-6 py-3 bg-accent rounded-xl items-center"
                            onPress={() => setShowCalibrationModal(false)}
                        >
                            <Text className="text-white font-bold">Anladım</Text>
                        </TouchableOpacity>
                    </Pressable>
                </Pressable>
            </Modal>

            <SafeAreaView className="flex-1 px-6">
                {/* Header */}
                <View className="flex-row items-center justify-between py-4">
                    <TouchableOpacity
                        accessibilityLabel="Kıbleden geri dön"
                        onPress={() => navigation.goBack()}
                        className="w-10 h-10 items-center justify-center rounded-full bg-surface dark:bg-surface-dark"
                    >
                        <MaterialIcons name="arrow-back-ios-new" size={20} color={colors.text} />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-foreground dark:text-foreground-dark">Kıble Bulucu</Text>
                    <TouchableOpacity
                        accessibilityLabel="Kıble konumunu yenile"
                        onPress={handleRefresh}
                        className="w-10 h-10 items-center justify-center"
                    >
                        <MaterialIcons name="refresh" size={24} color={colors.accent} />
                    </TouchableOpacity>
                </View>

                {hasLocation ? (
                    <>
                        {/* Status Badge */}
                        <View className="items-center mt-4 mb-8">
                            <View className="flex-row items-center gap-2 px-3 py-1.5 rounded-full bg-surface dark:bg-surface-dark border border-border dark:border-border-dark">
                                <View className={`w-2 h-2 rounded-full ${accuracy === 3 ? 'bg-green-500' : 'bg-yellow-500'}`} />
                                <Text className="text-[10px] uppercase font-bold tracking-widest text-foreground-muted dark:text-foreground-muted-dark">
                                    {accuracy === null ? "Kuzey yukarıda" : `${["Güvenilmez", "Düşük", "Orta", "Yüksek"][accuracy]} doğruluk`}
                                </Text>
                            </View>
                        </View>

                        {/* Compass Container */}
                        <View className="flex-1 items-center justify-center">
                            <View testID="qibla-compass" className="relative w-[300px] h-[300px] items-center justify-center">
                                {/* Glow Effect */}
                                <Animated.View
                                    style={[glowStyle]}
                                    className="absolute inset-0 rounded-full bg-accent blur-3xl"
                                />

                                {/* Outer Ring Static */}
                                <View className="absolute inset-0 rounded-full border-2 border-border dark:border-border-dark opacity-20" />

                                {/* Rotating Compass Dial */}
                                <Animated.View style={[{ width: '100%', height: '100%' }, compassStyle]}>
                                    {/* N-S-E-W Markers */}
                                    <View className="absolute top-4 left-1/2 -ml-2"><Text className="font-bold text-red-500">N</Text></View>
                                    <View className="absolute bottom-4 left-1/2 -ml-2"><Text className="font-bold text-foreground-muted">S</Text></View>
                                    <View className="absolute right-4 top-1/2 -mt-3"><Text className="font-bold text-foreground-muted">E</Text></View>
                                    <View className="absolute left-4 top-1/2 -mt-3"><Text className="font-bold text-foreground-muted">W</Text></View>

                                    {/* Ticks */}
                                    <View className="absolute inset-4 rounded-full border border-accent/20" />

                                    {/* Qibla Marker (Attached to Dial) */}
                                    <View
                                        style={{
                                            position: 'absolute',
                                            top: 0, left: 0, right: 0, bottom: 0,
                                            transform: [{ rotate: `${qiblaAngle}deg` }]
                                        }}
                                    >
                                        <View className="items-center mt-8">
                                            <MaterialIcons name="mosque" size={32} color={colors.accent} />
                                            <View className="w-0.5 h-16 bg-accent/50 rounded-full mt-1" />
                                        </View>
                                    </View>
                                </Animated.View>

                                {/* Center Info */}
                                <View className="absolute bg-background/80 dark:bg-background-dark/80 backdrop-blur-md w-32 h-32 rounded-full items-center justify-center border border-accent/20 z-10">
                                    <Text className="text-3xl font-extrabold text-foreground dark:text-foreground-dark">{Math.round(qiblaAngle)}°</Text>
                                    <Text className="text-[10px] font-bold text-accent uppercase tracking-widest mt-1">KIBLE</Text>
                                </View>

                                {/* Static Phone Top Indicator */}
                                <View className="absolute -top-6 w-1 h-4 bg-red-500 rounded-full" />
                            </View>
                        </View>
                    </>
                ) : (
                    <View className="flex-1 items-center justify-center">
                        <MaterialIcons name="location-off" size={56} color={colors.textMuted} />
                        {!isRefreshing && (
                            <TouchableOpacity onPress={handleRefresh} className="mt-4 px-5 py-3 rounded-xl bg-accent">
                                <Text className="font-bold text-white">Konumu tekrar dene</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {/* Footer Info */}
                <View className="mt-auto mb-8 items-center space-y-4">
                    <Text className="text-xl font-bold text-foreground dark:text-foreground-dark text-center">
                        {locationName}
                    </Text>
                    {location && (
                        <View className="flex-row items-center gap-2">
                            <MaterialIcons name="location-on" size={16} color={colors.accent} />
                            <Text className="text-foreground-muted dark:text-foreground-muted-dark font-medium">
                                Mekke’ye Uzaklık: {distance} km
                            </Text>
                        </View>
                    )}

                    <TouchableOpacity
                        className="flex-row items-center gap-2 px-6 py-3 bg-surface dark:bg-surface-dark rounded-xl border border-border dark:border-border-dark mt-4"
                        onPress={() => setShowCalibrationModal(true)}
                    >
                        <MaterialIcons name="explore" size={20} color={colors.accent} />
                        <Text className="text-sm font-semibold text-foreground dark:text-foreground-dark">Kalibrasyon İpuçları</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </Pressable>
    );
}
