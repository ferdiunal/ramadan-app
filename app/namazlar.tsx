import { PageHeader } from '@/components/PageHeader';
import { SharedHeader } from '@/components/shared-header';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { prayer } from '@/contents/prayer';
import { useThemeColors } from '@/hooks/use-theme-color';

export default function PrayerListScreen() {
    const router = useRouter();
    const colors = useThemeColors();
    const [activeTab, setActiveTab] = useState<'vakit' | 'diger'>('vakit');

    const filteredPrayers = useMemo(() => {
        return prayer.filter(item => {
            const id = (item.id as string);
            if (activeTab === 'vakit') {
                return id.startsWith('sabah') ||
                    id.startsWith('ogle') ||
                    id.startsWith('ikindi') ||
                    id.startsWith('aksam') ||
                    id.startsWith('yatsi') ||
                    id === 'vitir';
            } else {
                return id === 'cuma_namazi' ||
                    id === 'bayram_namazi' ||
                    id === 'cenaze_namazi' ||
                    id === 'teravih_blok';
            }
        });
    }, [activeTab]);

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Header */}
                <SharedHeader />
                <PageHeader
                    title="Namaz Rehberi"
                    subtitle="Adım adım namaz kılınışı"
                    className="border-b border-border dark:border-border-dark"
                />

                {/* Tabs */}
                <View className="flex-row px-4 py-4 space-x-2">
                    <TouchableOpacity
                        onPress={() => setActiveTab('vakit')}
                        className={`flex-1 items-center py-3 rounded-xl border ${activeTab === 'vakit' ? 'bg-primary border-primary' : 'bg-card border-border dark:border-border-dark'}`}
                    >
                        <Text className={`${activeTab === 'vakit' ? 'text-white' : 'text-foreground dark:text-foreground-dark'} font-bold text-lg`}>Vakit Namazları</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setActiveTab('diger')}
                        className={`flex-1 items-center py-3 rounded-xl border ${activeTab === 'diger' ? 'bg-primary border-primary' : 'bg-card border-border dark:border-border-dark'}`}
                    >
                        <Text className={`${activeTab === 'diger' ? 'text-white' : 'text-foreground dark:text-foreground-dark'} font-bold text-lg`}>Diğer Namazlar</Text>
                    </TouchableOpacity>
                </View>

                {/* List */}
                <ScrollView contentContainerStyle={{ padding: 16 }}>
                    {filteredPrayers.map((item) => (
                        <View key={item.id} className="bg-card dark:bg-card-dark rounded-xl p-5 mb-5 border border-border dark:border-border-dark">
                            <View className="flex-row justify-between items-start mb-3">
                                <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark flex-1 mr-2">{item.title}</Text>
                                <View className="bg-primary/10 px-3 py-1.5 rounded">
                                    <Text className="text-primary text-sm font-bold">{item.total_rekat} Rekat</Text>
                                </View>
                            </View>

                            {/* Warning/Note Text */}
                            {item.warning_text && (
                                <View className="mb-4 bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20">
                                    <Text className="text-yellow-600 dark:text-yellow-500 text-base italic leading-6">
                                        <Text className="font-bold">Not: </Text>{item.warning_text}
                                    </Text>
                                </View>
                            )}

                            {/* Steps List */}
                            {item.steps && (
                                <View className="mt-2 space-y-4">
                                    {item.steps.map((step, index) => (
                                        <View key={index} className="flex-col">
                                            {/* Step Header */}
                                            <View className="flex-row items-center mb-2">
                                                <View className="w-8 h-8 rounded-full bg-primary/20 items-center justify-center mr-3">
                                                    <Text className="text-primary font-bold">
                                                        {'rekat' in step ? step.rekat : step.step_no}
                                                    </Text>
                                                </View>
                                                <Text className="font-bold text-lg text-foreground dark:text-foreground-dark">
                                                    {'rekat' in step ? `${step.rekat}. Rekat` : `${step.step_no}. Adım`}
                                                </Text>
                                                {'is_farz_last_part' in step && step.is_farz_last_part && (
                                                    <View className="ml-2 bg-red-500/10 px-2 py-0.5 rounded">
                                                        <Text className="text-red-500 text-xs font-bold">Farz</Text>
                                                    </View>
                                                )}
                                            </View>

                                            {/* Step Content */}
                                            <View className="pl-11">
                                                <Text className="text-lg text-foreground dark:text-foreground-dark leading-7 mb-2">
                                                    {step.display_text}
                                                </Text>
                                                {/* Reading List Tags */}
                                                <View className="flex-row flex-wrap gap-2">
                                                    {step.reading_list.map((reading, rIdx) => (
                                                        <View key={rIdx} className="bg-background dark:bg-background-dark border border-border dark:border-border-dark px-2 py-1 rounded-md">
                                                            <Text className="text-xs text-foreground-muted dark:text-foreground-muted-dark">{reading}</Text>
                                                        </View>
                                                    ))}
                                                </View>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </View>
                    ))}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
