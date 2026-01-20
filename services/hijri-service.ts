/**
 * Hijri (İslami) Takvim Servisi
 * 
 * Bu servis Intl.DateTimeFormat API'sini kullanarak Miladi tarihlerini
 * Hicri (İslami) takvime çevirir. "islamic-umalqura" takvimi kullanılır
 * çünkü bu Suudi Arabistan'da resmi olarak kullanılan ve en yaygın
 * kabul gören Hicri takvimdir.
 */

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

/**
 * Intl.DateTimeFormat kullanarak Hicri tarih bilgisini çıkarır.
 * 
 * @param date - Miladi tarih
 * @returns Hicri tarih bileşenleri
 */
export function getHijriDate(date: Date): HijriDate {
    // islamic-umalqura takvimi ile tarih formatla
    // Bu takvim Suudi Arabistan resmi takvimi ve en yaygın kullanılan Hicri takvimdir
    const formatter = new Intl.DateTimeFormat("tr-u-ca-islamic-umalqura", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
    });

    const parts = formatter.formatToParts(date);

    let day = 1;
    let month = 1;
    let year = 1445;

    for (const part of parts) {
        if (part.type === "day") {
            day = parseInt(part.value, 10);
        } else if (part.type === "month") {
            month = parseInt(part.value, 10);
        } else if (part.type === "year") {
            year = parseInt(part.value, 10);
        }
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

/**
 * Ramazan durumu ve sayaç bilgisi döndürür.
 * - Ramazan ayındaysa: Kaçıncı gün olduğu
 * - Ramazan ayında değilse: Ramazan'a kalan gün sayısı
 * 
 * @param date - Kontrol edilecek tarih
 * @returns RamadanStatus
 */
export function getRamadanStatus(date: Date = new Date()): RamadanStatus {
    const hijri = getHijriDate(date);

    // Ramazan ayındaysak
    if (hijri.month === 9) {
        // Bayrama kalan gün (Ramazan 30 gün kabul edilir)
        const daysUntilEid = 30 - hijri.day + 1;

        return {
            isRamadan: true,
            currentDay: hijri.day,
            daysUntilEid,
        };
    }

    // Ramazan ayında değilsek, Ramazan'a kalan gün hesapla
    // Bu hesaplama yaklaşık bir değerdir
    const daysUntilRamadan = calculateDaysUntilRamadan(date, hijri);
    const ramadanStartDate = estimateRamadanStartDate(date, hijri);

    return {
        isRamadan: false,
        daysUntilRamadan,
        ramadanStartDate,
    };
}

/**
 * Ramazan'a kalan gün sayısını hesaplar.
 * 
 * Her Hicri ay yaklaşık 29.5 gün olduğundan, bu hesaplama yaklaşık bir değerdir.
 * Gerçek Ramazan başlangıcı hilal gözlemine bağlıdır.
 */
function calculateDaysUntilRamadan(date: Date, hijri: HijriDate): number {
    const currentMonth = hijri.month;
    const currentDay = hijri.day;

    // Ramazan = 9. ay
    // Eğer Ramazan'dan sonraysak (ay > 9), gelecek yılın Ramazan'ına bak
    if (currentMonth >= 9) {
        // 12 - currentMonth + 9 = Ramazan'a kalan ay sayısı
        const monthsRemaining = (12 - currentMonth) + 9;
        const daysInCurrentMonth = 30 - currentDay; // Mevcut aydan kalan gün
        return daysInCurrentMonth + (monthsRemaining - 1) * 30; // Yaklaşık
    } else {
        // Ramazan'dan önceyiz
        const monthsRemaining = 9 - currentMonth;
        const daysInCurrentMonth = 30 - currentDay;
        return daysInCurrentMonth + (monthsRemaining - 1) * 30;
    }
}

/**
 * Ramazan başlangıç tarihini tahmin eder (Miladi).
 */
function estimateRamadanStartDate(date: Date, hijri: HijriDate): Date {
    const daysUntilRamadan = calculateDaysUntilRamadan(date, hijri);
    const ramadanStart = new Date(date);
    ramadanStart.setDate(ramadanStart.getDate() + daysUntilRamadan);
    return ramadanStart;
}

/**
 * Kadir Gecesi kontrolü yapar.
 * 
 * Kadir Gecesi, Ramazan'ın son 10 gününün tek gecelerinde aranır.
 * Geleneksel olarak 27. gece kabul edilir.
 * 
 * @param date - Kontrol edilecek tarih
 * @returns Kadir Gecesi mi?
 */
export function isLailatulQadr(date: Date): boolean {
    const hijri = getHijriDate(date);

    // Ramazan ayının 27. gecesi (26. günün akşamı - 27. günün gecesi)
    // İslami takvimde gece önceki güne aittir, bu yüzden 27. gün kontrolü yapıyoruz
    return hijri.month === 9 && hijri.day === 27;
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

    // Mevlid Kandili (12 Rebiülevvel)
    if (month === 3 && day === 12) return "Mevlid Kandili";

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

    // Miraç Kandili (27 Recep)
    if (month === 7 && day === 27) return "Miraç Kandili";

    // Berat Kandili (15 Şaban)
    if (month === 8 && day === 15) return "Berat Kandili";

    // Ramazan Başlangıcı (1 Ramazan)
    if (month === 9 && day === 1) return "Ramazan Başlangıcı";

    // Kadir Gecesi (27 Ramazan)
    if (month === 9 && day === 27) return "Kadir Gecesi";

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
