import { PageHeader } from "@/components/PageHeader";
import { SAMPLE_MOSQUES } from "@/data/mosques";
import { Link } from "expo-router";
import { useState } from "react";
import { Linking, ScrollView, Text, TextInput, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MosqueList() {
    const [query, setQuery] = useState("");
    const results = SAMPLE_MOSQUES.filter(mosque =>
        mosque.name.toLocaleLowerCase("tr").includes(query.trim().toLocaleLowerCase("tr"))
    );
    return (
        <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
            <PageHeader title="İstanbul Camileri" />
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                <TextInput placeholder="Cami ara..." value={query} onChangeText={setQuery}
                    className="p-4 rounded-xl bg-card dark:bg-card-dark text-foreground dark:text-foreground-dark" />
                {results.map(mosque => (
                    <TouchableOpacity key={mosque.id} className="py-5"
                        onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${mosque.latitude},${mosque.longitude}`)}>
                        <Text className="font-bold text-foreground dark:text-foreground-dark">{mosque.name}</Text>
                        <Text className="text-accent dark:text-accent-dark">Yol tarifi al</Text>
                    </TouchableOpacity>
                ))}
                {!results.length && <Text className="py-4 text-foreground dark:text-foreground-dark">Cami bulunamadı</Text>}
                <Link href="/(tabs)/qibla" className="py-4 font-bold text-accent dark:text-accent-dark">Kıbleyi Göster</Link>
            </ScrollView>
        </SafeAreaView>
    );
}
