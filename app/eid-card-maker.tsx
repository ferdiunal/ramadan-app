import { router } from "expo-router";
import { ArrowLeft, ChevronRight, Image as ImageIcon, Send, Sparkles, Wand2 } from "lucide-react-native";
import { useState } from "react";
import { ImageBackground, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Theme Options
const THEMES = [
    { id: 'classic', label: 'Klasik', icon: Sparkles, color: '#f2b90d' },
    { id: 'modern', label: 'Modern', icon: Wand2, color: '#e2e8f0' },
    { id: 'minimalist', label: 'Minimalist', icon: Sparkles, color: '#e2e8f0' },
    { id: 'kids', label: 'Çocuklar', icon: Sparkles, color: '#e2e8f0' },
];

// Color Options
const TEXT_COLORS = [
    '#ffffff',
    '#f2b90d',
    '#e63946',
    '#1d3557',
    '#06d6a0',
    '#ffc300',
    '#9c27b0',
];

export default function EidCardMakerScreen() {
    const [selectedTheme, setSelectedTheme] = useState('classic');
    const [message, setMessage] = useState('');
    const [textColor, setTextColor] = useState('#ffffff');

    return (
        <View className="flex-1 bg-[#121212]">
            <SafeAreaView className="flex-1" edges={['top']}>

                {/* Header */}
                <View className="px-4 py-2 flex-row items-center border-b border-white/5 pb-4">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center mr-2"
                    >
                        <ArrowLeft size={24} color="#f2b90d" />
                    </TouchableOpacity>
                    <Text className="text-white text-lg font-bold flex-1 text-center pr-12">Kart Oluşturucu</Text>
                </View>

                <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 150 }}>

                    {/* Live Preview Section */}
                    <View className="p-4">
                        <View className="w-full aspect-[4/5] rounded-xl overflow-hidden border-[4px] border-white/10 relative shadow-2xl bg-[#1a1a1a]">
                            <ImageBackground
                                source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuDmS8KhewK_Yu-Th3__XwofBZbhy6b7UctUJkKfxNDWoMz0ykYu4zIpSXsGTG1v9BA524hEpRWaE9ieT3hRzLMxwbQOzALpxwN47EL6FsW4fVq6cDB9oPCg5QkzgA8YZlx0jo-UY1bD4BNvEBOi5DM4XGI7glXzBJ5-uIY78nU2vqXaK0s6jHeajntANzfR6cI6VP3Dt_b3w8l5kI_eQyRx9djzWEe1JH0Joau4kgosUKVIuCf2FxC19q9-P2zm_Dym3MsLLr5HQaY" }}
                                className="flex-1 justify-center items-center p-8"
                                resizeMode="cover"
                            >
                                <View className="absolute inset-0 bg-black/40" />

                                <View className="z-10 items-center justify-center gap-6">
                                    <Sparkles size={64} color="#f2b90d" />
                                    <Text className="text-3xl font-bold text-center leading-tight shadow-md" style={{ color: '#ffffff' }}>
                                        Ramazan Bayramınız Mübarek Olsun
                                    </Text>
                                    <Text
                                        className="text-lg italic font-medium text-center"
                                        style={{ color: textColor }}
                                    >
                                        &quot;{message || 'Hayırlı Bayramlar dilerim...'}&quot;
                                    </Text>
                                </View>
                            </ImageBackground>
                        </View>
                    </View>

                    {/* Theme Selection */}
                    <View className="pt-4">
                        <Text className="text-white text-lg font-bold px-4 mb-3">Tema Seçimi</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
                            {THEMES.map((theme) => (
                                <TouchableOpacity
                                    key={theme.id}
                                    onPress={() => setSelectedTheme(theme.id)}
                                    className={`h-10 px-6 rounded-full flex-row items-center justify-center gap-2 border ${selectedTheme === theme.id
                                            ? 'bg-[#f2b90d] border-[#f2b90d]'
                                            : 'bg-zinc-800 border-zinc-700'
                                        }`}
                                >
                                    <theme.icon size={16} color={selectedTheme === theme.id ? '#121212' : 'white'} />
                                    <Text className={`text-sm font-bold ${selectedTheme === theme.id ? 'text-[#121212]' : 'text-white'}`}>
                                        {theme.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Message Input */}
                    <View className="px-4 py-6 gap-3">
                        <Text className="text-white text-base font-bold">Mesajınızı Yazın</Text>
                        <TextInput
                            value={message}
                            onChangeText={setMessage}
                            placeholder="Hayırlı Bayramlar dilerim..."
                            placeholderTextColor="#9ca3af"
                            multiline
                            className="w-full bg-[#1a1a1a] border border-zinc-700 rounded-xl p-4 text-white min-h-[120px] text-base"
                            textAlignVertical="top"
                        />
                    </View>

                    {/* Color Picker */}
                    <View className="px-4 pb-6">
                        <Text className="text-white text-base font-bold mb-3">Yazı Rengi</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16 }}>
                            {TEXT_COLORS.map((color) => (
                                <TouchableOpacity
                                    key={color}
                                    onPress={() => setTextColor(color)}
                                    className={`w-10 h-10 rounded-full shadow-sm ${textColor === color ? 'border-2 border-white' : ''}`}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </ScrollView>
                    </View>

                    {/* Background Selector */}
                    <View className="px-4 pb-6">
                        <TouchableOpacity className="w-full flex-row items-center justify-between bg-zinc-800/50 border border-zinc-700 rounded-xl px-5 py-4 active:bg-zinc-800">
                            <View className="flex-row items-center gap-3">
                                <ImageIcon size={20} color="#f2b90d" />
                                <Text className="text-white font-medium">Arka Plan Seç</Text>
                            </View>
                            <ChevronRight size={20} color="#9ca3af" />
                        </TouchableOpacity>
                    </View>

                </ScrollView>

                {/* Bottom Action */}
                <View className="absolute bottom-0 left-0 right-0 p-4 pt-8 bg-gradient-to-t from-[#121212] via-[#121212] to-transparent">
                    <TouchableOpacity className="w-full bg-[#f2b90d] py-4 rounded-xl shadow-lg flex-row items-center justify-center gap-3 active:scale-95">
                        <Send size={24} color="#121212" />
                        <Text className="text-[#121212] font-bold text-lg">Kartı Hazırla ve Paylaş</Text>
                    </TouchableOpacity>
                </View>

            </SafeAreaView>
        </View>
    );
}
