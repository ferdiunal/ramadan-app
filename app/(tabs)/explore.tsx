
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useThemeColors } from '@/hooks/use-theme-color';

export default function ExploreScreen() {
  const colors = useThemeColors();

  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      <SafeAreaView className="flex-1" edges={['top']}>
        {/* Header Section */}
        <View className="px-6 pt-2 pb-4">
          <Text className="text-3xl font-bold text-foreground dark:text-foreground-dark mb-2">Keşfet</Text>
          <Text className="text-foreground-muted dark:text-foreground-muted-dark text-base">Ramazan ruhunu yansıtan içerikler</Text>
        </View>

        {/* Search Bar */}
        <View className="px-6 mb-6">
          <View className="flex-row items-center bg-card dark:bg-card-dark rounded-xl px-4 py-3 border border-border dark:border-border-dark">
            <MaterialIcons name="search" size={24} color={colors.textMuted} />
            <TextInput
              placeholder="İlahiler, dualar, menüler ara..."
              placeholderTextColor={colors.textMuted}
              className="flex-1 ml-3 text-foreground dark:text-foreground-dark text-base"
            />
          </View>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Featured Card */}
          <View className="px-6 mb-8">
            <View className="h-48 rounded-2xl overflow-hidden relative">
              <LinearGradient
                colors={[colors.accent, colors.accentMuted]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="absolute inset-0"
              />
              <View className="absolute inset-0 bg-black/20" />

              <View className="absolute bottom-0 left-0 right-0 p-5">
                <View className="bg-white/20 self-start px-3 py-1 rounded-full mb-2 backdrop-blur-sm border border-white/10">
                  <Text className="text-white text-xs font-bold uppercase tracking-wide">Günün Önerisi</Text>
                </View>
                <Text className="text-white text-2xl font-bold mb-1">Ramazan'ın Bereketi</Text>
                <Text className="text-white/90 text-sm">Manevi atmosferi evinizde hissedin.</Text>
              </View>
            </View>
          </View>

          {/* Categories Grid */}
          <View className="px-6 mb-8">
            <Text className="text-lg font-bold text-foreground dark:text-foreground-dark mb-4">Kategoriler</Text>
            <View className="flex-row flex-wrap justify-between gap-y-4">
              <CategoryCard icon="menu-book" title="Hadisler" color="bg-indigo-500/10" iconColor="#a5b4fc" />
              <CategoryCard icon="mosque" title="Camiler" color="bg-emerald-500/10" iconColor="#6ee7b7" />
              <CategoryCard icon="restaurant-menu" title="İftar Menüleri" color="bg-orange-500/10" iconColor="#fdba74" />
              <CategoryCard icon="queue-music" title="İlahiler" color="bg-rose-500/10" iconColor="#fda4af" />
            </View>
          </View>

          {/* Popular Content */}
          <View className="px-6">
            <Text className="text-lg font-bold text-foreground dark:text-foreground-dark mb-4">Popüler Paylaşımlar</Text>
            {[1, 2, 3].map((item) => (
              <PopularItem key={item} colors={colors} />
            ))}
          </View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const CategoryCard = ({ icon, title, color, iconColor }: { icon: any, title: string, color: string, iconColor: string }) => (
  <TouchableOpacity className="w-[48%] bg-card dark:bg-card-dark p-4 rounded-xl border border-border dark:border-border-dark active:opacity-80">
    <View className={`w-10 h-10 rounded-full items-center justify-center mb-3 ${color}`}>
      <MaterialIcons name={icon} size={20} color={iconColor} />
    </View>
    <Text className="text-foreground dark:text-foreground-dark font-bold">{title}</Text>
  </TouchableOpacity>
);

const PopularItem = ({ colors }: { colors: any }) => (
  <View className="flex-row items-center bg-card dark:bg-card-dark p-4 rounded-xl mb-3 border border-border dark:border-border-dark">
    <View className="w-12 h-12 rounded-lg bg-background dark:bg-background-dark items-center justify-center mr-4">
      <MaterialIcons name="bookmark" size={24} color={colors.accent} />
    </View>
    <View className="flex-1">
      <Text className="text-foreground dark:text-foreground-dark font-bold text-base mb-1">Kadir Gecesi Duası</Text>
      <Text className="text-foreground-muted dark:text-foreground-muted-dark text-xs">2.5k kişi görüntüledi</Text>
    </View>
    <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
  </View>
);
