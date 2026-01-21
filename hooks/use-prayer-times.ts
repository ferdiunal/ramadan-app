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
    getPrayerTimesRaw,
    type CalculationMethodType,
    type PrayerTimesRaw,
    type PrayerTimesResult
} from "@/services/prayer-service";
import { useCallback, useEffect, useRef, useState } from "react";

export interface UsePrayerTimesResult {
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
    const [prayerTimes, setPrayerTimes] = useState<PrayerTimesResult | null>(null);
    const [tomorrowPrayerTimes, setTomorrowPrayerTimes] = useState<PrayerTimesResult | null>(null);
    const [rawTimes, setRawTimes] = useState<PrayerTimesRaw | null>(null);
    const [nextPrayer, setNextPrayer] = useState<keyof PrayerTimesResult | null>(null);
    const [hijriDate, setHijriDate] = useState<HijriDate | null>(null);
    const [ramadanStatus, setRamadanStatus] = useState<RamadanStatus | null>(null);
    const [specialDay, setSpecialDay] = useState<string | null>(null);
    const [gregorianDate, setGregorianDate] = useState<string | null>(null);
    const [timeToIftar, setTimeToIftar] = useState<string | null>(null);
    const [timeToImsak, setTimeToImsak] = useState<string | null>(null);
    const [timeToNextPrayer, setTimeToNextPrayer] = useState<string | null>(null);
    const [nextDayImsak, setNextDayImsak] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // Interval referansı
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Koordinatlar (varsayılan İstanbul)
    const lat = latitude ?? DEFAULT_COORDINATES.latitude;
    const lng = longitude ?? DEFAULT_COORDINATES.longitude;

    /**
     * Namaz vakitlerini hesapla ve state'i güncelle.
     */
    const calculateTimes = useCallback(() => {
        const now = new Date();

        try {
            // Detaylı namaz vakitleri
            const detailed = getDetailedPrayerTimes(now, lat, lng, method);
            setPrayerTimes(detailed.times);
            setRawTimes(detailed.rawTimes);
            setNextPrayer(detailed.nextPrayer);
            setTimeToNextPrayer(detailed.timeToNextPrayer);
            setGregorianDate(detailed.gregorianDate);

            // Yarının İmsak Vakti (ve tüm vakitleri)
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const tomorrowDetailed = getDetailedPrayerTimes(tomorrow, lat, lng, method);
            setNextDayImsak(tomorrowDetailed.times.imsak);
            setTomorrowPrayerTimes(tomorrowDetailed.times);

            // Hicri tarih
            const hijri = getHijriDate(now);
            setHijriDate(hijri);

            // Ramazan durumu
            const ramadan = getRamadanStatus(now);
            setRamadanStatus(ramadan);

            // Özel gün kontrolü
            const todaySpecial = getIslamicSpecialDay(now);
            setSpecialDay(todaySpecial);

            // Kalan süre hesaplamaları
            updateCountdowns(now, detailed.rawTimes);

            setLoading(false);
        } catch (error) {
            console.error("Prayer times calculation error:", error);
            setLoading(false);
        }
    }, [lat, lng, method]);

    /**
     * Countdown'ları güncelle.
     */
    const updateCountdowns = useCallback((now: Date, times: PrayerTimesRaw) => {
        // İftara kalan süre
        if (now < times.maghrib) {
            const diff = times.maghrib.getTime() - now.getTime();
            setTimeToIftar(formatTimeDiff(diff));
        } else {
            setTimeToIftar(null);
        }

        // İmsaka (sahura) kalan süre
        if (now < times.fajr) {
            const diff = times.fajr.getTime() - now.getTime();
            setTimeToImsak(formatTimeDiff(diff));
        } else {
            setTimeToImsak(null);
        }

        // Bir sonraki namaza kalan süre
        const nextPrayerTime = getNextPrayerTime(now, times);
        if (nextPrayerTime) {
            const diff = nextPrayerTime.getTime() - now.getTime();
            if (diff > 0) {
                setTimeToNextPrayer(formatTimeDiff(diff));
            }
        }
    }, []);

    /**
     * Bir sonraki namaz vaktinin Date objesini döndür.
     */
    const getNextPrayerTime = (now: Date, times: PrayerTimesRaw): Date | null => {
        if (now < times.fajr) return times.fajr;
        if (now < times.sunrise) return times.sunrise;
        if (now < times.dhuhr) return times.dhuhr;
        if (now < times.asr) return times.asr;
        if (now < times.maghrib) return times.maghrib;
        if (now < times.isha) return times.isha;

        // Yatsıdan sonra, yarının imsakı
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowTimes = getPrayerTimesRaw(tomorrow, lat, lng, method);
        return tomorrowTimes.fajr;
    };

    /**
     * Milisaniyeyi "SS:DD" formatına çevir.
     */
    const formatTimeDiff = (ms: number): string => {
        const hours = Math.floor(ms / (1000 * 60 * 60));
        const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
    };

    /**
     * Vakitleri yenile.
     */
    const refresh = useCallback(() => {
        setLoading(true);
        calculateTimes();
    }, [calculateTimes]);

    // İlk yükleme ve konum değişikliğinde hesapla
    useEffect(() => {
        calculateTimes();

        // Her 30 saniyede bir countdown'ları güncelle
        intervalRef.current = setInterval(() => {
            if (rawTimes) {
                updateCountdowns(new Date(), rawTimes);
            }
        }, 30000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [calculateTimes]);

    // rawTimes değiştiğinde countdown interval'ını güncelle
    useEffect(() => {
        if (rawTimes) {
            updateCountdowns(new Date(), rawTimes);
        }
    }, [rawTimes, updateCountdowns]);

    return {
        prayerTimes,
        tomorrowPrayerTimes,
        rawTimes,
        nextPrayer,
        hijriDate,
        ramadanStatus,
        specialDay,
        gregorianDate,
        timeToIftar,
        timeToImsak,
        timeToNextPrayer,
        nextDayImsak,
        loading,
        refresh,
    };
}

// Eski API uyumluluğu için type export'ları
export type { PrayerTimesResult as FormattedPrayerTimes, PrayerTimesRaw as PrayerTimesData };

