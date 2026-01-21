import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHeader } from '@/components/PageHeader';
import { SharedHeader } from '@/components/shared-header';
import { useThemeColors } from '@/hooks/use-theme-color';
import { useFavorites } from '@/hooks/useFavorites';
import { SurahList as StaticSurahList } from '../contents/SurahList';

const SURAH_CACHE_KEY = '@surah_list_cache_v1';

export default function DuaListScreen() {
    const router = useRouter();
    const colors = useThemeColors();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
    const [surahList, setSurahList] = useState<typeof StaticSurahList>([]);
    const [isFetching, setIsFetching] = useState(true);

    const { favorites, loading: favoritesLoading, loadFavorites } = useFavorites();

    const fetchSurahs = useCallback(async () => {
        setIsFetching(true);
        try {
            // Check cache first
            const cached = await AsyncStorage.getItem(SURAH_CACHE_KEY);
            if (cached) {
                setSurahList(JSON.parse(cached));
                setIsFetching(false);
            }

            // Fetch from API (silently update if cache exists, or loading if not)
            const response = await fetch('https://api.acikkuran.com/surahs');
            const data = await response.json();

            // The API structure might be different, let's assume it returns data similar to what we need
            // If the API structure is slightly different, we map it to match our StaticSurahList structure
            const formattedData = data.data.map((item: any) => ({
                id: item.id,
                name: item.name,
                name_en: item.name_en,
                slug: item.slug,
                verse_count: item.verse_count,
                page_number: item.page_number,
                name_original: item.name_original,
                audio: item.audio
            }));

            setSurahList(formattedData);
            await AsyncStorage.setItem(SURAH_CACHE_KEY, JSON.stringify(formattedData));
        } catch (error) {
            console.error('Failed to fetch surahs:', error);
            // Fallback to static list if both cache and API fail
            if (surahList.length === 0) {
                setSurahList(StaticSurahList);
            }
        } finally {
            setIsFetching(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadFavorites();
            fetchSurahs();
        }, [loadFavorites, fetchSurahs])
    );

    const filteredList = useMemo(() => {
        const listToFilter = surahList.length > 0 ? surahList : StaticSurahList;

        if (activeTab === 'all') {
            return listToFilter.filter(item =>
                item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.name_original.toLowerCase().includes(searchQuery.toLowerCase())
            );
        } else {
            // Favorileri getir
            return favorites
                .map(favId => listToFilter.find(s => s.id === favId))
                .filter(item => item !== undefined) as typeof StaticSurahList;
        }
    }, [searchQuery, activeTab, favorites, surahList]);

    const renderItem = ({ item }: { item: typeof StaticSurahList[0] }) => (
        <TouchableOpacity
            className="flex-row items-center bg-card dark:bg-card-dark p-4 mb-3 rounded-xl border border-border dark:border-border-dark active:opacity-90"
            onPress={() => router.push({
                pathname: '/sure/[id]',
                params: { id: item.id, name: item.name, arabic: item.name_original }
            })}
        >
            <View className="flex-1">
                <Text className="text-base font-bold text-foreground dark:text-foreground-dark mb-1">
                    {item.name}
                </Text>
            </View>

            <Text className="text-xl text-primary font-amiri" style={{ fontFamily: 'System' }}>
                {item.name_original}
            </Text>
        </TouchableOpacity>
    );

    if (favoritesLoading || (isFetching && surahList.length === 0)) {
        return (
            <View className="flex-1 bg-background dark:bg-background-dark items-center justify-center">
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <GestureHandlerRootView className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Header */}
                <SharedHeader />
                <PageHeader
                    title="Dualar"
                    subtitle={activeTab === 'all' ? 'Sure Listesi' : 'Favoriler'}
                    className="border-b border-border dark:border-border-dark"
                />

                {/* Tabs */}
                <View className="flex-row px-4 py-2 mt-2">
                    <TouchableOpacity
                        onPress={() => setActiveTab('all')}
                        className={`flex-1 items-center py-2 border-b-2 ${activeTab === 'all' ? 'border-primary dark:border-primary-dark' : 'border-transparent'}`}
                    >
                        <Text className={`font-bold ${activeTab === 'all' ? 'text-primary dark:text-primary-dark' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>
                            Tümü
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setActiveTab('favorites')}
                        className={`flex-1 items-center py-2 border-b-2 ${activeTab === 'favorites' ? 'border-primary dark:border-primary-dark' : 'border-transparent'}`}
                    >
                        <Text className={`font-bold ${activeTab === 'favorites' ? 'text-primary dark:text-primary-dark' : 'text-foreground-muted dark:text-foreground-muted-dark'}`}>
                            Favoriler
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Search Bar */}
                <View className="px-4 py-3">
                    <View className="flex-row items-center bg-card dark:bg-card-dark rounded-xl px-4 py-3 border border-border dark:border-border-dark">
                        <MaterialIcons name="search" size={24} color={colors.text} className="mr-3" />
                        <TextInput
                            placeholder="Sure ara..."
                            placeholderTextColor={colors.icon}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            className="flex-1 text-foreground dark:text-foreground-dark text-base"
                            style={{ padding: 0 }}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <MaterialIcons name="close" size={20} color={colors.text} />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* List */}
                <FlatList
                    data={filteredList}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
                    showsVerticalScrollIndicator={false}
                    renderItem={renderItem}
                    ListEmptyComponent={() => (
                        <View className="items-center justify-center py-10">
                            <Text className="text-foreground-muted dark:text-foreground-muted-dark text-base">
                                {activeTab === 'favorites' ? 'Henüz favori eklemediniz.' : 'Sonuç bulunamadı.'}
                            </Text>
                        </View>
                    )}
                />
            </SafeAreaView>
        </GestureHandlerRootView>
    );
}
