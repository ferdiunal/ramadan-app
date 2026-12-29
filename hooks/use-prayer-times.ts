/**
 * Namaz Vakitleri Hook'u
 * 
 * Kullanıcının konumuna göre güncel namaz vakitlerini hesaplar.
 * Hicri tarih, Ramazan kontrolü ve iftara kalan süre bilgilerini sağlar.
 */

import {
    getHijriDate,
    getIslamicSpecialDay,
    getRamadanStatus,
    type HijriDate,
    type RamadanStatus
} from "@/services/hijri-service";
import {
    DEFAULT_COORDINATES,
    getDetailedPrayerTimes,
    calculateTimeRemaining,
    determineNextPrayer,
    getRawTimeForPrayer,
    type CalculationMethodType,
    type PrayerTimesRaw,
    type PrayerTimesResult
} from "@/services/prayer-service";
import { useMemo, useReducer } from "react";
import { addDays, startOfDay } from "date-fns";
import { useClock } from "./use-clock";
import { getRamadanTimer } from "@/services/ramadan-countdown";

export interface UsePrayerTimesResult {
    timer: ReturnType<typeof getRamadanTimer>;
    /** Formatlanmış namaz vakitleri */
    prayerTimes: PrayerTimesResult | null;

    /** Yarının namaz vakitleri */
    tomorrowPrayerTimes: PrayerTimesResult | null;

    /** Ham Date objesi olarak vakitler */
    rawTimes: PrayerTimesRaw | null;

    /** Bir sonraki namaz vakti */
    nextPrayer: keyof PrayerTimesResult | null;

    /** Hicri tarih bilgisi */
    hijriDate: HijriDate | null;

    /** Ramazan durumu */
    ramadanStatus: RamadanStatus | null;

    /** Özel dini gün (e.g. "Ramazan Bayramı 1. Gün", "Kadir Gecesi") */
    specialDay: string | null;

    /** Miladi tarih (formatlanmış) */
    gregorianDate: string | null;

    /** İftara kalan süre "SS:DD" */
    timeToIftar: string | null;

    /** İmsaka kalan süre "SS:DD" */
    timeToImsak: string | null;

    /** Bir sonraki namaza kalan süre */
    timeToNextPrayer: string | null;

    /** Yarının İmsak Vakti (SS:DD) */
    nextDayImsak: string | null;

    /** Yükleniyor mu? */
    loading: boolean;

    /** Vakitleri yenile */
    refresh: () => void;
}

/**
 * Namaz vakitleri hook'u.
 * 
 * @param latitude - Enlem (opsiyonel, varsayılan İstanbul)
 * @param longitude - Boylam (opsiyonel, varsayılan İstanbul)
 * @param method - Hesaplama metodu (varsayılan: Turkey)
 * @returns UsePrayerTimesResult
 * 
 * @example
 * ```tsx
 * const { prayerTimes, timeToIftar, hijriDate } = usePrayerTimes(41.0082, 28.9784);
 * ```
 */
export function usePrayerTimes(
    latitude?: number,
    longitude?: number,
    method: CalculationMethodType = "turkey"
): UsePrayerTimesResult {
    const now = useClock();
    const day = startOfDay(now).getTime();
    const [revision, refresh] = useReducer(value => value + 1, 0);
    const lat = latitude ?? DEFAULT_COORDINATES.latitude;
    const lng = longitude ?? DEFAULT_COORDINATES.longitude;

    const { today, tomorrow, hijriDate, ramadanStatus, specialDay } = useMemo(() => {
        const date = new Date(day);
        return {
            today: getDetailedPrayerTimes(date, lat, lng, method),
            tomorrow: getDetailedPrayerTimes(addDays(date, 1), lat, lng, method),
            hijriDate: getHijriDate(date),
            ramadanStatus: getRamadanStatus(date),
            specialDay: getIslamicSpecialDay(date),
        };
    }, [day, lat, lng, method, revision]);

    const { rawTimes } = today;
    const nextPrayer = determineNextPrayer(now, rawTimes);
    const next = now >= rawTimes.isha ? tomorrow : today;
    return {
        timer: getRamadanTimer(now, ramadanStatus, rawTimes, tomorrow.rawTimes),
        prayerTimes: today.times,
        tomorrowPrayerTimes: tomorrow.times,
        rawTimes, nextPrayer, hijriDate, ramadanStatus, specialDay,
        gregorianDate: today.gregorianDate,
        timeToIftar: now < rawTimes.maghrib ? calculateTimeRemaining(now, rawTimes.maghrib) : null,
        timeToImsak: now < rawTimes.fajr ? calculateTimeRemaining(now, rawTimes.fajr) : null,
        timeToNextPrayer: nextPrayer && calculateTimeRemaining(now, getRawTimeForPrayer(next.rawTimes, nextPrayer)),
        nextDayImsak: tomorrow.times.imsak,
        loading: false,
        refresh,
    };
}

// Eski API uyumluluğu için type export'ları
export type { PrayerTimesResult as FormattedPrayerTimes, PrayerTimesRaw as PrayerTimesData };

