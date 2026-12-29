import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Authors } from "@/contents/Authors";
import type { Surah } from "@/services/quran";

type Translation = { id: number; name: string; texts: string[] };

const legacyAuthors = Authors.filter(author =>
    author.language === "tr" && author.id !== 14 && author.id !== 27
);

// Older versions cached the full Açık Kuran response for each author and surah.
function readCachedTexts(raw: string, surah: Surah, authorId: number): string[] | undefined {
    try {
        const data = JSON.parse(raw)?.data;
        if (data?.id !== undefined && data.id !== surah.id) return;
        if (!Array.isArray(data?.verses) || data.verses.length !== surah.verse_count) return;
        const texts = [];
        for (const [index, verse] of data.verses.entries()) {
            if (verse?.verse_number !== index + 1) return;
            if (verse.surah_id !== undefined && verse.surah_id !== surah.id) return;
            const author = verse.translation?.author;
            if (author?.id !== undefined && author.id !== authorId) return;
            const text = verse.translation?.text;
            if (typeof text !== "string" || !text.trim()) return;
            texts.push(text);
        }
        return texts;
    } catch {
        return;
    }
}

export function useSurahTranslations(surah: Surah) {
    const [cached, setCached] = useState<Translation[]>([]);
    useEffect(() => {
        let active = true;
        const keys = legacyAuthors.map(author => `@surah_${surah.id}_author_${author.id}`);
        AsyncStorage.multiGet(keys).then(entries => {
            if (!active) return;
            const translations: Translation[] = [];
            entries.forEach(([, raw], index) => {
                if (!raw) return;
                const { id, name } = legacyAuthors[index];
                const texts = readCachedTexts(raw, surah, id);
                if (texts) translations.push({ id, name, texts });
            });
            if (translations.length) setCached(translations);
        }).catch(() => { /* Bundled translations are always available. */ });
        return () => { active = false; };
    }, [surah]);

    return [
        { id: 14, name: "Elmalılı Hamdi Yazır", texts: surah.verses.map(verse => verse.yazir) },
        { id: 27, name: "Süleyman Ateş", texts: surah.verses.map(verse => verse.ates) },
        ...cached,
    ];
}
