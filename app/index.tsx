import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebaseConfig";
import { router } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
    const { user, loading: authLoading } = useAuth();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkOnboarding = async () => {
            if (authLoading) return;

            if (!user) {
                // If auth is done loading but no user (should rely on AuthProvider to sign in anon, but as fail safe)
                // In this app structure, AuthProvider handles anon sign in, so we might just wait or redirect to onboarding.
                // Assuming AuthProvider ensures a user eventually if network is present.
                // If strictly no user yet, we can't check DB. 
                // Let's assume AuthProvider flow: Init -> Check Auth -> User Found OR SignInAnon -> User.
                return;
            }

            try {
                const docRef = doc(db, "users", user.uid);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists() && docSnap.data().onboardingCompleted) {
                    router.replace("/(tabs)");
                } else {
                    router.replace("/onboarding");
                }
            } catch (error) {
                console.error("Error checking onboarding status:", error);
                // Fallback to onboarding on error
                router.replace("/onboarding");
            } finally {
                setIsChecking(false);
            }
        };

        checkOnboarding();
    }, [user, authLoading]);

    if (authLoading || isChecking) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0F172A" }}>
                <ActivityIndicator size="large" color="#D4AF37" />
            </View>
        );
    }

    return null;
}
