/**
 * Özel Günler Hook'u
 * 
 * Yaklaşan özel günleri hesaplar ve bugün özel gün mü kontrol eder.
 */

import { SPECIAL_DAYS, type SpecialDay } from '@/contents/special-day-templates';
import { useMemo } from 'react';

import { addDays } from 'date-fns';
import { getHijriDate } from '@/services/hijri-service';
import { useToday } from './use-clock';

export interface SpecialDayWithCountdown extends SpecialDay {
    daysUntil: number;
    isToday: boolean;
    isThisWeek: boolean;
}

export function useSpecialDays() {
    const today = useToday();
    const specialDaysWithCountdown = useMemo((): SpecialDayWithCountdown[] => {
        const upcoming = Array.from({ length: 366 }, (_, offset) => {
            const date = addDays(today, offset);
            return { ...getHijriDate(date), weekDay: date.getDay() };
        });

        return SPECIAL_DAYS.map(day => {
            const daysUntil = upcoming.findIndex(date => {
                if (day.hijriMonth && day.hijriMonth !== date.month) return false;
                if (day.weekDay !== undefined) {
                    return day.weekDay === date.weekDay && (!day.hijriMonth || date.day <= 7);
                }
                return day.hijriDay === date.day;
            });
            return {
                ...day,
                daysUntil,
                isToday: daysUntil === 0,
                isThisWeek: daysUntil > 0 && daysUntil <= 7,
            };
        });
    }, [today]);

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
