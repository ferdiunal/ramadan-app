/**
 * Namaz Vakitleri Servisi
 * 
 * adhan kütüphanesini kullanarak namaz vakitlerini hesaplar.
 * Varsayılan olarak Türkiye (Diyanet) hesaplama metodunu kullanır.
 * 
 * Diyanet Parametreleri:
 * - Fecr açısı: 18°
 * - İşa açısı: 17°
 * - Asr hesabı: Standart (Şafii)
 */

import {
    CalculationMethod,
    CalculationParameters,
    Coordinates,
    HighLatitudeRule,
    Madhab,
    PrayerTimes
} from "adhan";
import { addDays, format } from "date-fns";
import { tr } from "date-fns/locale";

// Namaz vakitleri için Türkçe isimler
export const PRAYER_NAMES_TR: Record<string, string> = {
    fajr: "İmsak",
    sunrise: "Güneş",
    dhuhr: "Öğle",
    asr: "İkindi",
    maghrib: "Akşam",
    isha: "Yatsı",
};

export interface PrayerTimesResult {
    imsak: string;    // Fajr - İmsak vakti
    gunes: string;    // Sunrise - Güneş doğuşu
    ogle: string;     // Dhuhr - Öğle vakti
    ikindi: string;   // Asr - İkindi vakti
    aksam: string;    // Maghrib - Akşam vakti (İftar)
    yatsi: string;    // Isha - Yatsı vakti
}

export interface PrayerTimesRaw {
    fajr: Date;
    sunrise: Date;
    dhuhr: Date;
    asr: Date;
    maghrib: Date;
    isha: Date;
}

export interface DetailedPrayerTimes {
    times: PrayerTimesResult;
    rawTimes: PrayerTimesRaw;
    nextPrayer: keyof PrayerTimesResult | null;
    timeToNextPrayer: string | null;
    gregorianDate: string;
}

/**
 * Desteklenen hesaplama metodları.
 * İleride farklı ülkelerin metodları eklenebilir.
 */
export type CalculationMethodType =
    | "turkey"           // Türkiye (Diyanet)
    | "muslimWorldLeague" // Dünya İslam Birliği
    | "egyptian"         // Mısır
    | "karachi"          // Karachi
    | "ummAlQura"        // Umm el-Kura (Suudi Arabistan)
    | "dubai"            // Dubai
    | "qatar"            // Katar
    | "kuwait"           // Kuveyt
    | "singapore"        // Singapur
    | "northAmerica";    // Kuzey Amerika (ISNA)

/**
 * Hesaplama metodu seçici.
 * Varsayılan: Turkey (Diyanet)
 */
function getCalculationMethod(method: CalculationMethodType = "turkey"): CalculationParameters {
    switch (method) {
        case "turkey":
            return CalculationMethod.Turkey();
        case "muslimWorldLeague":
            return CalculationMethod.MuslimWorldLeague();
        case "egyptian":
            return CalculationMethod.Egyptian();
        case "karachi":
            return CalculationMethod.Karachi();
        case "ummAlQura":
            return CalculationMethod.UmmAlQura();
        case "dubai":
            return CalculationMethod.Dubai();
        case "qatar":
            return CalculationMethod.Qatar();
        case "kuwait":
            return CalculationMethod.Kuwait();
        case "singapore":
            return CalculationMethod.Singapore();
        case "northAmerica":
            return CalculationMethod.NorthAmerica();
        default:
            return CalculationMethod.Turkey();
    }
}

/**
 * Zaman formatı: "HH:mm" (24 saatlik)
 */
function formatTime(date: Date): string {
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
}

/**
 * Verilen tarih ve koordinat için namaz vakitlerini hesaplar.
 * 
 * @param date - Hesaplanacak tarih
 * @param latitude - Enlem
 * @param longitude - Boylam
 * @param method - Hesaplama metodu (varsayılan: Turkey)
 * @returns Formatlanmış namaz vakitleri
 */
export function getPrayerTimes(
    date: Date,
    latitude: number,
    longitude: number,
    method: CalculationMethodType = "turkey"
): PrayerTimesResult {
    const coordinates = new Coordinates(latitude, longitude);
    const params = getCalculationMethod(method);

    // Türkiye için Hanefi mezhebi standart İkindi hesabı kullanılır
    // Asr-ı Evvel (Şafii) ve Asr-ı Sani (Hanefi) arasında fark vardır
    // Diyanet standart (Şafii) kullanır
    params.madhab = Madhab.Shafi;

    // Yüksek enlemlerde (>48°) güvenilir hesaplama için
    params.highLatitudeRule = HighLatitudeRule.TwilightAngle;

    const prayerTimes = new PrayerTimes(coordinates, date, params);

    return {
        imsak: formatTime(prayerTimes.fajr),
        gunes: formatTime(prayerTimes.sunrise),
        ogle: formatTime(prayerTimes.dhuhr),
        ikindi: formatTime(prayerTimes.asr),
        aksam: formatTime(prayerTimes.maghrib),
        yatsi: formatTime(prayerTimes.isha),
    };
}

/**
 * Ham (Date objesi olarak) namaz vakitlerini döndürür.
 * Countdown hesaplamaları için kullanışlıdır.
 */
export function getPrayerTimesRaw(
    date: Date,
    latitude: number,
    longitude: number,
    method: CalculationMethodType = "turkey"
): PrayerTimesRaw {
    const coordinates = new Coordinates(latitude, longitude);
    const params = getCalculationMethod(method);
    params.madhab = Madhab.Shafi;
    params.highLatitudeRule = HighLatitudeRule.TwilightAngle;

    const prayerTimes = new PrayerTimes(coordinates, date, params);

    return {
        fajr: prayerTimes.fajr,
        sunrise: prayerTimes.sunrise,
        dhuhr: prayerTimes.dhuhr,
        asr: prayerTimes.asr,
        maghrib: prayerTimes.maghrib,
        isha: prayerTimes.isha,
    };
}

