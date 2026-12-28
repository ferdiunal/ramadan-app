import { addDays, subMinutes } from "date-fns";
import type { NotificationSetting } from "@/store/settings-store";
import { getPrayerTimesRaw, getRawTimeForPrayer } from "./prayer-service";

export function getPrayerReminders(now: Date, latitude: number, longitude: number, settings: NotificationSetting[]) {
    // Keep at most 60 requests, below iOS's limit of 64 pending notifications.
    return Array.from({ length: 10 }, (_, offset) => {
        const times = getPrayerTimesRaw(addDays(now, offset), latitude, longitude);
        return settings.filter(setting => setting.enabled).map(setting => ({
            setting,
            date: subMinutes(getRawTimeForPrayer(times, setting.id), setting.offset),
        }));
    }).flat().filter(item => item.date > now);
}
