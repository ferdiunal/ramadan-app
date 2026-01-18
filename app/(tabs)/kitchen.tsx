import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft, ArrowUp, Check, CheckCircle2, HeartPulse, Leaf, Minus, Plus, ShoppingCart, Sparkles, Timer, UserCircle, Utensils } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useThemeColors } from "@/hooks/use-theme-color";

// --- Mock Data ---

const PREFERENCES = [
    { id: 'healthy', label: 'Sağlıklı', icon: Leaf, active: true },
    { id: 'diabetes', label: 'Diyabet', icon: HeartPulse, active: false },
    { id: 'glutenfree', label: 'Glutensiz', icon: Utensils, active: false },
    { id: 'fast', label: 'Hızlı', icon: Timer, active: false },
];

const SHOPPING_CATEGORIES = [
    {
        id: 'manav',
        title: 'Manav',
        icon: Leaf,
        iconColor: '#4ade80',
        count: '5 Ürün',
        items: [
            { id: '1', name: 'Patlıcan', note: 'Közlemelik, Hünkar Beğendi için', amount: '1.5 kg', checked: false },
            { id: '2', name: 'Kuru Soğan', note: '', amount: '3 adet', checked: false },
            { id: '3', name: 'Patates', note: '', amount: '2 adet', checked: false },
            { id: '4', name: 'Havuç', note: '', amount: '2 adet', checked: false },
            { id: '5', name: 'Maydanoz', note: 'Süsleme için', amount: '1/2 demet', checked: true },
        ]
    },
    {
        id: 'kasap',
        title: 'Kasap',
        icon: Utensils,
        iconColor: '#f87171',
        count: '2 Ürün',
        items: [
            { id: '6', name: 'Dana Kuşbaşı', note: 'Az yağlı, yumuşak et', amount: '600 g', checked: false },
            { id: '7', name: 'Tereyağı', note: '', amount: '150 g', checked: false },
        ]
    },
    {
        id: 'market',
        title: 'Market & Bakliyat',
        icon: ShoppingCart,
        iconColor: '#60a5fa',
        count: '4 Ürün',
        items: [
            { id: '8', name: 'Kırmızı Mercimek', note: '', amount: '1.5 su b.', checked: false },
            { id: '9', name: 'Güllaç Yaprağı', note: '', amount: '1 paket', checked: false },
            { id: '10', name: 'Süt', note: '', amount: '2 lt', checked: false },
            { id: '11', name: 'Ceviz İçi', note: '', amount: '200 g', checked: false },
        ]
    }
];

