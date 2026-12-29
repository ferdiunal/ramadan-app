import assert from "node:assert/strict";
import test from "node:test";
import { chapters } from "../contents/quran.json";
import { SurahList } from "../contents/SurahList";
import { daily } from "../contents/daily-verses.json";
import { getDailyVerse } from "../services/daily-verse";
import { getSurah } from "../services/quran";

test("all 114 surahs match the catalog and have two translations and a reading per verse", () => {
    assert.equal(chapters.length, 114);
    assert.equal(SurahList.length, 114);
    let total = 0;
    for (const [index, chapter] of chapters.entries()) {
        assert.equal(chapter.id, index + 1);
        const surah = getSurah(String(chapter.id));
        assert.ok(surah);
        assert.equal(surah.id, chapter.id);
        assert.equal(surah.verses.length, surah.verse_count);
        for (const [offset, verse] of surah.verses.entries()) {
            assert.equal(verse.number, offset + 1);
            assert.match(verse.text, /\p{Script=Arabic}/u);
            for (const text of [verse.transcription, verse.yazir, verse.ates]) {
                assert.match(text, /\p{Script=Latin}/u);
            }
            total++;
        }
    }
    assert.equal(total, 6236);
});

test("invalid links do not silently open another surah", () => {
    for (const id of ["", "0", "-1", "1abc", "115", "1.5", ["1", "2"], undefined]) {
        assert.equal(getSurah(id), undefined);
    }
});

test("daily selection follows local calendar days across the Ramadan boundary", () => {
    for (const { id, number, text, translation } of daily) {
        const verse = chapters[id - 1].verses[number - 1];
        assert.equal(verse.text, text);
        assert.equal(verse.yazir, translation);
    }
    const sources = new Set<string>();
    for (let day = 7; day < 37; day++) {
        const verse = getDailyVerse(new Date(2027, 1, day).getTime());
        assert.deepEqual(verse, getDailyVerse(new Date(2027, 1, day, 23, 59).getTime()));
        sources.add(verse.source);
    }
    assert.equal(sources.size, 30);
});
