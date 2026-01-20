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
    isLailatulQadr,
    isRamadan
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

    /** Kadir Gecesi mi? (27. gün) */
    isKadirNight: boolean;

    /** Ramazan ayında mı? */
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
 * @param days - Gün sayısı (varsayılan: 30)
 * @param method - Hesaplama metodu (varsayılan: turkey)
 * @param cityName - Şehir adı (opsiyonel)
 * @returns ImsakiyeResult
 */
export function generateImsakiye(
    startDate: Date,
    latitude: number,
    longitude: number,
    days: number = 30,
    method: CalculationMethodType = "turkey",
    cityName?: string
): ImsakiyeResult {
    const imsakiyeDays: ImsakiyeDay[] = [];
    const today = new Date();
    let todayIndex = -1;

    // Hicri yılı al (başlangıç gününden)
    const hijriInfo = getHijriDate(startDate);
    const hijriYear = hijriInfo.year;

    for (let i = 0; i < days; i++) {
        const currentDate = addDays(startDate, i);
        const hijri = getHijriDate(currentDate);
        const prayerTimes = getPrayerTimes(currentDate, latitude, longitude, method);

        const isCurrentDayToday = isSameDay(currentDate, today);
        if (isCurrentDayToday) {
            todayIndex = i;
        }

        // Kadir Gecesi kontrolü - Ramazan'ın 27. gecesi
        // 27. günün akşamı Kadir Gecesi'dir
        const kadirNight = hijri.month === 9 && hijri.day === 27;

        imsakiyeDays.push({
            day: i + 1,
            date: currentDate,
            gregorianDate: format(currentDate, "d MMMM yyyy", { locale: tr }),
            gregorianDateShort: format(currentDate, "d MMM", { locale: tr }),
            hijriDate: formatHijriDateShort(currentDate),
            hijriYear: hijri.year,
            imsak: prayerTimes.imsak,
            gunes: prayerTimes.gunes,
            ogle: prayerTimes.ogle,
            ikindi: prayerTimes.ikindi,
            aksam: prayerTimes.aksam,
            yatsi: prayerTimes.yatsi,
            isToday: isCurrentDayToday,
            isKadirNight: kadirNight,
            isRamadan: isRamadan(currentDate),
            specialDay: getIslamicSpecialDay(currentDate),
            isReligiousDay: getIslamicSpecialDay(currentDate) !== null,
        });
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
    cityName?: string
): ImsakiyeResult {
    const ramadanStartDate = findRamadanStart();

    // Ramazan 29 veya 30 gün sürer, 30 gün gösterelim
    return generateImsakiye(ramadanStartDate, latitude, longitude, 30, method, cityName);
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
 * Hicri takvimi kullanarak Ramazan'ın 1. gününü bulur.
 * Şu an Ramazan'daysa bu Ramazan'ın başlangıcını,
 * değilse bir sonraki Ramazan'ın başlangıcını döndürür.
 */
function findRamadanStart(): Date {
    const today = new Date();
    const hijriToday = getHijriDate(today);

    // Şu an Ramazan'dayız mı?
    if (hijriToday.month === 9) {
        // Ramazan'dayız, 1. güne geri git
        const daysBack = hijriToday.day - 1;
        return addDays(today, -daysBack);
    }

    // Ramazan'da değiliz, bir sonraki Ramazan'ın 1. gününü bul
    // İleriye doğru giderek Ramazan ayını (9. ay) arıyoruz
    let searchDate = today;
    let maxDays = 365; // Maksimum 1 yıl ileri bak

    while (maxDays > 0) {
        searchDate = addDays(searchDate, 1);
        const hijri = getHijriDate(searchDate);

        // Ramazan'ın 1. günü bulundu
        if (hijri.month === 9 && hijri.day === 1) {
            return searchDate;
        }

        maxDays--;
    }

    // Fallback: Bulunamazsa tahmini hesapla
    return addDays(today, 30);
}

/**
 * Bir sonraki Ramazan başlangıcını tahmin eder.
 * 
 * NOT: Bu yaklaşık bir hesaplamadır. Gerçek Ramazan başlangıcı
 * hilal gözlemine bağlıdır ve birkaç gün sapma olabilir.
 */
function estimateNextRamadanStart(today: Date, currentHijri: { month: number; day: number }): Date {
    // Her Hicri ay yaklaşık 29.5 gün
    const avgDaysPerMonth = 29.5;

    let monthsUntilRamadan: number;

    if (currentHijri.month < 9) {
        // Ramazan'dan önceyiz
        monthsUntilRamadan = 9 - currentHijri.month;
    } else {
        // Ramazan'dan sonrayız (ay >= 10)
        monthsUntilRamadan = (12 - currentHijri.month) + 9;
    }

    // Bu aydan kalan gün + kalan ayların toplam günü
    const daysRemainingInMonth = 30 - currentHijri.day;
    const totalDays = daysRemainingInMonth + ((monthsUntilRamadan - 1) * avgDaysPerMonth);

    return addDays(today, Math.round(totalDays));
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
    method: CalculationMethodType = "turkey"
): ImsakiyeDay {
    const today = new Date();
    const hijri = getHijriDate(date);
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
        isRamadan: isRamadan(date),
        specialDay: getIslamicSpecialDay(date),
        isReligiousDay: getIslamicSpecialDay(date) !== null,
    };
}
