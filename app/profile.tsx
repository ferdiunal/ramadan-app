import { useAuth } from "@/context/AuthContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useThemeColors } from "@/hooks/use-theme-color";
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from "expo-linear-gradient";
import { Link, router } from "expo-router";
import { ArrowLeft, Bell, ChevronRight, Edit3, Globe, HelpCircle, LogOut, Mail, MapPin, Moon, Shield, Smartphone, Utensils, X } from "lucide-react-native";
import { useState } from "react";
import { Alert, Image, Modal, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const USER_AVATAR = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=60";

export default function ProfileScreen() {
    const { colorScheme, toggleColorScheme } = useColorScheme();
    const colors = useThemeColors();
    const { user, logout, deleteAccount } = useAuth();
    const [avatar, setAvatar] = useState(USER_AVATAR);
    const [language, setLanguage] = useState('Türkçe');
    const [modalVisible, setModalVisible] = useState(false);

    const handleLogout = () => {
        Alert.alert(
            'Oturumu Kapat',
            'Oturumunuzu kapatmak istediğinizden emin misiniz?',
            [
                { text: 'İptal', style: 'cancel' },
                {
                    text: 'Oturumu Kapat',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await logout();
                            router.replace('/onboarding');
                        } catch (error) {
                            Alert.alert('Hata', 'Oturum kapatılırken bir hata oluştu.');
                        }
                    }
                }
            ]
        );
    };

    const handleDeleteAccount = () => {
        Alert.alert(
            'Hesabı Sil',
            'Bu işlem geri alınamaz! Hesabınızı ve tüm verilerinizi kalıcı olarak silmek istediğinizden emin misiniz?',
            [
                { text: 'İptal', style: 'cancel' },
                {
                    text: 'Kalıcı Olarak Sil',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteAccount();
                            router.replace('/onboarding');
                        } catch (error) {
                            Alert.alert('Hata', 'Hesap silinirken bir hata oluştu. Lütfen önce tekrar giriş yapın.');
                        }
                    }
                }
            ]
        );
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setAvatar(result.assets[0].uri);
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
                                <Image
                                    source={{ uri: avatar }}
                                    className="w-full h-full rounded-full"
                                />
                            </View>
                            <TouchableOpacity
                                onPress={pickImage}
                                className="absolute bottom-1 right-1 bg-accent dark:bg-accent-dark p-2 rounded-full border-2 border-background dark:border-background-dark"
                            >
                                <Edit3 size={16} color="white" />
                            </TouchableOpacity>
                        </View>

                        <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark mb-1">Ahmet Yılmaz</Text>
                        <View className="flex-row items-center gap-1 mb-3">
                            <MapPin size={14} color={colors.accent} />
                            <Text className="text-accent dark:text-accent-dark text-sm font-medium">İstanbul, TR</Text>
                        </View>
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-bold uppercase tracking-widest">
                            {user?.isAnonymous ? 'MİSAFİR KULLANICI' : 'ÜYE: MART 2024'}
                        </Text>
                    </View>

                    {/* Section: Account Linking (Only for Anonymous) */}
                    {user?.isAnonymous && (
                        <View className="px-6 mt-2 mb-4">
                            <View className="bg-orange-500/10 dark:bg-orange-500/20 rounded-2xl p-4 border border-orange-500/20 mb-4">
                                <Text className="text-orange-600 dark:text-orange-400 font-bold mb-1">Hesabınızı Kaybetmeyin</Text>
                                <Text className="text-orange-800 dark:text-orange-200 text-sm">
                                    Verileriniz şu an sadece bu cihazda. Silinmemesi için hesabınızı bağlayın.
                                </Text>
                            </View>

                            <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-bold uppercase tracking-wider mb-3 px-2">Hesabı Bağla</Text>
                            <View className="bg-card dark:bg-card-dark rounded-2xl border border-border dark:border-border-dark overflow-hidden">

                                {/* Apple */}
                                <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-border/50 dark:border-border-dark/50 active:opacity-80">
                                    <View className="flex-row items-center gap-4">
                                        <View className="w-11 h-11 rounded-xl bg-black items-center justify-center">
                                            <Smartphone size={20} color="white" />
                                        </View>
                                        <View>
                                            <Text className="text-foreground dark:text-foreground-dark font-semibold text-base">Apple ile Bağlan</Text>
                                            <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs">Apple hesabınızı kullanın</Text>
                                        </View>
                                    </View>
                                    <ChevronRight size={20} color={colors.accent} />
                                </TouchableOpacity>

                                {/* Google */}
                                <TouchableOpacity className="flex-row items-center justify-between p-4 active:opacity-80">
                                    <View className="flex-row items-center gap-4">
                                        <View className="w-11 h-11 rounded-xl bg-blue-600 items-center justify-center">
                                            <Mail size={20} color="white" />
                                        </View>
                                        <View>
                                            <Text className="text-foreground dark:text-foreground-dark font-semibold text-base">Google ile Bağlan</Text>
                                            <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs">Google hesabınızı kullanın</Text>
                                        </View>
                                    </View>
                                    <ChevronRight size={20} color={colors.accent} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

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
                                    value={colorScheme === 'dark'}
                                    onValueChange={toggleColorScheme}
                                    trackColor={{ false: colors.border, true: colors.accent }}
                                    thumbColor={'#FFFFFF'}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Section: Account & Security */}
                    <View className="px-6 mt-6">
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs font-bold uppercase tracking-wider mb-3 px-2">Hesap ve Güvenlik</Text>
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
                            onPress={handleLogout}
                            className="w-full bg-secondary dark:bg-secondary-dark border border-border dark:border-border-dark py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-sm"
                        >
                            <LogOut size={20} color={colors.accent} />
                            <Text className="text-accent dark:text-accent-dark font-bold text-base">Oturumu Kapat</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={handleDeleteAccount}
                            className="w-full py-2 items-center"
                        >
                            <Text className="text-error dark:text-error-dark font-semibold text-sm">Hesabı Kalıcı Olarak Sil</Text>
                        </TouchableOpacity>

                        <Text className="text-center text-foreground-subtle dark:text-foreground-subtle-dark text-xs mt-2 leading-5">
                            Ramadan Assistant v2.4.0{'\n'}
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
