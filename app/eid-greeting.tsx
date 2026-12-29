import { getHijriDate, getRamadanRange } from "@/services/hijri-service";
import { useProfile } from "@/context/ProfileContext";
import { useToday } from "@/hooks/use-clock";
import { LinearGradient } from "expo-linear-gradient";
import { Link, router } from "expo-router";
import { ArrowLeft, BookOpen, Gift, MapPin } from "lucide-react-native";
import { ImageBackground, Linking, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EidGreetingScreen() {
    const { profile } = useProfile();
    const date = new Date(useToday());
    const hijri = getHijriDate(date);
    const eidYear = hijri.month === 10 && hijri.day <= 3
        ? hijri.year : getHijriDate(getRamadanRange(date).start).year;
    return (
        <View className="flex-1 bg-[#181611]">
            <SafeAreaView className="flex-1" edges={['top']}>
                <ScrollView contentContainerStyle={{ paddingBottom: 40 }} className="flex-1">

                    {/* Top Bar */}
                    <View className="flex-row items-center justify-between px-4 py-2">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-12 h-12 items-center justify-center"
                        >
                            <ArrowLeft size={24} color="white" />
                        </TouchableOpacity>
                        <Text className="text-white text-lg font-bold flex-1 text-center">Bayram Özel</Text>
                        <View className="w-12 items-center justify-center">
                            {/* Placeholder for symmetry or settings if needed */}
                        </View>
                    </View>

                    {/* Hero Section */}
                    <View className="px-4 py-3">
                        <View className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#f2b90d]/10 relative shadow-2xl">
                            <ImageBackground
                                source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuAhckWUha9sDkLESHMagm7f_sSZTRiR6yZdYeIxgLgArAs4Nv4cjwvED7bogTOQgOZTx88st2VRzv-prBl68ylUZynU46zH0CNHO9ccU7yCGATASXPnxqcNfwR3E8BrHO6uJg3eG3w7JNHUz99z0wGfKPiaZWxsqRf0_T1Ik5t6ybUkC7sFglfri80Jpz_QpgnW5sc6tzvKg1SdikVNaXlJz4luuQQ5zcHjxZLHCciwRDOMTCDVy-6ILsZ7EfaSrkcvKxUw-S3HGN8" }}
                                className="flex-1 justify-end"
                                resizeMode="cover"
                            >
                                <LinearGradient
                                    colors={['rgba(24,22,17,0)', 'rgba(24,22,17,1)']}
                                    locations={[0.6, 1.0]}
                                    className="absolute inset-0"
                                />

                                {/* Date Badge */}
                                <View className="absolute top-4 right-4 bg-[#f2b90d]/20 px-3 py-1 rounded-full border border-[#f2b90d]/30 backdrop-blur-md">
                                    <Text className="text-[#f2b90d] text-xs font-bold uppercase tracking-widest">{hijri.month === 10 && hijri.day <= 3 ? hijri.day : 1} Şevval {eidYear}</Text>
                                </View>
                            </ImageBackground>
                        </View>
                    </View>

                    {/* Headline */}
                    <View className="px-6 py-4 items-center">
                        <Text className="text-[#f2b90d] text-4xl font-bold text-center leading-tight shadow-lg shadow-[#f2b90d]/40">
                            Ramazan Bayramınız Mübarek Olsun
                        </Text>
                        <Text className="text-[#bab29c] text-center mt-2 text-sm italic">
                            &quot;Birlik ve beraberlik içinde, huzur dolu bir bayram dileriz.&quot;
                        </Text>
                    </View>

                    {/* Prayer Card */}
                    <View className="p-4">
                        <View className="bg-[#27241b] rounded-xl border border-[#f2b90d]/20 overflow-hidden relative shadow-2xl">
                            {/* Gradient Overlay */}
                            <LinearGradient
                                colors={['rgba(242, 185, 13, 0.05)', 'transparent']}
                                start={{ x: 0, y: 1 }}
                                end={{ x: 1, y: 0 }}
                                className="absolute inset-0 pointer-events-none"
                            />

                            <View className="p-6">
                                <View className="flex-row items-center gap-2 mb-1">
                                    <MapPin size={14} color="#f2b90d" />
                                    <Text className="text-[#bab29c] text-sm font-medium">{profile.location || "İstanbul"}</Text>
                                </View>

                                <View className="flex-row items-center justify-between mt-4">
                                    <Text className="text-[#bab29c] text-base font-normal">Bayram Namazı Vakti</Text>
                                    <TouchableOpacity onPress={() => Linking.openURL("https://namazvakitleri.diyanet.gov.tr/tr-TR")}
                                        className="bg-[#f2b90d] px-4 py-2 rounded-full">
                                        <Text className="text-[#181611] text-sm font-bold">Diyanet</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Bottom Actions */}
                    <View className="px-4 flex-row gap-4 mt-4">
                        <TouchableOpacity onPress={() => router.push("/dualar")} className="flex-1 bg-[#393528] h-14 rounded-full flex-row items-center justify-center border border-white/5 active:bg-[#4a4534]">
                            <BookOpen size={20} color="white" className="mr-2" />
                            <Text className="text-white font-bold text-base ml-2">Kur’an-ı Kerim</Text>
                        </TouchableOpacity>

                        <Link href="/eid-card-maker" asChild>
                            <TouchableOpacity className="flex-1 bg-[#f2b90d] h-14 rounded-full flex-row items-center justify-center shadow-lg shadow-[#f2b90d]/20 active:opacity-90">
                                <Gift size={20} color="#181611" className="mr-2" />
                                <Text className="text-[#181611] font-bold text-base ml-2">Kart Paylaş</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>

                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
