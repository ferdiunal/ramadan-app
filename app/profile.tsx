import { useProfile } from "@/context/ProfileContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useThemeColors } from "@/hooks/use-theme-color";
import Constants from "expo-constants";
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from "expo-linear-gradient";
import { Link, router } from "expo-router";
import { ArrowLeft, Bell, ChevronRight, Edit3, Globe, HelpCircle, MapPin, Moon, Shield, UserRound, Utensils, X } from "lucide-react-native";
import { useState } from "react";
import { Alert, Image, Modal, Platform, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
    const { colorScheme, toggleColorScheme } = useColorScheme();
    const colors = useThemeColors();
    const { profile, avatar, updateAvatar, clearData } = useProfile();
    const [language, setLanguage] = useState('Türkçe');
    const [modalVisible, setModalVisible] = useState(false);

    const confirmAction = (title: string, message: string, action: () => Promise<void>) => {
        const perform = async () => {
            try {
                await action();
                if (router.canDismiss()) router.dismissAll();
                router.replace("/onboarding");
            } catch {
                const error = "İşlem tamamlanamadı. Lütfen tekrar deneyin.";
                if (Platform.OS === "web") window.alert(error);
                else Alert.alert("Hata", error);
            }
        };
        if (Platform.OS === "web") {
            if (window.confirm(message)) void perform();
            return;
        }
        Alert.alert(title, message, [
            { text: "İptal", style: "cancel" },
            { text: title, style: "destructive", onPress: perform },
        ]);
    };

    const handleClearData = () => confirmAction(
        "Cihazdaki Verileri Sil",
        "Konum, profil fotoğrafı, tercihler, favoriler, zikir sayacı ve kaydedilen rehberler bu cihazdan silinecek. Devam edilsin mi?",
        clearData
    );

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            base64: true,
            quality: 0.5,
        });

        if (!result.canceled) {
            try {
                const image = result.assets[0];
                const mime = Platform.OS === "web" ? image.mimeType : "image/jpeg";
                if (!image.base64 || !mime?.startsWith("image/")) throw new Error("Invalid image");
                // Keep the encoded photo below Android AsyncStorage's single-row limit.
                if (Platform.OS === "android" && image.base64.length > 1_900_000) {
                    Alert.alert("Fotoğraf çok büyük", "Lütfen daha küçük bir fotoğraf seçin.");
                    return;
                }
                await updateAvatar(`data:${mime};base64,${image.base64}`);
            } catch {
                const message = "Profil fotoğrafı bu cihaza kaydedilemedi.";
                if (Platform.OS === "web") window.alert(message);
                else Alert.alert("Hata", message);
            }
        }
    };

    const LANGUAGES = [
        { code: 'tr', name: 'Türkçe', label: 'TR' },
        { code: 'en', name: 'English', label: 'EN' },
        { code: 'ar', name: 'العربية', label: 'AR' },
    ];

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            {/* Header Background Gradient (Subtle) */}
            <LinearGradient
                colors={[`${colors.surface}66`, 'transparent']}
                className="absolute top-0 left-0 right-0 h-96"
            />

            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Top Bar */}
                <View className="flex-row items-center justify-between px-6 py-4 border-b border-border dark:border-border-dark bg-background/80 dark:bg-background-dark/80 backdrop-blur-md">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 items-start"
                    >
                        <ArrowLeft size={24} color={colors.accent} />
                    </TouchableOpacity>
                    <Text className="text-lg font-bold text-foreground dark:text-foreground-dark">Profil</Text>
                    <View className="w-10" />
                </View>

                <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
                    {/* Profile Header */}
                    <View className="items-center py-8">
                        <View className="relative mb-4">
                            <View className="w-32 h-32 rounded-full border-4 border-accent dark:border-accent-dark p-1">
                                {avatar ? (
                                    <Image accessibilityLabel="Profil fotoğrafı" source={{ uri: avatar }} className="w-full h-full rounded-full" />
                                ) : (
                                    <View className="flex-1 items-center justify-center">
                                        <UserRound size={64} color={colors.accent} />
                                    </View>
                                )}
                            </View>
                            <TouchableOpacity
                                accessibilityLabel="Profil fotoğrafını değiştir"
                                onPress={pickImage}
                                className="absolute bottom-1 right-1 bg-accent dark:bg-accent-dark p-2 rounded-full border-2 border-background dark:border-background-dark"
                            >
                                <Edit3 size={16} color="white" />
                            </TouchableOpacity>
                        </View>

                        <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark mb-1">Misafir</Text>
                        <View className="flex-row items-center gap-1 mb-3">
                            <MapPin size={14} color={colors.accent} />
                            <Text className="text-accent dark:text-accent-dark text-sm font-medium">{profile.location || "İstanbul"}</Text>
                        </View>
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-sm">
                            Verileriniz yalnızca bu cihazda saklanır.
                        </Text>
                    </View>

                    {/* Section: Personalization */}
                    <View className="px-6 mt-2">
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-bold uppercase tracking-wider mb-3 px-2">Kişiselleştirme</Text>
                        <View className="bg-card dark:bg-card-dark rounded-2xl border border-border dark:border-border-dark overflow-hidden">

                            {/* Nutrition */}
                            <Link href="/nutrition-preferences" asChild>
                                <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-border/50 dark:border-border-dark/50 active:opacity-80">
                                    <View className="flex-row items-center gap-4">
                                        <View className="w-11 h-11 rounded-xl bg-secondary dark:bg-secondary-dark items-center justify-center">
                                            <Utensils size={20} color={colors.text} />
                                        </View>
                                        <View>
                                            <Text className="text-foreground dark:text-foreground-dark font-semibold text-base">Beslenme Tercihleri</Text>
                                            <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs">Vegan, Glutensiz, AI Menü</Text>
                                        </View>
                                    </View>
                                    <ChevronRight size={20} color={colors.accent} />
                                </TouchableOpacity>
                            </Link>

                            {/* Notifications */}
                            <Link href="/notifications" asChild>
                                <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-border/50 dark:border-border-dark/50 active:opacity-80">
                                    <View className="flex-row items-center gap-4">
                                        <View className="w-11 h-11 rounded-xl bg-secondary dark:bg-secondary-dark items-center justify-center">
                                            <Bell size={20} color={colors.text} />
                                        </View>
                                        <View>
                                            <Text className="text-foreground dark:text-foreground-dark font-semibold text-base">Bildirim Ayarları</Text>
                                            <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs">Ezan vakitleri ve hatırlatıcılar</Text>
                                        </View>
                                    </View>
                                    <ChevronRight size={20} color={colors.accent} />
                                </TouchableOpacity>
                            </Link>

                            {/* Language */}
                            <TouchableOpacity
                                onPress={() => setModalVisible(true)}
                                className="flex-row items-center justify-between p-4 border-b border-border/50 dark:border-border-dark/50 active:opacity-80"
                            >
                                <View className="flex-row items-center gap-4">
                                    <View className="w-11 h-11 rounded-xl bg-secondary dark:bg-secondary-dark items-center justify-center">
                                        <Globe size={20} color={colors.text} />
                                    </View>
                                    <View>
                                        <Text className="text-foreground dark:text-foreground-dark font-semibold text-base">Dil Seçimi</Text>
                                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs">Uygulama dili: {language}</Text>
                                    </View>
                                </View>
                                <View className="flex-row items-center gap-1">
                                    <Text className="text-accent dark:text-accent-dark font-medium text-sm">{LANGUAGES.find(l => l.name === language)?.label || 'TR'}</Text>
                                    <ChevronRight size={20} color={colors.accent} />
                                </View>
                            </TouchableOpacity>

                            {/* Theme */}
                            <View className="flex-row items-center justify-between p-4 active:opacity-80">
                                <View className="flex-row items-center gap-4">
                                    <View className="w-11 h-11 rounded-xl bg-secondary dark:bg-secondary-dark items-center justify-center">
                                        <Moon size={20} color={colors.text} />
                                    </View>
                                    <View>
                                        <Text className="text-foreground dark:text-foreground-dark font-semibold text-base">Tema</Text>
                                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs">{colorScheme === 'dark' ? 'Koyu' : 'Açık'} Tema Aktif</Text>
                                    </View>
                                </View>
                                <Switch
                                    accessibilityLabel="Koyu tema"
                                    value={colorScheme === 'dark'}
                                    onValueChange={toggleColorScheme}
                                    trackColor={{ false: colors.border, true: colors.accent }}
                                    thumbColor={'#FFFFFF'}
                                />
                            </View>
                        </View>
                    </View>

                    <View className="px-6 mt-6">
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-bold uppercase tracking-wider mb-3 px-2">Gizlilik ve Destek</Text>
                        <View className="bg-card dark:bg-card-dark rounded-2xl border border-border dark:border-border-dark overflow-hidden">

                            {/* Privacy */}
                            <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-border/50 dark:border-border-dark/50 active:opacity-80">
                                <View className="flex-row items-center gap-4">
                                    <Shield size={24} color={colors.textMuted} />
                                    <Text className="text-foreground dark:text-foreground-dark font-medium text-base">Gizlilik Ayarları</Text>
                                </View>
                                <ChevronRight size={20} color={colors.accent} />
                            </TouchableOpacity>

                            {/* Help */}
                            <TouchableOpacity className="flex-row items-center justify-between p-4 active:opacity-80">
                                <View className="flex-row items-center gap-4">
                                    <HelpCircle size={24} color={colors.textMuted} />
                                    <Text className="text-foreground dark:text-foreground-dark font-medium text-base">Yardım ve Destek</Text>
                                </View>
                                <ChevronRight size={20} color={colors.accent} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Bottom Actions */}
                    <View className="px-6 mt-10 gap-4">
                        <TouchableOpacity
                            onPress={handleClearData}
                            className="w-full py-2 items-center"
                        >
                            <Text className="text-error dark:text-error-dark font-semibold text-sm">Cihazdaki Verileri Sil</Text>
                        </TouchableOpacity>

                        <Text className="text-center text-foreground-subtle dark:text-foreground-subtle-dark text-xs mt-2 leading-5">
                            Ramazan Asistanı v{Constants.expoConfig?.version}{'\n'}
                            Made with ❤️ for the community
                        </Text>
                    </View>

                </ScrollView>

                {/* Language Selection Modal */}
                <Modal
                    animationType="fade"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View className="flex-1 justify-center items-center bg-black/80">
                        <View className="bg-card dark:bg-card-dark w-[85%] rounded-3xl overflow-hidden border border-border dark:border-border-dark">
                            <View className="flex-row justify-between items-center p-5 border-b border-border dark:border-border-dark">
                                <Text className="text-foreground dark:text-foreground-dark text-lg font-bold">Dil Seçimi</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}>
                                    <X size={24} color={colors.textMuted} />
                                </TouchableOpacity>
                            </View>

                            <View>
                                {LANGUAGES.map((lang, index) => (
                                    <TouchableOpacity
                                        key={lang.code}
                                        onPress={() => {
                                            setLanguage(lang.name);
                                            setModalVisible(false);
                                        }}
                                        className={`flex-row items-center justify-between p-5 active:opacity-80 ${index !== LANGUAGES.length - 1 ? 'border-b border-border/50 dark:border-border-dark/50' : ''}`}
                                    >
                                        <Text className={`font-medium text-base ${language === lang.name ? 'text-accent dark:text-accent-dark' : 'text-foreground dark:text-foreground-dark'}`}>
                                            {lang.name}
                                        </Text>
                                        {language === lang.name && (
                                            <View className="w-3 h-3 rounded-full bg-accent dark:bg-accent-dark" />
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>
                </Modal>

            </SafeAreaView>
        </View>
    );
}
