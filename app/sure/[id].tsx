import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Authors } from '@/contents/Authors';
import { useThemeColors } from '@/hooks/use-theme-color';
import { useFavorites } from '@/hooks/useFavorites';

export interface SurahResponse {
    data: Data;
}

export interface Data {
    id: number;
    name: string;
    name_en: string;
    name_original: string;
    name_translation_tr: string;
    name_translation_en: string;
    slug: string;
    verse_count: number;
    page_number: number;
    audio: Audio;
    zero: null;
    verses: Verse[];
}

export interface Audio {
    mp3: string;
    duration: number;
    mp3_en: string;
    duration_en: number;
}

export interface Verse {
    id: number;
    surah_id: number;
    verse_number: number;
    verse: string;
    verse_simplified: string;
    page: number;
    juz_number: number;
    transcription: string;
    transcription_en: string;
    translation: Translation;
}

export interface Translation {
    id: number;
    text: string;
    author: Author;
    footnotes: null;
}

export interface Author {
    id: number;
    name: string;
    language: string;
    description: string;
}


export default function SurahDetailScreen() {
    const { id, name, arabic } = useLocalSearchParams();
    const router = useRouter();
    const colors = useThemeColors();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<SurahResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [selectedAuthorId, setSelectedAuthorId] = useState(14); // Default: Elmalılı Hamdi Yazır
    const [isAuthorModalVisible, setAuthorModalVisible] = useState(false);

    const surahId = typeof id === 'string' ? parseInt(id, 10) : 0;
    const { isFavorite, toggleFavorite } = useFavorites();

    useEffect(() => {
        let active = true;
        const fetchSurahDetails = async () => {
            const cacheKey = `@surah_${id}_author_${selectedAuthorId}`;
            let hasCache = false;
            try {
                const cached = await AsyncStorage.getItem(cacheKey);
                if (!active) return;
                setError(null);
                if (cached) {
                    setData(JSON.parse(cached));
                    hasCache = true;
                }
                setLoading(!hasCache);
                const response = await fetch(`https://api.acikkuran.com/surah/${id}?author=${selectedAuthorId}`);
                if (!response.ok) throw new Error(response.statusText);
                const result = await response.json();
                if (!active) return;
                if (!Array.isArray(result?.data?.verses)) throw new Error("Geçersiz sure");
                setData(result);
                await AsyncStorage.setItem(cacheKey, JSON.stringify(result)).catch(console.warn);
            } catch {
                if (active && !hasCache) {
                    setError('Bir hata oluştu. Lütfen internet bağlantınızı kontrol edin.');
                }
            } finally {
                if (active) setLoading(false);
            }
        };
        void fetchSurahDetails();
        return () => { active = false; };
    }, [id, selectedAuthorId]);

    const handleAuthorSelect = (authorId: number) => {
        setSelectedAuthorId(authorId);
        setAuthorModalVisible(false);
    };

    const getAuthorName = () => {
        const author = Authors.find(a => a.id === selectedAuthorId);
        return author ? author.name : 'Yazar Seç';
    };

    if (loading && !data) {
        return (
            <View className="flex-1 bg-background dark:bg-background-dark items-center justify-center">
                <ActivityIndicator size="large" color={colors.primary} />
                <Text className="mt-4 text-foreground-muted dark:text-foreground-muted-dark">Sure yükleniyor...</Text>
            </View>
        );
    }

    if (error && !data) {
        return (
            <View className="flex-1 bg-background dark:bg-background-dark items-center justify-center px-6">
                <MaterialIcons name="error-outline" size={48} color={colors.error || '#ef4444'} />
                <Text className="mt-4 text-center text-lg font-bold text-foreground dark:text-foreground-dark">{error || 'Veri bulunamadı'}</Text>
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="mt-6 bg-primary dark:bg-primary-dark px-6 py-3 rounded-xl"
                >
                    <Text className="text-white font-bold">Geri Dön</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Header */}
                <View className="flex-row justify-between items-end px-4 py-4 border-b border-border dark:border-border-dark bg-background dark:bg-background-dark z-10">
                    <View className="flex-row items-center flex-1 mr-2">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-10 h-10 items-center justify-center rounded-full bg-card dark:bg-card-dark mr-3 border border-border dark:border-border-dark"
                        >
                            <MaterialIcons name="arrow-back" size={24} color={colors.text} />
                        </TouchableOpacity>
                        <View className="flex-1">
                            <Text className="text-xl font-bold text-foreground dark:text-foreground-dark" numberOfLines={1}>
                                {name}
                            </Text>
                            <View className="flex-row items-center">
                                <Text className="text-sm text-foreground-muted dark:text-foreground-muted-dark font-amiri mr-1" style={{ fontFamily: 'System' }}>
                                    {arabic}
                                </Text>
                                <Text className="text-sm text-foreground-muted dark:text-foreground-muted-dark">
                                    • {data?.data.verse_count} Ayet
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View className="flex-row items-center gap-2">
                        <TouchableOpacity
                            accessibilityLabel={isFavorite(surahId) ? "Favorilerden çıkar" : "Favorilere ekle"}
                            onPress={() => toggleFavorite(surahId)}
                            className="w-10 h-10 items-center justify-center rounded-full bg-card dark:bg-card-dark border border-border dark:border-border-dark"
                        >
                            <MaterialIcons
                                name={isFavorite(surahId) ? "favorite" : "favorite-border"}
                                size={24}
                                color={isFavorite(surahId) ? (colors.error || '#ef4444') : colors.text}
                            />
                        </TouchableOpacity>

                        {/* Author Selection Button */}
                        <TouchableOpacity
                            accessibilityLabel="Meâl seç"
                            onPress={() => setAuthorModalVisible(true)}
                            className="flex-row items-center bg-card dark:bg-card-dark px-3 py-2 rounded-lg border border-border dark:border-border-dark h-10"
                        >
                            <MaterialIcons name="library-books" size={18} color={colors.text} className="mr-2" />
                            <Text className="text-xs font-medium text-foreground dark:text-foreground-dark ml-1 max-w-max" numberOfLines={1}>
                                {getAuthorName()}
                            </Text>
                            <MaterialIcons name="keyboard-arrow-down" size={18} color={colors.text} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Ayah List */}
                <FlatList
                    data={data?.data.verses}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => (
                        <View className="mb-8 border-b border-border/30 dark:border-border-dark/30 pb-6 last:border-0">
                            {/* Arabic Text */}
                            <Text
                                className="text-2xl text-right text-foreground dark:text-foreground-dark mb-4 leading-[48px]"
                                style={{ fontFamily: 'System', writingDirection: 'rtl' }}
                            >
                                {item.verse}
                                <Text className="text-xl text-primary dark:text-primary-dark"> ۝{item.verse_number}</Text>
                            </Text>

                            {/* Turkish Text */}
                            <Text className="text-xl leading-7 text-foreground/90 dark:text-foreground-dark/90 font-normal font-serif text-justify">
                                {item.translation.text}
                            </Text>
                            <Text className="text-lg text-primary dark:text-primary-dark mb-2">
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
                                data={Authors.filter(a => a.language === 'tr')}
                                keyExtractor={(item) => item.id.toString()}
                                contentContainerStyle={{ padding: 16 }}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        onPress={() => handleAuthorSelect(item.id)}
                                        className={`p-4 mb-2 rounded-xl border ${selectedAuthorId === item.id ? 'bg-primary/10 border-primary dark:border-primary-dark' : 'bg-card dark:bg-card-dark border-border dark:border-border-dark'}`}
                                    >
                                        <Text className={`text-base font-bold ${selectedAuthorId === item.id ? 'text-primary dark:text-primary-dark' : 'text-foreground dark:text-foreground-dark'}`}>
                                            {item.name}
                                        </Text>
                                        {item.description && (
                                            <Text className="text-sm text-foreground-muted dark:text-foreground-muted-dark mt-1">
                                                {item.description}
                                            </Text>
                                        )}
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
