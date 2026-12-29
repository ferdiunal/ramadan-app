import { differenceInCalendarDays } from "date-fns";
import { SurahList } from "../contents/SurahList";
import { daily } from "../contents/daily-verses.json";

export function getDailyVerse(day: number) {
    // Start the cycle with İnşirah 5 on the first day of Ramadan 2027.
    const offset = differenceInCalendarDays(day, new Date(2027, 1, 8));
    const count = daily.length;
    const { id, number, text, translation } = daily[((offset % count) + count) % count];
    return { text, translation, source: `${SurahList[id - 1].name} Suresi, ${number}` };
}
