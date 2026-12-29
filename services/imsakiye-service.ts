/**
 * İmsakiye Servisi
 * 
 * Ramazan ayı için günlük namaz vakitlerini içeren imsakiye listesi oluşturur.
 * Her gün için Miladi tarih, Hicri tarih, namaz vakitleri ve özel günleri içerir.
 */

import { addDays, format, isSameDay } from "date-fns";
import { tr } from "date-fns/locale";

import {
    formatHijriDateShort,
    getHijriDate,
    getIslamicSpecialDay,
    getRamadanRange,
    isLailatulQadr
} from "./hijri-service";
import {
    getPrayerTimes,
    type CalculationMethodType
} from "./prayer-service";

/**
 * İmsakiye satırı veri yapısı.
 */
export interface ImsakiyeDay {
    /** Ramazan günü (1-30) */
    day: number;

    /** Miladi tarih objesi */
    date: Date;

    /** Formatlanmış Miladi tarih: "1 Mart 2026" */
    gregorianDate: string;

    /** Kısa Miladi tarih: "1 Mar" */
    gregorianDateShort: string;

    /** Hicri tarih: "1 Ramazan" */
    hijriDate: string;

    /** Hicri yıl */
    hijriYear: number;

    /** Namaz vakitleri */
    imsak: string;
    gunes: string;
    ogle: string;
    ikindi: string;
    aksam: string;  // İftar vakti
    yatsi: string;

    /** Bugün mü? */
    isToday: boolean;

    /** Kadir Gecesi mi? */
    isKadirNight: boolean;

    /** Ramazan ayında mı? */
    isRamadan: boolean;

    /** Özel dini gün ismi (Varsa) */
    specialDay: string | null;

    /** Dini gün mü? */
    isReligiousDay: boolean;
}

/**
 * İmsakiye listesi sonucu.
 */
export interface ImsakiyeResult {
    /** İmsakiye günleri listesi */
    days: ImsakiyeDay[];

    /** Konum bilgisi */
    location: {
        latitude: number;
        longitude: number;
        city?: string;
    };

    /** Ramazan başlangıç tarihi (Miladi) */
    ramadanStartDate: Date;

    /** Ramazan bitiş tarihi (Miladi) */
    ramadanEndDate: Date;

    /** Hicri yıl */
    hijriYear: number;

    /** Bugünün index'i (0-29), bugün Ramazan'da değilse -1 */
    todayIndex: number;
}

/**
 * Ramazan imsakiyesi oluşturur.
 * 
 * @param startDate - Ramazan başlangıç tarihi (Miladi)
 * @param latitude - Enlem
 * @param longitude - Boylam
 * @param days - Gün sayısı (varsayılan: ilgili Ramazan'ın uzunluğu)
 * @param method - Hesaplama metodu (varsayılan: turkey)
 * @param cityName - Şehir adı (opsiyonel)
 * @returns ImsakiyeResult
 */
export function generateImsakiye(
    startDate: Date,
    latitude: number,
    longitude: number,
    days: number = getRamadanRange(startDate).length,
    method: CalculationMethodType = "turkey",
    cityName?: string,
    today = new Date()
): ImsakiyeResult {
    const imsakiyeDays: ImsakiyeDay[] = [];
    let todayIndex = -1;

    // Hicri yılı al (başlangıç gününden)
    const hijriInfo = getHijriDate(startDate);
    const hijriYear = hijriInfo.year;

    for (let i = 0; i < days; i++) {
        const currentDate = addDays(startDate, i);
        const row = getImsakiyeDay(currentDate, latitude, longitude, method, today);
        if (row.isToday) todayIndex = i;
        imsakiyeDays.push({ ...row, day: i + 1 });
    }

    return {
        days: imsakiyeDays,
        location: {
            latitude,
            longitude,
            city: cityName,
        },
        ramadanStartDate: startDate,
        ramadanEndDate: addDays(startDate, days - 1),
        hijriYear,
        todayIndex,
    };
}

/**
 * Mevcut Ramazan için imsakiye oluşturur.
 * 
 * Hicri takvimi kullanarak Ramazan'ın 1. gününü otomatik bulur.
 * Şu an Ramazan'daysa geriye gider, değilse bir sonraki Ramazan'a ilerler.
 * 
 * @param latitude - Enlem
 * @param longitude - Boylam
 * @param method - Hesaplama metodu
 * @param cityName - Şehir adı
 * @returns ImsakiyeResult
 */
export function generateCurrentRamadanImsakiye(
    latitude: number,
    longitude: number,
    method: CalculationMethodType = "turkey",
    cityName?: string,
    date: Date = new Date()
): ImsakiyeResult {
    const { start, length } = getRamadanRange(date);
    return generateImsakiye(start, latitude, longitude, length, method, cityName, date);
}

/**
 * Belirtilen yıl ve ay için aylık namaz vakitleri listesi oluşturur.
 * 
 * @param year - Yıl (örn: 2026)
 * @param month - Ay (0-11 arası, 0=Ocak)
 * @param latitude - Enlem
 * @param longitude - Boylam
 * @param method - Hesaplama metodu
 * @param cityName - Şehir adı
 */
export function getMonthlyImsakiye(
    year: number,
    month: number,
    latitude: number,
    longitude: number,
    method: CalculationMethodType = "turkey",
    cityName?: string
): ImsakiyeResult {
    // Ayın ilk günü
    const startDate = new Date(year, month, 1);

    // Ayın kaç gün çektiğini bul
    // date-fns veya native yöntem kullanılabilir
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return generateImsakiye(startDate, latitude, longitude, daysInMonth, method, cityName);
}

/**
 * Belirli bir gün için detaylı imsakiye bilgisi döndürür.
 * 
 * @param date - Tarih
 * @param latitude - Enlem
 * @param longitude - Boylam
 * @param method - Hesaplama metodu
 * @returns Tek günlük imsakiye bilgisi
 */
export function getImsakiyeDay(
    date: Date,
    latitude: number,
    longitude: number,
    method: CalculationMethodType = "turkey",
    today = new Date()
): ImsakiyeDay {
    const hijri = getHijriDate(date);
    const specialDay = getIslamicSpecialDay(date);
    const prayerTimes = getPrayerTimes(date, latitude, longitude, method);

    return {
        day: hijri.day,
        date,
        gregorianDate: format(date, "d MMMM yyyy", { locale: tr }),
        gregorianDateShort: format(date, "d MMM", { locale: tr }),
        hijriDate: formatHijriDateShort(date),
        hijriYear: hijri.year,
        imsak: prayerTimes.imsak,
        gunes: prayerTimes.gunes,
        ogle: prayerTimes.ogle,
        ikindi: prayerTimes.ikindi,
        aksam: prayerTimes.aksam,
        yatsi: prayerTimes.yatsi,
        isToday: isSameDay(date, today),
        isKadirNight: isLailatulQadr(date),
        isRamadan: hijri.month === 9,
        specialDay,
        isReligiousDay: specialDay !== null,
    };
}
