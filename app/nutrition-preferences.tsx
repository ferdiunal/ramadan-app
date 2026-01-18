import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebaseConfig";
import { useNutritionConfig } from "@/hooks/use-nutrition-config";
import { useThemeColors } from "@/hooks/use-theme-color";
import { router } from "expo-router";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ArrowLeft, Check, CheckCircle2, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NutritionPreferencesScreen() {
    const colors = useThemeColors();
    const { user } = useAuth();
    const { dietStyles: DIET_STYLES, allergies: ALLERGIES, loading: configLoading } = useNutritionConfig();
    const [selectedDiet, setSelectedDiet] = useState<string>('all');
    const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]); // Default empty until loaded
    const [userLoading, setUserLoading] = useState(true);

    useEffect(() => {
        if (user) {
            const loadPreferences = async () => {
                try {
                    const docRef = doc(db, "users", user.uid, "preferences", "dietary");
                    const docSnap = await getDoc(docRef);

                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        if (data.diet) setSelectedDiet(data.diet);
                        if (data.allergies) setSelectedAllergies(data.allergies);
                    }
                } catch (error) {
                    console.error("Error loading preferences:", error);
                } finally {
                    setUserLoading(false);
                }
            };
            loadPreferences();
        }
    }, [user]);

    const toggleAllergy = (id: string) => {
        setSelectedAllergies(prev =>
            prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
        );
    };

    const handleSave = async () => {
        if (user) {
            try {
                await setDoc(doc(db, "users", user.uid, "preferences", "dietary"), {
                    diet: selectedDiet,
                    allergies: selectedAllergies,
                    updatedAt: new Date()
                }, { merge: true });
            } catch (error) {
                console.error("Error saving preferences:", error);
            }
        }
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
                    <Text className="text-foreground dark:text-foreground-dark text-lg font-bold flex-1 text-center pr-8">Beslenme Tercihleri</Text>
                </View>

                <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 120 }}>

                    {/* Hero Section */}
                    <View className="px-4 pt-6 pb-2">
                        <Text className="text-foreground dark:text-foreground-dark text-[28px] font-bold leading-tight">
                            Kişiselleştirilmiş Menü Deneyimi
                        </Text>
                    </View>

                    <View className="px-4 pb-4">
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-base leading-relaxed">
                            Beslenme tercihlerinizi belirleyerek AI asistanınızın size en uygun Ramazan menüsünü oluşturmasına yardımcı olun.
                        </Text>
                    </View>

                    {/* Diet Style Section */}
                    <View className="px-4 pt-4 pb-2">
                        <Text className="text-foreground dark:text-foreground-dark text-lg font-bold">Beslenme Tarzı</Text>
                    </View>

                    <View className="flex-row flex-wrap px-2">
                        {DIET_STYLES.map((diet) => {
                            const isSelected = selectedDiet === diet.id;
                            const Icon = diet.icon;

                            return (
                                <View key={diet.id} className="w-1/2 p-2">
                                    <TouchableOpacity
                                        onPress={() => setSelectedDiet(diet.id)}
                                        className={`
                                            relative h-32 p-4 rounded-xl flex-col justify-end gap-3
                                            border transition-all
                                            ${isSelected
                                                ? 'bg-accent/10 dark:bg-accent-dark/10 border-accent dark:border-accent-dark'
                                                : 'bg-card dark:bg-card-dark border-border dark:border-border-dark'
                                            }
                                        `}
                                    >
                                        {isSelected && (
                                            <View className="absolute top-3 right-3">
                                                <CheckCircle2 size={24} color={colors.accent} />
                                            </View>
                                        )}

                                        <View className="mb-auto">
                                            <Icon
                                                size={32}
                                                color={isSelected ? colors.accent : colors.textMuted}
                                                strokeWidth={1.5}
                                            />
                                        </View>

                                        <Text className={`text-base font-bold ${isSelected ? 'text-accent dark:text-accent-dark' : 'text-foreground dark:text-foreground-dark'}`}>
                                            {diet.label}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            );
                        })}
                    </View>

                    {/* Allergies Section */}
                    <View className="px-4 pt-6 pb-2">
                        <Text className="text-foreground dark:text-foreground-dark text-lg font-bold">Alerjileriniz</Text>
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-sm mt-1">Lütfen varsa alerjiniz olan gıdaları seçin.</Text>
                    </View>

                    <View className="flex-row flex-wrap gap-2 px-4 py-2">
                        {ALLERGIES.map((allergy) => {
                            const isSelected = selectedAllergies.includes(allergy.id);

                            return (
                                <TouchableOpacity
                                    key={allergy.id}
                                    onPress={() => toggleAllergy(allergy.id)}
                                    className={`
                                        px-4 py-2 rounded-full border flex-row items-center gap-2
                                        ${isSelected
                                            ? 'bg-accent/20 dark:bg-accent-dark/20 border-accent dark:border-accent-dark'
                                            : 'bg-card dark:bg-card-dark border-border dark:border-border-dark'
                                        }
                                    `}
                                >
                                    <Text className={`text-sm font-medium ${isSelected ? 'text-accent dark:text-accent-dark' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>
                                        {allergy.label}
                                    </Text>
                                    {isSelected && (
                                        <X size={14} color={colors.accent} />
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                </ScrollView>

                {/* Footer Button */}
                <View className="absolute bottom-0 left-0 right-0 p-6 bg-background dark:bg-background-dark">
                    <TouchableOpacity
                        className="w-full bg-accent dark:bg-accent-dark py-4 rounded-xl shadow-lg flex-row items-center justify-center gap-2"
                        onPress={() => router.back()}
                    >
                        <Check size={20} color="white" />
                        <Text className="text-white font-bold text-base">Tercihleri Kaydet</Text>
                    </TouchableOpacity>
                </View>

            </SafeAreaView>
        </View>
    );
}
