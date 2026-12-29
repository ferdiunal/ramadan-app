import type { RamadanStatus } from "./hijri-service";
import type { PrayerTimesRaw } from "./prayer-service";

export function getRamadanTimer(
    now: Date,
    status: RamadanStatus,
    today: PrayerTimesRaw,
    tomorrow: PrayerTimesRaw
) {
    if (!status.isRamadan && !(status.daysUntilRamadan === 1 && now >= today.maghrib)) {
        return { title: "RAMAZAN’A", days: status.daysUntilRamadan, time: null };
    }

    if (now >= today.maghrib && status.daysUntilEid === 1) {
        return { title: "RAMAZAN BAYRAMI", days: null, time: null };
    }

    const beforeIftar = now >= today.fajr && now < today.maghrib;
    const nextImsak = now < today.fajr ? today.fajr : tomorrow.fajr;
    const target = beforeIftar ? today.maghrib : nextImsak;
    const minutes = Math.ceil((target.getTime() - now.getTime()) / 60000);
    const pad = (value: number) => String(value).padStart(2, "0");
    return {
        title: beforeIftar ? "İFTARA" : "İMSAKA",
        time: `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`,
        days: null,
    };
}
