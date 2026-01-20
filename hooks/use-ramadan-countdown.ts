/**
 * Ramazan Sayacı Hook'u
 * 
 * Ramazan ayı dışındayken Ramazan'a kalan gün sayısını,
 * Ramazan ayındayken iftara/imsaka kalan süreyi gösterir.
 */

import {
    getHijriDate,
    getRamadanStatus,
    type HijriDate
} from "@/services/hijri-service";
import {
    DEFAULT_COORDINATES,
    getPrayerTimesRaw
} from "@/services/prayer-service";
import { useCallback, useEffect, useRef, useState } from "react";

export interface RamadanCountdownState {
    /** Ramazan ayında mıyız? */
    isRamadan: boolean;

    /** Ramazan'ın kaçıncı günü (1-30), Ramazan'da değilse null */
    currentDay: number | null;

    /** Ramazan'a kalan gün sayısı, Ramazan'da ise null */
    daysUntilRamadan: number | null;

    /** Bayrama kalan gün sayısı */
    daysUntilEid: number | null;

    /** Tahmini Ramazan başlangıç tarihi */
    ramadanStartDate: Date | null;

    /** İftara kalan süre "SS:DD:SS" */
    timeToIftar: string | null;

    /** İmsaka kalan süre "SS:DD:SS" */
    timeToImsak: string | null;

    /** İftar saati "HH:mm" */
    iftarTime: string | null;

    /** İmsak saati "HH:mm" */
    imsakTime: string | null;

    /** İftar geçti mi? */
    isIftarPassed: boolean;

    /** İmsak geçti mi? */
    isImsakPassed: boolean;

    /** Hicri tarih */
    hijriDate: HijriDate | null;

    /** Yükleniyor mu? */
    loading: boolean;
}

/**
 * Ramazan sayacı hook'u.
 * 
 * Her saniye güncellenen canlı sayaç sağlar.
 * 
 * @param latitude - Enlem
 * @param longitude - Boylam
 * @returns RamadanCountdownState
 * 
 * @example
 * ```tsx
 * const { isRamadan, daysUntilRamadan, timeToIftar } = useRamadanCountdown(41.0082, 28.9784);
 * 
 * if (!isRamadan) {
 *   return <Text>Ramazan'a {daysUntilRamadan} gün kaldı</Text>;
 * }
 * 
 * return <Text>İftar'a {timeToIftar} kaldı</Text>;
 * ```
 */
export function useRamadanCountdown(
    latitude?: number,
    longitude?: number
): RamadanCountdownState {
    const [state, setState] = useState<RamadanCountdownState>({
        isRamadan: false,
        currentDay: null,
        daysUntilRamadan: null,
        daysUntilEid: null,
        ramadanStartDate: null,
        timeToIftar: null,
        timeToImsak: null,
        iftarTime: null,
        imsakTime: null,
        isIftarPassed: false,
        isImsakPassed: false,
        hijriDate: null,
        loading: true,
    });

    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Koordinatlar
    const lat = latitude ?? DEFAULT_COORDINATES.latitude;
    const lng = longitude ?? DEFAULT_COORDINATES.longitude;

    /**
     * State'i güncelle.
     */
    const updateState = useCallback(() => {
        const now = new Date();

        // Ramazan durumu
        const ramadan = getRamadanStatus(now);

        // Hicri tarih
        const hijri = getHijriDate(now);

        // Namaz vakitleri
        const times = getPrayerTimesRaw(now, lat, lng);

        // İftar ve imsak durumu
        const isIftarPassed = now > times.maghrib;
        const isImsakPassed = now > times.fajr;

        // Kalan süreler
        let timeToIftar: string | null = null;
        let timeToImsak: string | null = null;

        if (!isIftarPassed) {
            const diff = times.maghrib.getTime() - now.getTime();
            timeToIftar = formatTimeDiffWithSeconds(diff);
        }

        if (!isImsakPassed) {
            const diff = times.fajr.getTime() - now.getTime();
            timeToImsak = formatTimeDiffWithSeconds(diff);
        }

        // Vakitler formatlanmış
        const iftarTime = formatTime(times.maghrib);
        const imsakTime = formatTime(times.fajr);

        setState({
            isRamadan: ramadan.isRamadan,
            currentDay: ramadan.currentDay ?? null,
            daysUntilRamadan: ramadan.daysUntilRamadan ?? null,
            daysUntilEid: ramadan.daysUntilEid ?? null,
            ramadanStartDate: ramadan.ramadanStartDate ?? null,
            timeToIftar,
            timeToImsak,
            iftarTime,
            imsakTime,
            isIftarPassed,
            isImsakPassed,
            hijriDate: hijri,
            loading: false,
        });
    }, [lat, lng]);

    /**
     * "SS:DD:SS" formatı.
     */
    const formatTimeDiffWithSeconds = (ms: number): string => {
        if (ms < 0) return "00:00:00";

        const hours = Math.floor(ms / (1000 * 60 * 60));
        const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((ms % (1000 * 60)) / 1000);

        return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    };

    /**
     * "HH:mm" formatı.
     */
    const formatTime = (date: Date): string => {
        const hours = date.getHours().toString().padStart(2, "0");
        const minutes = date.getMinutes().toString().padStart(2, "0");
        return `${hours}:${minutes}`;
    };

    // İlk yükleme
    useEffect(() => {
        updateState();

        // Her saniye güncelle (canlı sayaç için)
        intervalRef.current = setInterval(updateState, 1000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [updateState]);

    return state;
}

/**
 * Basit Ramazan sayacı - sadece gün sayısı için.
 * Her saniye güncelleme gerektirmeyen kullanımlar için.
 */
export function useRamadanDays(): {
    isRamadan: boolean;
    daysUntilRamadan: number | null;
    currentDay: number | null;
    loading: boolean;
} {
    const [state, setState] = useState({
        isRamadan: false,
        daysUntilRamadan: null as number | null,
        currentDay: null as number | null,
        loading: true,
    });

    useEffect(() => {
        const status = getRamadanStatus();
        setState({
            isRamadan: status.isRamadan,
            daysUntilRamadan: status.daysUntilRamadan ?? null,
            currentDay: status.currentDay ?? null,
            loading: false,
        });
    }, []);

    return state;
}
