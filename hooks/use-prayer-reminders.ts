import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { refreshReminders } from "@/services/notification-service";
import { DEFAULT_COORDINATES } from "@/services/prayer-service";
import { useNotificationSettings } from "./use-notification-settings";
import { useToday } from "./use-clock";

export function usePrayerReminders() {
    const { profile } = useAuth();
    const { latitude, longitude } = profile.coordinates ?? DEFAULT_COORDINATES;
    const { settings, loading } = useNotificationSettings();
    const today = useToday();

    useEffect(() => {
        if (loading || Platform.OS === "web") return;
        const refresh = () => refreshReminders(latitude, longitude, settings);
        const timer = setTimeout(refresh, 300);
        const listener = AppState.addEventListener("change", state => {
            if (state === "active") void refresh();
        });
        return () => {
            clearTimeout(timer);
            listener.remove();
        };
    }, [latitude, longitude, settings, loading, today]);
}
