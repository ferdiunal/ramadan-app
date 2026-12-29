import { ONBOARDING_KEY, useAuth } from "@/context/AuthContext";
import { db } from "@/firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
    const { user, loading } = useAuth();
    const [completed, setCompleted] = useState<boolean | null>(null);

    useEffect(() => {
        if (loading) return;
        let active = true;
        const timeout = setTimeout(() => {
            if (active) setCompleted(false);
            active = false;
        }, 4000);
        async function checkOnboarding() {
            if (await AsyncStorage.getItem(ONBOARDING_KEY)) return true;
            if (!user) return false;
            const snapshot = await getDoc(doc(db, "users", user.uid));
            if (!active || !snapshot.data()?.onboardingCompleted) return false;
            await AsyncStorage.setItem(ONBOARDING_KEY, "1");
            return true;
        }
        checkOnboarding().catch(() => false).then(value => {
            clearTimeout(timeout);
            if (active) setCompleted(value);
        });
        return () => {
            active = false;
            clearTimeout(timeout);
        };
    }, [user, loading]);

    if (completed !== null) {
        return <Redirect href={completed ? "/(tabs)/home" : "/onboarding"} />;
    }
    return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0F172A" }}>
            <ActivityIndicator size="large" color="#D4AF37" />
        </View>
    );
}
