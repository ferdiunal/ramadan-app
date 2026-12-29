import type { NotificationSetting } from "@/store/settings-store";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { getPrayerReminders } from "./prayer-reminders";

if (Platform.OS !== "web") {
    Notifications.setNotificationHandler({
        handleNotification: async notification => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: notification.request.content.data?.silent !== true,
            shouldSetBadge: false,
        }),
    });
}

export async function requestNotifications() {
    if (Platform.OS === "web") {
        return "Notification" in window && await Notification.requestPermission() === "granted";
    }
    if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
            name: "Bildirimler", importance: Notifications.AndroidImportance.HIGH,
        });
    }
    return (await Notifications.requestPermissionsAsync()).granted;
}

export async function sendTestNotification() {
    const title = "Test Bildirimi";
    const body = "Ramazan uygulaması bildirimleri çalışıyor!";
    if (Platform.OS === "web") {
        new Notification(title, { body });
    } else {
        await Notifications.scheduleNotificationAsync({
            content: { title, body, sound: true },
            trigger: Platform.OS === "android" ? { channelId: "default" } : null,
        });
    }
}

let pending = Promise.resolve();

export function refreshReminders(latitude: number, longitude: number, settings: NotificationSetting[]) {
    if (Platform.OS === "web") return;
    // Serialize replacements when a user changes multiple switches quickly.
    pending = pending.then(async () => {
        const granted = (await Notifications.getPermissionsAsync()).granted;
        const reminders = granted ? getPrayerReminders(new Date(), latitude, longitude, settings) : [];
        await Notifications.cancelAllScheduledNotificationsAsync();
        const channels = new Set<string>();
        for (const { setting, date } of reminders) {
            const { label, offset, sound, vibration } = setting;
            const silent = sound === "silent";
            const channelId = `prayer-${sound}-${vibration}`;
            if (Platform.OS === "android" && !channels.has(channelId)) {
                await Notifications.setNotificationChannelAsync(channelId, {
                    name: `Vakit • ${silent ? "Sessiz" : "Sesli"} • ${vibration ? "Titreşimli" : "Titreşimsiz"}`,
                    importance: Notifications.AndroidImportance.HIGH,
                    // Expo treats every channel sound string as a bundled filename.
                    ...(silent ? { sound: null } : {}),
                    enableVibrate: vibration,
                });
                channels.add(channelId);
            }
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: label,
                    body: offset ? `${label} vaktine ${offset} dakika kaldı` : `${label} vakti girdi`,
                    sound: !silent,
                    data: { silent },
                    vibrate: vibration ? [0, 250, 250, 250] : [],
                },
                trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId },
            });
        }
    }).catch(error => console.warn("Bildirimler planlanamadı", error));
    return pending;
}
