/**
 * İmsakiye Hook'u
 * 
 * Ramazan imsakiyesi için kullanılan hook.
 * Konum bazlı 30 günlük imsakiye listesi sağlar.
 */

import { getRamadanStatus, type RamadanStatus } from "@/services/hijri-service";
import {
    generateCurrentRamadanImsakiye,
    getImsakiyeDay,
    type ImsakiyeDay,
    type ImsakiyeResult
} from "@/services/imsakiye-service";
import { DEFAULT_COORDINATES, type CalculationMethodType } from "@/services/prayer-service";
import { useCallback, useEffect, useState } from "react";

export interface UseImsakiyeResult {
    /** İmsakiye günleri listesi */
    days: ImsakiyeDay[];

    /** Bugünün imsakiye bilgisi */
    today: ImsakiyeDay | null;

    /** Bugünün index'i (0-29), Ramazan'da değilse -1 */
    todayIndex: number;

    /** Ramazan başlangıç tarihi */
    ramadanStartDate: Date | null;

    /** Ramazan bitiş tarihi */
    ramadanEndDate: Date | null;

    /** Hicri yıl */
    hijriYear: number | null;

    /** Ramazan durumu */
    ramadanStatus: RamadanStatus | null;

    /** Konum bilgisi */
    location: {
        latitude: number;
        longitude: number;
        city?: string;
    } | null;

    /** Yükleniyor mu? */
    loading: boolean;

    /** Hata mesajı */
    error: string | null;

    /** Yenile */
    refresh: () => void;
}

/**
 * İmsakiye hook'u.
 * 
 * Ramazan ayı için 30 günlük imsakiye listesi oluşturur.
 * Mevcut Ramazan'ı otomatik tespit eder, Ramazan değilse bir sonrakini tahmin eder.
 * 
 * @param latitude - Enlem (opsiyonel, varsayılan İstanbul)
 * @param longitude - Boylam (opsiyonel, varsayılan İstanbul)
 * @param cityName - Şehir adı (opsiyonel)
 * @param method - Hesaplama metodu (varsayılan: Turkey)
 * @returns UseImsakiyeResult
 * 
 * @example
 * ```tsx
 * const { days, today, todayIndex } = useImsakiye(41.0082, 28.9784, "İstanbul");
 * ```
 */
export function useImsakiye(
    latitude?: number,
    longitude?: number,
    cityName?: string,
    method: CalculationMethodType = "turkey"
): UseImsakiyeResult {
    const [days, setDays] = useState<ImsakiyeDay[]>([]);
    const [today, setToday] = useState<ImsakiyeDay | null>(null);
    const [todayIndex, setTodayIndex] = useState<number>(-1);
    const [ramadanStartDate, setRamadanStartDate] = useState<Date | null>(null);
    const [ramadanEndDate, setRamadanEndDate] = useState<Date | null>(null);
    const [hijriYear, setHijriYear] = useState<number | null>(null);
    const [ramadanStatus, setRamadanStatus] = useState<RamadanStatus | null>(null);
    const [location, setLocation] = useState<UseImsakiyeResult["location"]>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Koordinatlar
    const lat = latitude ?? DEFAULT_COORDINATES.latitude;
    const lng = longitude ?? DEFAULT_COORDINATES.longitude;
    const city = cityName ?? DEFAULT_COORDINATES.city;

    /**
     * İmsakiyeyi oluştur.
     */
    const generateData = useCallback(() => {
        setLoading(true);
        setError(null);

        try {
            // Mevcut Ramazan imsakiyesi
            const result = generateCurrentRamadanImsakiye(lat, lng, method, city);

            setDays(result.days);
            setRamadanStartDate(result.ramadanStartDate);
            setRamadanEndDate(result.ramadanEndDate);
            setHijriYear(result.hijriYear);
            setTodayIndex(result.todayIndex);
            setLocation(result.location);

            // Bugünün bilgisi
            if (result.todayIndex >= 0 && result.todayIndex < result.days.length) {
                setToday(result.days[result.todayIndex]);
            } else {
                // Ramazan'da değiliz, bugünün vakitlerini al
                const todayData = getImsakiyeDay(new Date(), lat, lng, method);
                setToday(todayData);
            }

            // Ramazan durumu
            const status = getRamadanStatus();
            setRamadanStatus(status);

            setLoading(false);
        } catch (err) {
            console.error("Imsakiye generation error:", err);
            setError("İmsakiye oluşturulurken bir hata oluştu.");
            setLoading(false);
        }
    }, [lat, lng, city, method]);

    /**
     * Yenile.
     */
    const refresh = useCallback(() => {
        generateData();
    }, [generateData]);

    // İlk yükleme ve koordinat değişikliğinde
    useEffect(() => {
        generateData();
    }, [generateData]);

    return {
        days,
        today,
        todayIndex,
        ramadanStartDate,
        ramadanEndDate,
        hijriYear,
        ramadanStatus,
        location,
        loading,
        error,
        refresh,
    };
}

// Type export
export type { ImsakiyeDay, ImsakiyeResult };
