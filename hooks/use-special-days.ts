/**
 * Özel Günler Hook'u
 * 
 * Yaklaşan özel günleri hesaplar ve bugün özel gün mü kontrol eder.
 */

import { SPECIAL_DAYS, type SpecialDay } from '@/contents/special-day-templates';
import { useMemo } from 'react';

// Hicri takvim için basit hesaplama (yaklaşık)
// Not: Gerçek uygulamada adhan kütüphanesi veya API kullanılabilir
const getApproximateHijriDate = (date: Date = new Date()): { month: number; day: number; year: number } => {
    // Hicri takvim başlangıcı: 16 Temmuz 622
    const hijriEpoch = new Date(622, 6, 16);
    const msPerDay = 24 * 60 * 60 * 1000;
    const daysSinceEpoch = Math.floor((date.getTime() - hijriEpoch.getTime()) / msPerDay);

    // Hicri yıl ortalama 354.36667 gün
    const hijriYear = Math.floor(daysSinceEpoch / 354.36667) + 1;
    const daysIntoYear = daysSinceEpoch % 354.36667;

    // Hicri aylar (29 veya 30 gün)
    const monthLengths = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];
    let hijriMonth = 1;
    let daysRemaining = daysIntoYear;

    for (let i = 0; i < 12; i++) {
        if (daysRemaining < monthLengths[i]) {
            hijriMonth = i + 1;
            break;
        }
        daysRemaining -= monthLengths[i];
    }

    const hijriDay = Math.floor(daysRemaining) + 1;

    return { month: hijriMonth, day: hijriDay, year: hijriYear };
};

// İki tarih arasındaki gün farkını hesapla
const getDaysUntil = (targetMonth: number, targetDay: number): number => {
    const today = getApproximateHijriDate();
    const currentDayOfYear = (today.month - 1) * 30 + today.day; // Yaklaşık
    const targetDayOfYear = (targetMonth - 1) * 30 + targetDay;

    let daysUntil = targetDayOfYear - currentDayOfYear;

    // Eğer geçmişse, gelecek yıla hesapla
    if (daysUntil < 0) {
        daysUntil += 354; // Hicri yıl
    }

    return daysUntil;
};

// Cuma'ya kaç gün kaldığını hesapla
const getDaysUntilFriday = (): number => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0=Pazar, 5=Cuma
    let daysUntil = 5 - dayOfWeek;
    if (daysUntil <= 0) daysUntil += 7;
    return daysUntil;
};

export interface SpecialDayWithCountdown extends SpecialDay {
    daysUntil: number;
    isToday: boolean;
    isThisWeek: boolean;
}

export function useSpecialDays() {
    const specialDaysWithCountdown = useMemo((): SpecialDayWithCountdown[] => {
        const today = getApproximateHijriDate();
        const todayWeekDay = new Date().getDay();

        return SPECIAL_DAYS.map(day => {
            let daysUntil = 0;
            let isToday = false;

            if (day.weekDay !== undefined) {
                // Haftalık (Cuma)
                if (todayWeekDay === day.weekDay) {
                    isToday = true;
                    daysUntil = 0;
                } else {
                    daysUntil = getDaysUntilFriday();
                }
            } else if (day.hijriMonth && day.hijriDay) {
                // Hicri takvime göre
                daysUntil = getDaysUntil(day.hijriMonth, day.hijriDay);
                isToday = today.month === day.hijriMonth && today.day === day.hijriDay;
            }

            return {
                ...day,
                daysUntil,
                isToday,
                isThisWeek: daysUntil <= 7 && daysUntil > 0
            };
        });
    }, []);

    // Bugün özel gün var mı?
    const todaySpecialDay = useMemo(() => {
        return specialDaysWithCountdown.find(day => day.isToday);
    }, [specialDaysWithCountdown]);

    // Yaklaşan günler (7 gün içinde)
    const upcomingDays = useMemo(() => {
        return specialDaysWithCountdown
            .filter(day => day.daysUntil > 0 && day.daysUntil <= 30)
            .sort((a, b) => a.daysUntil - b.daysUntil)
            .slice(0, 5);
    }, [specialDaysWithCountdown]);

    // En yakın özel gün
    const nextSpecialDay = useMemo(() => {
        const sorted = specialDaysWithCountdown
            .filter(day => day.daysUntil > 0)
            .sort((a, b) => a.daysUntil - b.daysUntil);
        return sorted[0] || null;
    }, [specialDaysWithCountdown]);

    // Kategoriye göre filtrele
    const getDaysByCategory = (category: SpecialDay['category']) => {
        return specialDaysWithCountdown.filter(day => day.category === category);
    };

    // ID ile bul
    const getDayById = (id: string) => {
        return specialDaysWithCountdown.find(day => day.id === id);
    };

    return {
        allDays: specialDaysWithCountdown,
        todaySpecialDay,
        upcomingDays,
        nextSpecialDay,
        getDaysByCategory,
        getDayById,
    };
}
