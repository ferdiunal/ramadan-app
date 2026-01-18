import { useThemeColors } from "@/hooks/use-theme-color";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Bell, Check, Clock, Music, Volume2 } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificationDetailScreen() {
    const { id, label } = useLocalSearchParams<{ id: string, label: string }>();
    const colors = useThemeColors();

    // Mock State - in a real app this would come from a context or store based on 'id'
    const [offset, setOffset] = useState('0'); // 0 = Vaktinde
    const [sound, setSound] = useState('ezan');
    const [vibration, setVibration] = useState(true);

    const OFFSETS = [
        { id: '0', label: 'Vaktinde' },
        { id: '15', label: '15 dk önce' },
        { id: '30', label: '30 dk önce' },
        { id: '45', label: '45 dk önce' },
    ];

    const SOUNDS = [
        { id: 'standard', label: 'Standart', icon: Bell },
        { id: 'ezan', label: 'Ezan Sesi', icon: Volume2 },
        { id: 'silent', label: 'Sessiz', icon: Music }, // Using Music as generic sound icon or BellOff
    ];

    const handleSave = () => {
        // Save logic here
        router.back();
    };

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>

                {/* Header */}
                <View className="flex-row items-center justify-between px-4 py-3 border-b border-border dark:border-border-dark bg-background dark:bg-background-dark">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center -ml-2"
                    >
                        <ArrowLeft size={24} color={colors.accent} />
                    </TouchableOpacity>
                    <Text className="text-foreground dark:text-foreground-dark text-lg font-bold flex-1 text-center pr-8">{label} Ayarları</Text>
                </View>

                <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 100 }}>

                    {/* Time Offset Section */}
                    <View className="px-4 py-6">
                        <View className="flex-row items-center gap-2 mb-4">
                            <Clock size={20} color={colors.accent} />
                            <Text className="text-foreground dark:text-foreground-dark text-lg font-bold">Bildirim Zamanlaması</Text>
                        </View>

                        <View className="bg-card dark:bg-card-dark rounded-2xl border border-border dark:border-border-dark overflow-hidden">
                            {OFFSETS.map((item, index) => {
                                const isSelected = offset === item.id;
                                return (
                                    <TouchableOpacity
                                        key={item.id}
                                        onPress={() => setOffset(item.id)}
                                        className={`flex-row items-center justify-between p-4 active:bg-secondary/10 dark:active:bg-secondary-dark/10 ${index !== OFFSETS.length - 1 ? 'border-b border-border/50 dark:border-border-dark/50' : ''}`}
                                    >
                                        <Text className={`text-base font-medium ${isSelected ? 'text-accent dark:text-accent-dark' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>
                                            {item.label}
                                        </Text>
                                        {isSelected && <Check size={20} color={colors.accent} />}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    {/* Sound Section */}
                    <View className="px-4 pb-6">
                        <View className="flex-row items-center gap-2 mb-4">
                            <Volume2 size={20} color={colors.accent} />
                            <Text className="text-foreground dark:text-foreground-dark text-lg font-bold">Bildirim Sesi</Text>
                        </View>

                        <View className="bg-card dark:bg-card-dark rounded-2xl border border-border dark:border-border-dark overflow-hidden">
                            {SOUNDS.map((item, index) => {
                                const isSelected = sound === item.id;
                                const Icon = item.icon;
                                return (
                                    <TouchableOpacity
                                        key={item.id}
                                        onPress={() => setSound(item.id)}
                                        className={`flex-row items-center justify-between p-4 active:bg-secondary/10 dark:active:bg-secondary-dark/10 ${index !== SOUNDS.length - 1 ? 'border-b border-border/50 dark:border-border-dark/50' : ''}`}
                                    >
                                        <View className="flex-row items-center gap-3">
                                            <Icon size={20} color={isSelected ? colors.accent : colors.textMuted} />
                                            <Text className={`text-base font-medium ${isSelected ? 'text-accent dark:text-accent-dark' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>
                                                {item.label}
                                            </Text>
                                        </View>
                                        {isSelected && <Check size={20} color={colors.accent} />}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    {/* Vibration Section */}
                    <View className="px-4 pb-6">
                        <View className="bg-card dark:bg-card-dark rounded-2xl border border-border dark:border-border-dark p-4 flex-row items-center justify-between">
                            <View>
                                <Text className="text-foreground dark:text-foreground-dark text-base font-bold">Titreşim</Text>
                                <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs">Bildirimle birlikte titret</Text>
                            </View>
                            <Switch
                                value={vibration}
                                onValueChange={setVibration}
                                trackColor={{ false: colors.border, true: colors.accent }}
                                thumbColor={'#FFFFFF'}
                            />
                        </View>
                    </View>

                </ScrollView>

                {/* Footer Save Button */}
                <View className="absolute bottom-0 left-0 right-0 p-6 bg-background dark:bg-background-dark">
                    <TouchableOpacity
                        onPress={handleSave}
                        className="w-full bg-accent dark:bg-accent-dark py-4 rounded-xl shadow-lg flex-row items-center justify-center gap-2 active:opacity-90"
                    >
                        <Check size={20} color="white" />
                        <Text className="text-white font-bold text-base">Kaydet</Text>
                    </TouchableOpacity>
                </View>

            </SafeAreaView>
        </View>
    );
}
