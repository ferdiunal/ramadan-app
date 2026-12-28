import { addDays, differenceInCalendarDays, parseISO, startOfDay } from "date-fns";

// Diyanet ay başlangıçları, 1 Muharrem 1448'den itibaren. Son tarih üst sınırdır.
// https://vakithesaplama.diyanet.gov.tr/dinigunler.php?yil=2026
// https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=154 (2027)
// https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=185 (2028)
const monthStarts = [
    "2026-06-16", "2026-07-15", "2026-08-14", "2026-09-12", "2026-10-12", "2026-11-10",
    "2026-12-10", "2027-01-09", "2027-02-08", "2027-03-09", "2027-04-08", "2027-05-07",
    "2027-06-06", "2027-07-05", "2027-08-03", "2027-09-02", "2027-10-01", "2027-10-31",
    "2027-11-29", "2027-12-29", "2028-01-28", "2028-02-26", "2028-03-27", "2028-04-26",
    "2028-05-25",
].map(value => parseISO(value));

const fallback = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    day: "numeric", month: "numeric", year: "numeric",
});

// Hicri ay isimleri (Türkçe)
const HIJRI_MONTHS_TR: Record<number, string> = {
    1: "Muharrem",
    2: "Safer",
    3: "Rebiülevvel",
    4: "Rebiülahir",
    5: "Cemaziyelevvel",
    6: "Cemaziyelahir",
    7: "Recep",
    8: "Şaban",
    9: "Ramazan",
    10: "Şevval",
    11: "Zilkade",
    12: "Zilhicce",
};

export interface HijriDate {
    day: number;
    month: number;
    monthName: string;
    year: number;
    formatted: string; // "1 Ramazan 1447"
}

export interface RamadanStatus {
    isRamadan: boolean;
    currentDay?: number;        // Ramazan'ın kaçıncı günü (1-30)
    daysUntilRamadan?: number;  // Ramazan'a kalan gün sayısı
    daysUntilEid?: number;      // Bayrama kalan gün sayısı
    ramadanStartDate?: Date;    // Ramazan başlangıç tarihi (Miladi)
    ramadanEndDate?: Date;      // Ramazan bitiş tarihi (Miladi)
}

export function getHijriDate(date: Date): HijriDate {
    const index = monthStarts.findIndex(start => start > date) - 1;
    let year: number;
    let month: number;
    let day: number;
    if (index >= 0) {
        year = 1448 + Math.floor(index / 12);
        month = index % 12 + 1;
        day = differenceInCalendarDays(date, monthStarts[index]) + 1;
    } else {
        const parts = fallback.formatToParts(date);
        const number = (type: string) => Number(parts.find(part => part.type === type)?.value);
        year = number("year");
        month = number("month");
        day = number("day");
    }

    const monthName = HIJRI_MONTHS_TR[month] || `Ay ${month}`;

    return {
        day,
        month,
        monthName,
        year,
        formatted: `${day} ${monthName} ${year}`,
    };
}

/**
 * Verilen tarihin Ramazan ayı içinde olup olmadığını kontrol eder.
 * Ramazan, Hicri takvimin 9. ayıdır.
 * 
 * @param date - Kontrol edilecek Miladi tarih
 * @returns Ramazan ayında mı?
 */
export function isRamadan(date: Date): boolean {
    const hijri = getHijriDate(date);
    return hijri.month === 9; // Ramazan = 9. ay
}

/** Mevcut veya sıradaki Ramazan'ın ilk ve son oruç günü. */
export function getRamadanRange(date: Date) {
    const today = startOfDay(date);
    const hijri = getHijriDate(today);
    let start = today;
    if (hijri.month === 9) {
        start = addDays(today, 1 - hijri.day);
    } else {
        const next = monthStarts.find((value, index) => index % 12 === 8 && value > today);
        if (next && differenceInCalendarDays(next, today) <= 355) {
            start = next;
        } else {
            // Diyanet tablosu dışında cihaz takviminde bir sonraki Ramazan'ı bul.
            for (let offset = 1; offset <= 355; offset++) {
                start = addDays(today, offset);
                if (isRamadan(start)) break;
            }
            if (!isRamadan(start)) throw new Error("Hicri takvim desteklenmiyor");
        }
    }
    const length = isRamadan(addDays(start, 29)) ? 30 : 29;
    return { start, end: addDays(start, length - 1), length };
}