export default function KitchenScreen() {
    const colors = useThemeColors();
    const [viewMode, setViewMode] = useState<'assistant' | 'shoppingList'>('assistant');
    const [portionCount, setPortionCount] = useState(5);
    const [shoppingList, setShoppingList] = useState(SHOPPING_CATEGORIES);

    const toggleItem = (catId: string, itemId: string) => {
        setShoppingList(prev => prev.map(cat => {
            if (cat.id !== catId) return cat;
            return {
                ...cat,
                items: cat.items.map(item =>
                    item.id === itemId ? { ...item, checked: !item.checked } : item
                )
            };
        }));
    };

    if (viewMode === 'shoppingList') {
        return (
            <View className="flex-1 bg-background dark:bg-background-dark">
                <SafeAreaView className="flex-1" edges={['top']}>
                    {/* Header */}
                    <View className="px-6 py-4 flex-row justify-between items-end border-b border-border dark:border-border-dark bg-background/95 dark:bg-background-dark/95 z-10">
                        <View>
                            <TouchableOpacity
                                onPress={() => setViewMode('assistant')}
                                className="flex-row items-center gap-2 mb-1"
                            >
                                <ArrowLeft size={16} color={colors.textMuted} />
                                <Text className="text-accent dark:text-accent-dark text-xs font-medium uppercase tracking-wider">Menü Detayları</Text>
                            </TouchableOpacity>
                            <Text className="text-2xl font-bold tracking-tight text-foreground dark:text-foreground-dark">Alışveriş Listesi</Text>
                        </View>
                        <View className="items-end">
                            <Text className="text-[10px] text-foreground-muted dark:text-foreground-muted-dark mb-1 uppercase tracking-wide">Porsiyon</Text>
                            <View className="flex-row items-center bg-card dark:bg-card-dark border border-border dark:border-border-dark rounded-lg px-2 py-1.5">
                                <TouchableOpacity onPress={() => setPortionCount(p => Math.max(1, p - 1))}>
                                    <Minus size={14} color={colors.textMuted} />
                                </TouchableOpacity>
                                <Text className="mx-3 text-sm font-bold text-accent dark:text-accent-dark tabular-nums">{portionCount} Kişi</Text>
                                <TouchableOpacity onPress={() => setPortionCount(p => p + 1)}>
                                    <Plus size={14} color={colors.textMuted} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    <ScrollView contentContainerStyle={{ paddingBottom: 120 }} className="px-5 pt-6" showsVerticalScrollIndicator={false}>
                        {/* Selected Menu Summary */}
                        <View className="mb-6 bg-surface dark:bg-surface-dark rounded-2xl p-4 border border-border dark:border-border-dark relative overflow-hidden">
                            <LinearGradient
                                colors={[colors.card, colors.surface]}
                                className="absolute inset-0 rounded-2xl"
                            />
                            <View className="absolute right-0 top-0 w-32 h-32 bg-accent/5 dark:bg-accent-dark/5 rounded-full -mr-10 -mt-10" />

                            <View className="flex-row justify-between items-start relative z-10">
                                <View>
                                    <Text className="text-sm font-semibold text-foreground-muted dark:text-foreground-muted-dark uppercase mb-2">Seçilen İftar Menüsü</Text>
                                    <View className="gap-1">
                                        {['Mercimek Çorbası', 'Hünkar Beğendi', 'Güllaç'].map((item, i) => (
                                            <View key={i} className="flex-row items-center gap-2">
                                                <View className="w-1.5 h-1.5 rounded-full bg-accent dark:bg-accent-dark" />
                                                <Text className="text-sm font-medium text-foreground dark:text-foreground-dark">{item}</Text>
                                            </View>
                                        ))}
                                    </View>
                                </View>
                                <View className="w-12 h-12 rounded-full bg-accent/10 dark:bg-accent-dark/10 items-center justify-center border border-accent/20 dark:border-accent-dark/20">
                                    <Utensils size={24} color={colors.accent} />
                                </View>
                            </View>
                        </View>

                        {/* Categories */}
                        {shoppingList.map((category) => (
                            <View key={category.id} className="mb-6">
                                <View className="flex-row items-center justify-between mb-3 px-1">
                                    <View className="flex-row items-center gap-2">
                                        <category.icon size={18} color={category.iconColor} />
                                        <Text className="text-sm font-bold text-accent dark:text-accent-dark uppercase tracking-wider">{category.title}</Text>
                                    </View>
                                    <View className="bg-card dark:bg-card-dark px-2 py-0.5 rounded border border-border dark:border-border-dark">
                                        <Text className="text-xs text-foreground-muted dark:text-foreground-muted-dark">{category.count}</Text>
                                    </View>
                                </View>

                                <View className="bg-card dark:bg-card-dark rounded-2xl border border-border dark:border-border-dark overflow-hidden">
                                    {category.items.map((item, index) => (
                                        <TouchableOpacity
                                            key={item.id}
                                            onPress={() => toggleItem(category.id, item.id)}
                                            activeOpacity={0.7}
                                            className={`flex-row items-center p-4 ${index !== category.items.length - 1 ? 'border-b border-border/40 dark:border-border-dark/40' : ''}`}
                                        >
                                            <View className={`w-5 h-5 rounded border items-center justify-center mr-3 ${item.checked ? 'bg-accent dark:bg-accent-dark border-accent dark:border-accent-dark' : 'bg-background dark:bg-background-dark border-border dark:border-border-dark'}`}>
                                                {item.checked && <Check size={14} color={colors.background} strokeWidth={3} />}
                                            </View>

                                            <View className={`flex-1 ${item.checked ? 'opacity-50' : ''}`}>
                                                <Text className={`text-sm font-medium ${item.checked ? 'text-foreground dark:text-foreground-dark line-through' : 'text-foreground dark:text-foreground-dark'}`}>
                                                    {item.name}
                                                </Text>
                                                {item.note && <Text className="text-xs text-foreground-muted dark:text-foreground-muted-dark">{item.note}</Text>}
                                            </View>

                                            <Text className={`text-sm font-bold tabular-nums ${item.checked ? 'text-foreground-muted dark:text-foreground-muted-dark' : 'text-accent dark:text-accent-dark'}`}>
                                                {item.amount}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        ))}

                        {/* Bottom Action Buttons */}
                        <View>
                            <View className="flex-col gap-3">
                                <TouchableOpacity className="w-full bg-success dark:bg-success-dark py-3.5 px-4 rounded-xl flex-row items-center justify-center gap-2 shadow-lg">
                                    <Text className="text-white font-bold">WhatsApp</Text>
                                    <Text className="text-white font-semibold">ile Paylaş</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </ScrollView>
                </SafeAreaView>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Header */}
                <View className="px-6 pt-2 pb-6 flex-row justify-between items-center bg-background dark:bg-background-dark z-10 sticky">
                    <View>
                        <Text className="text-2xl font-bold tracking-tight text-foreground dark:text-foreground-dark">Mutfak & AI</Text>
                        <Text className="text-xs text-foreground-muted dark:text-foreground-muted-dark mt-1">Ramazan Asistanınız</Text>
                    </View>
                    <TouchableOpacity className="p-2 rounded-full bg-card dark:bg-card-dark border border-border dark:border-border-dark">
                        <UserCircle size={24} color={colors.accent} />
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={{ paddingBottom: 100 }} className="px-5" showsVerticalScrollIndicator={false}>
                    {/* Menu Generator Section */}
                    <View className="relative mb-6">
                        {/* Gradient Border/Glow Effect */}
                        <View className="absolute -inset-0.5 bg-success/20 dark:bg-success-dark/20 rounded-2xl blur-sm opacity-50" />

                        <View className="relative bg-card dark:bg-card-dark rounded-2xl p-4 border border-border dark:border-border-dark">
                            <View className="flex-row items-start gap-3 mb-3">
                                <Sparkles size={20} color={colors.accent} className="mt-1" />
                                <View className="flex-1">
                                    <Text className="text-sm font-semibold mb-1 text-foreground dark:text-foreground-dark">Menü Oluşturucu</Text>
                                    <Text className="text-xs text-foreground-muted dark:text-foreground-muted-dark mb-3">İhtiyacını yaz, sana özel menüyü hazırlayalım.</Text>
                                </View>
                            </View>

                            <View className="relative mb-3">
                                <TextInput
                                    className="w-full bg-background dark:bg-background-dark border border-border dark:border-border-dark rounded-xl px-4 py-3 text-sm text-foreground dark:text-foreground-dark"
                                    placeholder="Örn: Bugün 5 kişilik misafirim var, tavuklu bir menü olsun..."
                                    placeholderTextColor={colors.textMuted}
                                    multiline
                                    numberOfLines={2}
                                    style={{ textAlignVertical: 'top' }}
                                />
                                <TouchableOpacity className="absolute bottom-2 right-2 bg-accent dark:bg-accent-dark p-1.5 rounded-lg">
                                    <ArrowUp size={16} color={colors.background} />
                                </TouchableOpacity>
                            </View>

                            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2 pb-1">
                                {['🍬 Şeker Hastası', '🥬 Vegan', '📦 Eldeki Malzemeler'].map((tag, i) => (
                                    <TouchableOpacity
                                        key={i}
                                        className="px-3 py-1.5 rounded-full bg-background dark:bg-background-dark border border-border dark:border-border-dark mr-2"
                                    >
                                        <Text className="text-xs font-medium text-foreground-muted dark:text-foreground-muted-dark">{tag}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </View>

                    {/* Preferences */}
                    <View className="mb-6">
                        <View className="flex-row justify-between items-center mb-2">
                            <Text className="text-sm font-semibold text-foreground-muted dark:text-foreground-muted-dark uppercase tracking-wider">Tercihler</Text>
                        </View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16 }} className="py-2">
                            {PREFERENCES.map((pref) => (
                                <View key={pref.id} className="items-center gap-1 min-w-[70px]">
                                    <TouchableOpacity className={`w-14 h-14 rounded-full flex items-center justify-center border ${pref.active ? 'bg-accent/20 dark:bg-accent-dark/20 border-accent dark:border-accent-dark' : 'bg-card dark:bg-card-dark border-border dark:border-border-dark'}`}>
                                        <pref.icon size={24} color={pref.active ? colors.accent : colors.textMuted} />
                                    </TouchableOpacity>
                                    <Text className={`text-xs font-medium ${pref.active ? 'text-accent dark:text-accent-dark' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>{pref.label}</Text>
                                </View>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Recommended Menu */}
                    <View className="mb-24">
                        <View className="flex-row items-center gap-2 mb-3">
                            <Utensils size={20} color={colors.accent} />
                            <Text className="text-lg font-bold font-serif text-foreground dark:text-foreground-dark">Önerilen İftar Menüsü</Text>
                        </View>

                        <View className="bg-card dark:bg-card-dark rounded-2xl border border-border dark:border-border-dark overflow-hidden">
                            {/* Soup */}
                            <View className="p-5 border-b border-border/50 dark:border-border-dark/50">
                                <Text className="text-[10px] font-bold tracking-widest text-foreground-muted dark:text-foreground-muted-dark uppercase mb-1">Çorba</Text>
                                <Text className="text-lg font-semibold text-accent dark:text-accent-dark mb-1">Mercimek Çorbası</Text>
                                <View className="flex-row items-start gap-2 mt-2">
                                    <CheckCircle2 size={14} color={colors.success} className="mt-0.5" />
                                    <Text className="text-xs text-foreground-muted dark:text-foreground-muted-dark italic leading-relaxed flex-1">"Mideyi yormayan ve uzun süreli tokluk sağlayan lif kaynağı olduğu için seçildi."</Text>
                                </View>
                            </View>

                            {/* Main Course */}
                            <View className="p-5 border-b border-border/50 dark:border-border-dark/50 bg-accent/5 dark:bg-accent-dark/5 relative">
                                <View className="absolute left-0 top-0 bottom-0 w-1 bg-accent dark:bg-accent-dark" />
                                <Text className="text-[10px] font-bold tracking-widest text-foreground-muted dark:text-foreground-muted-dark uppercase mb-1">Ana Yemek</Text>
                                <Text className="text-lg font-semibold text-foreground dark:text-foreground-dark mb-1">Hünkar Beğendi</Text>
                                <View className="flex-row items-start gap-2 mt-2">
                                    <Sparkles size={14} color={colors.accent} className="mt-0.5" />
                                    <Text className="text-xs text-foreground-muted dark:text-foreground-muted-dark italic leading-relaxed flex-1">"Misafirleriniz için klasik ve sunumu şık bir lezzet. Protein dengesi ideal."</Text>
                                </View>
                            </View>

                            {/* Dessert */}
                            <View className="p-5">
                                <Text className="text-[10px] font-bold tracking-widest text-foreground-muted dark:text-foreground-muted-dark uppercase mb-1">Tatlı</Text>
                                <Text className="text-lg font-semibold text-foreground dark:text-foreground-dark mb-1">Güllaç</Text>
                                <View className="flex-row items-start gap-2 mt-2">
                                    <CheckCircle2 size={14} color={colors.success} className="mt-0.5" />
                                    <Text className="text-xs text-foreground-muted dark:text-foreground-muted-dark italic leading-relaxed flex-1">"Hafif sütlü tatlı, ağır yemek sonrası kan şekerini dengeli yükseltir."</Text>
                                </View>
                            </View>

                            {/* Action Button */}
                            <View className="p-4 bg-background/50 dark:bg-background-dark/50">
                                <TouchableOpacity
                                    onPress={() => setViewMode('shoppingList')}
                                    className="w-full bg-accent dark:bg-accent-dark py-3.5 px-4 rounded-xl flex-row items-center justify-center gap-2 shadow-lg"
                                >
                                    <ShoppingCart size={20} color={colors.background} />
                                    <Text className="text-background dark:text-background-dark font-semibold">Malzemeleri Gör & Listeye Ekle</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
