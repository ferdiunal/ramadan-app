/**
 * Mesaj Oluşturucu Ekranı
 * 
 * Seçilen özel gün için mesaj şablonu seçme, düzenleme ve paylaşma ekranı.
 */

import { MaterialIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, Linking, Modal, ScrollView, Share, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHeader } from '@/components/PageHeader';
import { SharedHeader } from '@/components/shared-header';
import { TEMPLATE_CATEGORIES } from '@/contents/special-day-templates';
import { useSpecialDays } from '@/hooks/use-special-days';
import { useThemeColors } from '@/hooks/use-theme-color';


export default function MessageCreatorScreen() {
    const { dayId } = useLocalSearchParams<{ dayId: string }>();
    const colors = useThemeColors();
    const { getDayById } = useSpecialDays();

    const day = getDayById(dayId || '');

    const [selectedTemplateIndex, setSelectedTemplateIndex] = useState(0);
    const [recipientName, setRecipientName] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [customText, setCustomText] = useState<string | null>(null);
    const [showShareSheet, setShowShareSheet] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    // Kategoriye göre filtrelenmiş şablonlar
    const filteredTemplates = useMemo(() => {
        if (!day) return [];
        if (!selectedCategory) return day.templates;
        return day.templates.filter(t => t.category === selectedCategory);
    }, [day, selectedCategory]);

    // Aktif şablon
    const activeTemplate = filteredTemplates[selectedTemplateIndex] || filteredTemplates[0];

    // Mesaj metni (isim değişkeni uygulanmış)
    const messageText = useMemo(() => {
        if (!activeTemplate) return '';
        const text = customText ?? activeTemplate.text;
        return text.replace(/\{isim\}/g, recipientName || 'Sevgili');
    }, [activeTemplate, recipientName, customText]);

    // Şablon değiştir
    const handleTemplateChange = (direction: 'prev' | 'next') => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (direction === 'prev') {
            setSelectedTemplateIndex(prev =>
                prev > 0 ? prev - 1 : filteredTemplates.length - 1
            );
        } else {
            setSelectedTemplateIndex(prev =>
                prev < filteredTemplates.length - 1 ? prev + 1 : 0
            );
        }
        setCustomText(null);
        setIsEditing(false);
    };

    // Düzenleme modunu aç
    const handleEdit = () => {
        setCustomText(messageText);
        setIsEditing(true);
    };

    // Paylaşım fonksiyonları
    const handleCopy = async () => {
        await Clipboard.setStringAsync(messageText);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Kopyalandı', 'Mesaj panoya kopyalandı.');
        setShowShareSheet(false);
    };

    const handleShare = async (platform?: 'whatsapp' | 'sms') => {
        try {
            if (platform === 'whatsapp') {
                // WhatsApp deep link
                const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(messageText)}`;
                await Linking.openURL(whatsappUrl);
            } else if (platform === 'sms') {
                // SMS deep link
                const smsUrl = `sms:?body=${encodeURIComponent(messageText)}`;
                await Linking.openURL(smsUrl);
            } else {
                await Share.share({
                    message: messageText,
                });
            }
            setShowShareSheet(false);
        } catch (error) {
            console.error('Share error:', error);
        }
    };

    if (!day) {
        return (
            <View className="flex-1 bg-background dark:bg-background-dark items-center justify-center">
                <Text className="text-foreground-muted">Özel gün bulunamadı</Text>
                <TouchableOpacity onPress={() => router.back()} className="mt-4">
                    <Text className="text-accent">Geri Dön</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Header */}
                <SharedHeader />
                <PageHeader
                    title={day.name}
                    subtitle="Mesaj Oluştur"
                    rightElement={
                        <TouchableOpacity
                            onPress={() => setShowShareSheet(true)}
                            className="w-10 h-10 items-center justify-center rounded-full bg-accent dark:bg-accent-dark"
                        >
                            <MaterialIcons name="share" size={20} color="white" />
                        </TouchableOpacity>
                    }
                />

                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{ paddingBottom: 100 }}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Kategori Filtreleri */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
                    >
                        <TouchableOpacity
                            onPress={() => {
                                setCustomText(null);
                                setIsEditing(false);
                                setSelectedCategory(null);
                                setSelectedTemplateIndex(0);
                            }}
                            className={`px-4 py-2 rounded-full mr-2 ${!selectedCategory
                                ? 'bg-accent dark:bg-accent-dark'
                                : 'bg-card dark:bg-card-dark border border-border dark:border-border-dark'
                                }`}
                        >
                            <Text className={`text-sm font-medium ${!selectedCategory ? 'text-white' : 'text-foreground dark:text-foreground-dark'
                                }`}>
                                Tümü
                            </Text>
                        </TouchableOpacity>

                        {TEMPLATE_CATEGORIES.map(cat => (
                            <TouchableOpacity
                                key={cat.id}
                                onPress={() => {
                                    setCustomText(null);
                                    setIsEditing(false);
                                    setSelectedCategory(cat.id);
                                    setSelectedTemplateIndex(0);
                                }}
                                className={`px-4 py-2 rounded-full mr-2 flex-row items-center gap-1 ${selectedCategory === cat.id
                                    ? 'bg-accent dark:bg-accent-dark'
                                    : 'bg-card dark:bg-card-dark border border-border dark:border-border-dark'
                                    }`}
                            >
                                <Text>{cat.emoji}</Text>
                                <Text className={`text-sm font-medium ${selectedCategory === cat.id ? 'text-white' : 'text-foreground dark:text-foreground-dark'
                                    }`}>
                                    {cat.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {/* Mesaj Kartı */}
                    <View className="px-6 py-4">
                        <LinearGradient
                            colors={day.backgrounds as [string, string, ...string[]]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            className="rounded-3xl p-6 min-h-[280px] relative overflow-hidden"
                        >
                            {/* Dekoratif elementler */}
                            <View className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10" />
                            <View className="absolute -left-8 -bottom-8 w-32 h-32 rounded-full bg-white/5" />

                            {/* Emoji */}
                            <Text className="text-5xl mb-4">{day.emoji}</Text>

                            {/* Mesaj Metni */}
                            {isEditing ? (
                                <TextInput
                                    accessibilityLabel="Mesaj metni"
                                    value={customText ?? ""}
                                    onChangeText={setCustomText}
                                    multiline
                                    className="text-white text-lg leading-relaxed flex-1"
                                    placeholderTextColor="rgba(255,255,255,0.5)"
                                    autoFocus
                                />
                            ) : (
                                <Text className="text-white text-lg leading-relaxed">
                                    {messageText}
                                </Text>
                            )}
                        </LinearGradient>

                        {/* Şablon Navigasyonu */}
                        <View className="flex-row items-center justify-center mt-4 gap-4">
                            <TouchableOpacity
                                onPress={() => handleTemplateChange('prev')}
                                className="w-10 h-10 rounded-full bg-card dark:bg-card-dark items-center justify-center border border-border dark:border-border-dark"
                            >
                                <MaterialIcons name="chevron-left" size={24} color={colors.textMuted} />
                            </TouchableOpacity>

                            <Text className="text-foreground-muted dark:text-foreground-muted-dark">
                                {selectedTemplateIndex + 1} / {filteredTemplates.length}
                            </Text>

                            <TouchableOpacity
                                onPress={() => handleTemplateChange('next')}
                                className="w-10 h-10 rounded-full bg-card dark:bg-card-dark items-center justify-center border border-border dark:border-border-dark"
                            >
                                <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Alıcı İsmi */}
                    <View className="px-6 mb-4">
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-sm font-medium mb-2">
                            Alıcı İsmi (opsiyonel)
                        </Text>
                        <TextInput
                            value={recipientName}
                            onChangeText={setRecipientName}
                            placeholder="Örn: Ahmet"
                            placeholderTextColor={colors.textMuted}
                            className="bg-card dark:bg-card-dark border border-border dark:border-border-dark rounded-xl px-4 py-3 text-foreground dark:text-foreground-dark"
                        />
                    </View>

                    {/* Düzenleme Butonu */}
                    <View className="px-6 mb-6">
                        <TouchableOpacity
                            onPress={isEditing ? () => setIsEditing(false) : handleEdit}
                            className="flex-row items-center justify-center gap-2 bg-card dark:bg-card-dark border border-border dark:border-border-dark rounded-xl py-3"
                        >
                            <MaterialIcons
                                name={isEditing ? "check" : "edit"}
                                size={20}
                                color={colors.accent}
                            />
                            <Text className="text-accent dark:text-accent-dark font-medium">
                                {isEditing ? "Düzenlemeyi Kaydet" : "Mesajı Düzenle"}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Paylaşım Butonları */}
                    <View className="px-6">
                        <Text className="text-foreground-muted dark:text-foreground-muted-dark text-sm font-medium mb-3">
                            Paylaş
                        </Text>
                        <View className="flex-row gap-3">
                            <TouchableOpacity
                                onPress={() => handleShare('whatsapp')}
                                className="flex-1 bg-[#25D366] rounded-xl py-4 flex-row items-center justify-center gap-2"
                            >
                                <MaterialIcons name="chat" size={20} color="white" />
                                <Text className="text-white font-bold">WhatsApp</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => handleShare('sms')}
                                className="flex-1 bg-blue-500 rounded-xl py-4 flex-row items-center justify-center gap-2"
                            >
                                <MaterialIcons name="sms" size={20} color="white" />
                                <Text className="text-white font-bold">SMS</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleCopy}
                                className="bg-card dark:bg-card-dark border border-border dark:border-border-dark rounded-xl py-4 px-4 items-center justify-center"
                            >
                                <MaterialIcons name="content-copy" size={20} color={colors.text} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>

                {/* Share Sheet Modal */}
                <Modal
                    visible={showShareSheet}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setShowShareSheet(false)}
                >
                    <TouchableOpacity
                        className="flex-1 bg-black/50"
                        onPress={() => setShowShareSheet(false)}
                        activeOpacity={1}
                    >
                        <View className="mt-auto bg-card dark:bg-card-dark rounded-t-3xl p-6">
                            <View className="w-10 h-1 bg-border dark:bg-border-dark rounded-full self-center mb-6" />

                            <Text className="text-foreground dark:text-foreground-dark font-bold text-lg mb-4">
                                Mesajı Paylaş
                            </Text>

                            <View className="flex-row gap-4 mb-6">
                                <TouchableOpacity
                                    onPress={() => handleShare('whatsapp')}
                                    className="flex-1 items-center py-4 bg-[#25D366] rounded-xl"
                                >
                                    <MaterialIcons name="chat" size={28} color="white" />
                                    <Text className="text-white font-medium mt-2">WhatsApp</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => handleShare('sms')}
                                    className="flex-1 items-center py-4 bg-blue-500 rounded-xl"
                                >
                                    <MaterialIcons name="sms" size={28} color="white" />
                                    <Text className="text-white font-medium mt-2">SMS</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handleCopy}
                                    className="flex-1 items-center py-4 bg-gray-500 rounded-xl"
                                >
                                    <MaterialIcons name="content-copy" size={28} color="white" />
                                    <Text className="text-white font-medium mt-2">Kopyala</Text>
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity
                                onPress={() => handleShare()}
                                className="w-full bg-accent dark:bg-accent-dark py-4 rounded-xl items-center"
                            >
                                <Text className="text-white font-bold">Diğer Uygulamalar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setShowShareSheet(false)}
                                className="mt-4 py-3"
                            >
                                <Text className="text-center text-foreground-muted dark:text-foreground-muted-dark font-medium">
                                    İptal
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </Modal>
            </SafeAreaView>
        </View>
    );
}
