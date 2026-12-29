import { SurahList } from "../contents/SurahList";
import { chapters } from "../contents/quran.json";

const surahs = SurahList.map((surah, index) => ({ ...surah, verses: chapters[index].verses }));
export type Surah = typeof surahs[number];

export function getSurah(id: string | string[] | undefined) {
    if (typeof id !== "string" || !/^[1-9]\d{0,2}$/.test(id)) return;
    return surahs[Number(id) - 1];
}