/**
 * Detaylı namaz vakitleri bilgisi döndürür.
 * Bir sonraki namaz vakti ve kalan süre bilgisini içerir.
 */
export function getDetailedPrayerTimes(
    date: Date,
    latitude: number,
    longitude: number,
    method: CalculationMethodType = "turkey"
): DetailedPrayerTimes {
    const coordinates = new Coordinates(latitude, longitude);
    const params = getCalculationMethod(method);
    params.madhab = Madhab.Shafi;
    params.highLatitudeRule = HighLatitudeRule.TwilightAngle;

    const prayerTimes = new PrayerTimes(coordinates, date, params);
    const now = new Date();

    // Formatlanmış vakitler
    const times: PrayerTimesResult = {
        imsak: formatTime(prayerTimes.fajr),
        gunes: formatTime(prayerTimes.sunrise),
        ogle: formatTime(prayerTimes.dhuhr),
        ikindi: formatTime(prayerTimes.asr),
        aksam: formatTime(prayerTimes.maghrib),
        yatsi: formatTime(prayerTimes.isha),
    };

    // Ham vakitler
    const rawTimes: PrayerTimesRaw = {
        fajr: prayerTimes.fajr,
        sunrise: prayerTimes.sunrise,
        dhuhr: prayerTimes.dhuhr,
        asr: prayerTimes.asr,
        maghrib: prayerTimes.maghrib,
        isha: prayerTimes.isha,
    };

    // Bir sonraki namaz vakti
    const nextPrayer = determineNextPrayer(now, rawTimes);
    const nextTimes = now >= rawTimes.isha
        ? getPrayerTimesRaw(addDays(date, 1), latitude, longitude, method)
        : rawTimes;
    const target = nextPrayer && getRawTimeForPrayer(nextTimes, nextPrayer);
    const timeToNextPrayer = target && calculateTimeRemaining(now, target);

    // Miladi tarih formatı
    const gregorianDate = format(date, "d MMMM yyyy", { locale: tr });

    return {
        times,
        rawTimes,
        nextPrayer,
        timeToNextPrayer,
        gregorianDate,
    };
}

/**
 * Bir sonraki namaz vaktini belirler.
 * Türkçe key döndürür (UI için).
 */
export function determineNextPrayer(now: Date, times: PrayerTimesRaw): keyof PrayerTimesResult | null {
    if (now < times.fajr) return "imsak";
    if (now < times.sunrise) return "gunes";
    if (now < times.dhuhr) return "ogle";
    if (now < times.asr) return "ikindi";
    if (now < times.maghrib) return "aksam";
    if (now < times.isha) return "yatsi";

    // Yatsıdan sonra, ertesi günün imsakına
    return "imsak";
}

/**
 * Türkçe namaz key'ini İngilizce (rawTimes) key'ine çevirir.
 */
const PRAYER_KEY_MAP: Record<keyof PrayerTimesResult, keyof PrayerTimesRaw> = {
    imsak: "fajr",
    gunes: "sunrise",
    ogle: "dhuhr",
    ikindi: "asr",
    aksam: "maghrib",
    yatsi: "isha",
};

/**
 * Türkçe prayer key'i için rawTimes'dan Date objesini döndürür.
 */
export function getRawTimeForPrayer(rawTimes: PrayerTimesRaw, prayerKey: keyof PrayerTimesResult): Date {
    const rawKey = PRAYER_KEY_MAP[prayerKey];
    return rawTimes[rawKey];
}

/**
 * Kalan süreyi "SS:DD" formatında hesaplar.
 */
export function calculateTimeRemaining(now: Date, target: Date): string {
    if (!target) {
        return "00:00";
    }

    // Eğer hedef geçmişse, ertesi günün hedefini hesapla
    let diff = target.getTime() - now.getTime();

    if (diff < 0) {
        // Ertesi gün için (24 saat ekle)
        diff += 24 * 60 * 60 * 1000;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

/**
 * İftara kalan süreyi hesaplar (Akşam namazı = İftar vakti).
 * 
 * @param latitude - Enlem
 * @param longitude - Boylam
 * @returns Kalan süre "SS:DD" formatında veya null (iftar geçtiyse)
 */
export function getTimeToIftar(latitude: number, longitude: number): string | null {
    const now = new Date();
    const rawTimes = getPrayerTimesRaw(now, latitude, longitude);

    if (now > rawTimes.maghrib) {
        return null; // İftar geçti
    }

    return calculateTimeRemaining(now, rawTimes.maghrib);
}

/**
 * İmsaka kalan süreyi hesaplar.
 * Sahur zamanlaması için kullanışlıdır.
 * 
 * @param latitude - Enlem
 * @param longitude - Boylam
 * @returns Kalan süre "SS:DD" formatında veya null (imsak geçtiyse)
 */
export function getTimeToSuhoor(latitude: number, longitude: number): string | null {
    const now = new Date();
    const rawTimes = getPrayerTimesRaw(now, latitude, longitude);

    if (now > rawTimes.fajr) {
        return null; // İmsak geçti
    }

    return calculateTimeRemaining(now, rawTimes.fajr);
}

/**
 * Varsayılan koordinatlar (İstanbul).
 * Konum alınamadığında kullanılır.
 */
export const DEFAULT_COORDINATES = {
    latitude: 41.0082,
    longitude: 28.9784,
    city: "İstanbul",
};