export function getRamadanStatus(date: Date = new Date()): RamadanStatus {
    const { start, end } = getRamadanRange(date);
    const dates = { ramadanStartDate: start, ramadanEndDate: end };
    const daysUntilRamadan = differenceInCalendarDays(start, date);
    if (daysUntilRamadan > 0) {
        return { ...dates, isRamadan: false, daysUntilRamadan };
    }
    return {
        ...dates,
        isRamadan: true,
        currentDay: 1 - daysUntilRamadan,
        daysUntilEid: differenceInCalendarDays(end, date) + 1,
    };
}

// 27. gece, 26 Ramazan akşamı başlar.
export function isLailatulQadr(date: Date): boolean {
    const hijri = getHijriDate(date);
    return hijri.month === 9 && hijri.day === 26;
}

/**
 * Formatlanmış Hicri tarih string'i döndürür.
 * 
 * @param date - Miladi tarih
 * @returns "14 Ramazan 1447" formatında string
 */
export function formatHijriDate(date: Date): string {
    const hijri = getHijriDate(date);
    return hijri.formatted;
}

/**
 * Kısa format Hicri tarih (sadece gün ve ay).
 * İmsakiye listesi için kullanışlı.
 * 
 * @param date - Miladi tarih
 * @returns "14 Ramazan" formatında string
 */
export function formatHijriDateShort(date: Date): string {
    const hijri = getHijriDate(date);
    return `${hijri.day} ${hijri.monthName}`;
}

/**
 * Belirtilen tarihin dini bir gün olup olmadığını kontrol eder.
 * 
 * @param date - Miladi tarih
 * @returns Özel gün ismi veya null
 */
export function getIslamicSpecialDay(date: Date): string | null {
    const hijri = getHijriDate(date);
    const { day, month } = hijri;

    // Hicri Yılbaşı (1 Muharrem)
    if (month === 1 && day === 1) return "Hicri Yılbaşı";

    // Aşure Günü (10 Muharrem)
    if (month === 1 && day === 10) return "Aşure Günü";

    // Mevlid Kandili (11 Rebiülevvel)
    if (month === 3 && day === 11) return "Mevlid Kandili";

    // Üç Aylar Başlangıcı (1 Recep)
    if (month === 7 && day === 1) return "Üç Aylar Başlangıcı";

    // Regaip Kandili (Recep ayının ilk Perşembesi)
    // Not: Cuma gecesi idrak edilir, Perşembe günü kandildir.
    if (month === 7) {
        const dayOfWeek = date.getDay(); // 0=Pazar, 4=Perşembe
        if (dayOfWeek === 4 && day <= 7) {
            return "Regaip Kandili";
        }
    }

    // Miraç Kandili (26 Recep)
    if (month === 7 && day === 26) return "Miraç Kandili";

    // Berat Kandili (14 Şaban)
    if (month === 8 && day === 14) return "Berat Kandili";

    // Ramazan Başlangıcı (1 Ramazan)
    if (month === 9 && day === 1) return "Ramazan Başlangıcı";

    if (isLailatulQadr(date)) return "Kadir Gecesi";

    // Ramazan Arefesi (Şevval'den önceki gün)
    if (month === 9) {
        // Bir sonraki gün 10. ay (Şevval) ise bugün Arefedir
        const tomorrow = new Date(date);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const nextHijri = getHijriDate(tomorrow);

        if (nextHijri.month === 10) {
            return "Arefe";
        }
    }

    // Ramazan Bayramı (1-3 Şevval)
    if (month === 10) {
        if (day === 1) return "Ramazan Bayramı 1. Gün";
        if (day === 2) return "Ramazan Bayramı 2. Gün";
        if (day === 3) return "Ramazan Bayramı 3. Gün";
    }

    // Kurban Bayramı Arefesi (9 Zilhicce)
    if (month === 12 && day === 9) return "Arefe";

    // Kurban Bayramı (10-13 Zilhicce)
    if (month === 12) {
        if (day === 10) return "Kurban Bayramı 1. Gün";
        if (day === 11) return "Kurban Bayramı 2. Gün";
        if (day === 12) return "Kurban Bayramı 3. Gün";
        if (day === 13) return "Kurban Bayramı 4. Gün";
    }

    return null;
}
