import { ONBOARDING_KEY } from "@/context/ProfileContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";

export default function Index() {
    const [completed, setCompleted] = useState<boolean>();

    useEffect(() => {
        AsyncStorage.getItem(ONBOARDING_KEY)
            .then(value => setCompleted(Boolean(value)))
            .catch(() => setCompleted(false));
    }, []);

    if (completed === undefined) return null;
    return <Redirect href={completed ? "/(tabs)/home" : "/onboarding"} />;
}
