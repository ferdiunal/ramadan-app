import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHeader } from '@/components/PageHeader';
import { SharedHeader } from '@/components/shared-header';
import { useThemeColors } from '@/hooks/use-theme-color';
import { useFavorites } from '@/hooks/useFavorites';
import { SurahList } from '@/contents/SurahList';

function normalizeName(value: string) {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').replace(/ٱ/g, 'ا');
}

export default function DuaListScreen() {
    const router = useRouter();
    const colors = useThemeColors();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
    const { favorites, loading: favoritesLoading } = useFavorites();

    const filteredList = useMemo(() => {
        const query = normalizeName(searchQuery.trim());
        const list = activeTab === 'all' ? SurahList : favorites
            .map(id => SurahList.find(surah => surah.id === id))
            .filter(item => item !== undefined);
        return list.filter(item =>
            normalizeName(item.name).includes(query) || normalizeName(item.name_original).includes(query)
        );
    }, [searchQuery, activeTab, favorites]);

    const renderItem = ({ item }: { item: typeof SurahList[0] }) => (
        <TouchableOpacity
            className="flex-row items-center bg-card dark:bg-card-dark p-4 mb-3 rounded-xl border border-border dark:border-border-dark active:opacity-90"
            onPress={() => router.push({
                pathname: '/sure/[id]',
                params: { id: item.id }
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

    if (favoritesLoading && activeTab === 'favorites') {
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
                    title="Kur’an-ı Kerim"
                    subtitle={activeTab === 'all' ? 'Sure Listesi' : 'Favoriler'}
                    rightElement={
                        <TouchableOpacity onPress={() => router.push('/ai-guide')} className="py-3">
                            <Text className="font-semibold text-primary dark:text-primary-dark">Günün Ayeti</Text>
                        </TouchableOpacity>
                    }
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
                                {activeTab === 'favorites' && !favorites.length ? 'Henüz favori eklemediniz.' : 'Sonuç bulunamadı.'}
                            </Text>
                        </View>
                    )}
                />
            </SafeAreaView>
        </GestureHandlerRootView>
    );
}
