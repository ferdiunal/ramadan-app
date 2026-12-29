import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Linking, Modal, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SurahList } from '@/contents/SurahList';
import { useSurahTranslations } from '@/hooks/use-surah-translations';
import { useThemeColors } from '@/hooks/use-theme-color';
import { useFavorites } from '@/hooks/useFavorites';
import { getSurah, type Surah } from '@/services/quran';

export function generateStaticParams() {
    return SurahList.map(surah => ({ id: String(surah.id) }));
}

export default function SurahDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const surah = getSurah(id);

    if (!surah) {
        return (
            <View className="flex-1 bg-background dark:bg-background-dark items-center justify-center px-6">
                <Text className="text-lg font-bold text-foreground dark:text-foreground-dark">Sure bulunamadı.</Text>
                <TouchableOpacity onPress={() => router.replace('/dualar')} className="mt-6 bg-primary px-6 py-3 rounded-xl">
                    <Text className="text-white font-bold">Sure listesine dön</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return <SurahReader key={surah.id} surah={surah} />;
}

function SurahReader({ surah }: { surah: Surah }) {
    const router = useRouter();
    const colors = useThemeColors();
    const { isFavorite, toggleFavorite, loading } = useFavorites();
    const translations = useSurahTranslations(surah);
    const [selectedAuthorId, setSelectedAuthorId] = useState(14);
    const [isAuthorModalVisible, setAuthorModalVisible] = useState(false);
    const selected = translations.find(author => author.id === selectedAuthorId) ?? translations[0];

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Header */}
                <View className="flex-row justify-between items-center px-4 pt-4">
                    <View className="flex-row items-center flex-1 mr-2">
                        <TouchableOpacity
                            accessibilityLabel="Geri dön"
                            onPress={() => router.canGoBack() ? router.back() : router.replace('/dualar')}
                            className="w-10 h-10 items-center justify-center rounded-full bg-card dark:bg-card-dark mr-3 border border-border dark:border-border-dark"
                        >
                            <MaterialIcons name="arrow-back" size={24} color={colors.text} />
                        </TouchableOpacity>
                        <View className="flex-1">
                            <Text className="text-xl font-bold text-foreground dark:text-foreground-dark" numberOfLines={1}>
                                {surah.name}
                            </Text>
                            <View className="flex-row items-center">
                                <Text className="text-sm text-foreground-muted dark:text-foreground-muted-dark font-amiri mr-1" style={{ fontFamily: 'System' }}>
                                    {surah.name_original}
                                </Text>
                                <Text className="text-sm text-foreground-muted dark:text-foreground-muted-dark">
                                    • {surah.verse_count} Ayet
                                </Text>
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity
                        disabled={loading}
                        accessibilityLabel={isFavorite(surah.id) ? "Favorilerden çıkar" : "Favorilere ekle"}
                        onPress={() => toggleFavorite(surah.id)}
                        className="w-10 h-10 items-center justify-center rounded-full bg-card dark:bg-card-dark border border-border dark:border-border-dark"
                    >
                        <MaterialIcons
                            name={isFavorite(surah.id) ? "favorite" : "favorite-border"}
                            size={24}
                            color={isFavorite(surah.id) ? (colors.error || '#ef4444') : colors.text}
                        />
                    </TouchableOpacity>
                </View>
                <View className="flex-row items-center px-4 py-3 gap-3 border-b border-border dark:border-border-dark">
                    <Text
                        accessibilityRole="link"
                        onPress={() => Linking.openURL('https://tanzil.net/')}
                        className="flex-1 text-xs text-primary dark:text-primary-dark underline"
                    >
                        Tanzil Project
                    </Text>
                    <TouchableOpacity
                        accessibilityLabel="Meâl seç"
                        onPress={() => setAuthorModalVisible(true)}
                        className="flex-row items-center bg-card dark:bg-card-dark px-3 py-2 rounded-lg border border-border dark:border-border-dark h-10"
                    >
                        <MaterialIcons name="library-books" size={18} color={colors.text} className="mr-2" />
                        <Text className="text-xs font-medium text-foreground dark:text-foreground-dark ml-1 max-w-[150px]" numberOfLines={1}>
                            {selected.name}
                        </Text>
                        <MaterialIcons name="keyboard-arrow-down" size={18} color={colors.text} />
                    </TouchableOpacity>
                </View>

                {/* Ayah List */}
                <FlatList
                    data={surah.verses}
                    extraData={selectedAuthorId}
                    ListFooterComponent={
                        <Text className="text-center text-sm text-foreground-muted dark:text-foreground-muted-dark py-3">
                            Okunuş: Muhammet Abay
                        </Text>
                    }
                    keyExtractor={(item) => item.number.toString()}
                    contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        <View className="mb-8 border-b border-border/30 dark:border-border-dark/30 pb-6 last:border-0">
                            <View className="flex-row items-start gap-3 mb-3">
                                <Text
                                    accessibilityLabel={`${item.number}. ayet`}
                                    className="mt-2 min-w-8 px-1 py-1 rounded-full bg-primary/10 dark:bg-primary-dark/10 text-center text-primary dark:text-primary-dark font-semibold"
                                >
                                    {item.number}
                                </Text>
                                <Text
                                    className="flex-1 text-2xl text-right text-foreground dark:text-foreground-dark leading-[48px]"
                                    style={{ fontFamily: 'System', writingDirection: 'rtl' }}
                                >
                                    {item.text}
                                </Text>
                            </View>

                            {/* Turkish Text */}
                            <Text className="text-xl leading-7 text-foreground/90 dark:text-foreground-dark/90 font-normal font-serif text-justify">
                                {selected.texts[index]}
                            </Text>
                            <Text className="text-lg text-primary dark:text-primary-dark mt-2">
                                {item.transcription}
                            </Text>
                        </View>
                    )}
                />

                {/* Author Selection Modal */}
                <Modal
                    visible={isAuthorModalVisible}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setAuthorModalVisible(false)}
                >
                    <View className="flex-1 justify-end bg-black/50">
                        <View className="bg-background dark:bg-background-dark rounded-t-3xl h-[70%] border-t border-border dark:border-border-dark">
                            <View className="flex-row justify-between items-center p-4 border-b border-border dark:border-border-dark">
                                <Text className="text-lg font-bold text-foreground dark:text-foreground-dark">Meâl Yazarı Seç</Text>
                                <TouchableOpacity onPress={() => setAuthorModalVisible(false)} className="p-2">
                                    <MaterialIcons name="close" size={24} color={colors.text} />
                                </TouchableOpacity>
                            </View>

                            <FlatList
                                data={translations}
                                keyExtractor={(item) => item.id.toString()}
                                contentContainerStyle={{ padding: 16 }}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        onPress={() => {
                                            setSelectedAuthorId(item.id);
                                            setAuthorModalVisible(false);
                                        }}
                                        className={`p-4 mb-2 rounded-xl border ${selectedAuthorId === item.id ? 'bg-primary/10 border-primary dark:border-primary-dark' : 'bg-card dark:bg-card-dark border-border dark:border-border-dark'}`}
                                    >
                                        <Text className={`text-base font-bold ${selectedAuthorId === item.id ? 'text-primary dark:text-primary-dark' : 'text-foreground dark:text-foreground-dark'}`}>
                                            {item.name}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </Modal>
            </SafeAreaView>
        </View>
    );
}
