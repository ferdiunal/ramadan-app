
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SharedHeader } from '@/components/shared-header';
import { useThemeColors } from '@/hooks/use-theme-color';

export default function ExploreScreen() {
  const colors = useThemeColors();
  const router = useRouter();

  const handleCategoryPress = (category: string) => {
    if (category === 'Dualar') {
      router.push('/dualar');
    } else if (category === 'Namaz') {
      router.push('/namazlar');
    } else if (category === 'Camiler') {
      router.push('/nearby-mosques');
    } else if (category === 'OzelGunMesajlari') {
      router.push('/special-messages');
    }
  };

  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      <SafeAreaView className="flex-1" edges={['top']}>
        {/* Shared Header */}
        <SharedHeader />

        {/* Page Title */}
        <View className="px-6 pb-4">
          <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark mb-1">Keşfet</Text>
          <Text className="text-foreground-muted dark:text-foreground-muted-dark text-sm">Ramazan ruhunu yansıtan içerikler</Text>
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
          {/* Featured Card - Şimdilik devre dışı
          <View className="px-6 mb-8">
            <View
              className="rounded-3xl overflow-hidden shadow-sm bg-[#FFFBF0]"
              style={{
                shadowColor: "#B45309",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 5
              }}
            >
              <View className="m-1 rounded-[20px] border-2 border-[#D4AF37]/40 relative overflow-hidden">
                <LinearGradient
                  colors={['#FFF9E6', '#FFEDB5', '#FDE68A']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="absolute inset-0"
                />

                <View className="m-1 rounded-2xl border border-[#B45309]/10 p-4 relative">

                  <View className="flex-row justify-between items-start mb-2">
                    <View className="bg-[#B45309] px-4 py-1.5 rounded-full shadow-sm z-10 self-start">
                      <Text className="text-white text-[10px] font-bold uppercase tracking-widest">GÜNÜN ÖNERİSİ</Text>
                    </View>

                    <View className="absolute -right-16 -top-[3.3rem] w-44 h-44 opacity-100 z-0">
                      <Image
                        source={require('@/assets/images/ramadan-lantern.png')}
                        className="w-full h-full scale-[1.2]"
                        resizeMode="contain"
                      />
                    </View>
                  </View>

                  <View className="mt-4 pr-16 z-10">
                    <Text className="text-[#5D320C] text-2xl font-bold mb-2 tracking-tight">Ramazan'ın Bereketi</Text>
                    <Text className="text-[#78350F] text-xs leading-5 font-medium mb-5">
                      Manevi atmosferi evinizde hissedin. Bu özel günlerde dua, ibadet ve paylaşma ruhunu yaşamak için ipuçları ve öneriler.
                    </Text>
                  </View>

                  <TouchableOpacity className="bg-[#B45309] w-full py-3.5 rounded-xl items-center shadow-md active:opacity-90 border-b-4 border-[#92400E]">
                    <Text className="text-[#FFFBEB] font-bold text-sm tracking-wide shadow-sm">Daha Fazla Oku</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
          */}

          {/* Categories Grid */}
          <View className="px-6 mb-8">
            <Text className="text-lg font-bold text-foreground dark:text-foreground-dark mb-4">Kategoriler</Text>
            <View className="flex-row flex-wrap justify-between gap-y-4">
              <CategoryCard
                icon="menu-book"
                title="Kur’an-ı Kerim"
                color="bg-indigo-500/10"
                iconColor="#a5b4fc"
                onPress={() => handleCategoryPress('Dualar')}
              />
              <CategoryCard
                icon="mosque"
                title="Camiler"
                color="bg-emerald-500/10"
                iconColor="#6ee7b7"
                onPress={() => handleCategoryPress('Camiler')}
              />
              <CategoryCard
                icon="prayer"
                title="Namaz"
                color="bg-emerald-500/10"
                iconColor="#6ee7b7"
                onPress={() => handleCategoryPress('Namaz')}
              />
              <CategoryCard
                icon="card-giftcard"
                title="Özel Gün Mesajları"
                color="bg-amber-500/10"
                iconColor="#fbbf24"
                onPress={() => handleCategoryPress('OzelGunMesajlari')}
              />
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

const CategoryCard = ({ icon, title, color, iconColor, onPress }: { icon: any, title: string, color: string, iconColor: string, onPress?: () => void }) => (
  <TouchableOpacity
    className="w-[48%] bg-card dark:bg-card-dark p-4 rounded-xl border border-border dark:border-border-dark active:opacity-80"
    onPress={onPress}
  >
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
