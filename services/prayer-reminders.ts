import { addDays, format, subMinutes } from "date-fns";
import type { NotificationSetting } from "@/store/settings-store";
import { getPrayerTimesRaw, getRawTimeForPrayer } from "./prayer-service";

export function getPrayerReminders(now: Date, latitude: number, longitude: number, settings: NotificationSetting[], exact = false) {
    // Keep at most 60 requests, below iOS's limit of 64 pending notifications.
    return Array.from({ length: 10 }, (_, offset) => {
        const day = addDays(now, offset);
        const times = getPrayerTimesRaw(day, latitude, longitude);
        return settings.filter(setting => setting.enabled).map(setting => {
            const date = subMinutes(getRawTimeForPrayer(times, setting.id), setting.offset);
            // The OS replaces a pending request with the same ID when its time or sound changes.
            const identifier = `prayer-${setting.id}-${format(day, "yyyy-MM-dd")}`;
            const revision = [date.getTime(), setting.offset, setting.sound, setting.vibration, exact].join(":");
            return { setting, date, identifier, revision };
        });
    }).flat().filter(item => item.date > now);
}
