import { getMonthlyImsakiye, type ImsakiyeDay } from "@/services/imsakiye-service";
import { DEFAULT_COORDINATES, type CalculationMethodType } from "@/services/prayer-service";
import { useCallback, useEffect, useState } from "react";

export interface UseMonthlyImsakiyeResult {
    /** İmsakiye günleri listesi */
    days: ImsakiyeDay[];

    /** Yükleniyor mu? */
    loading: boolean;

    /** Hata mesajı */
    error: string | null;

    /** Yenile */
    refresh: () => void;
}

/**
 * Aylık İmsakiye hook'u.
 * 
 * Verilen yıl ve ay için aylık namaz vakitleri listesi oluşturur.
 * 
 * @param year - Yıl
 * @param month - Ay (0-11)
 * @param latitude - Enlem
 * @param longitude - Boylam
 * @param cityName - Şehir adı
 * @param method - Hesaplama metodu
 */
export function useMonthlyImsakiye(
    year: number,
    month: number,
    latitude?: number,
    longitude?: number,
    cityName?: string,
    method: CalculationMethodType = "turkey"
): UseMonthlyImsakiyeResult {
    const [days, setDays] = useState<ImsakiyeDay[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Koordinatlar
    const lat = latitude ?? DEFAULT_COORDINATES.latitude;
    const lng = longitude ?? DEFAULT_COORDINATES.longitude;
    const city = cityName ?? DEFAULT_COORDINATES.city;

    /**
     * Veriyi oluştur.
     */
    const generateData = useCallback(() => {
        setLoading(true);
        setError(null);

        try {
            const result = getMonthlyImsakiye(year, month, lat, lng, method, city);
            setDays(result.days);
            setLoading(false);
        } catch (err) {
            console.error("Monthly Imsakiye generation error:", err);
            setError("İmsakiye oluşturulurken bir hata oluştu.");
            setLoading(false);
        }
    }, [year, month, lat, lng, method, city]);

    /**
     * Yenile.
     */
    const refresh = useCallback(() => {
        generateData();
    }, [generateData]);

    // Parametreler değiştiğinde veriyi güncelle
    useEffect(() => {
        generateData();
    }, [generateData]);

    return {
        days,
        loading,
        error,
        refresh,
    };
}
