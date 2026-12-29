// Pass the four original UTF-8 "Text (with aya numbers)" downloads in this order:
// https://tanzil.net/download/ (Simple), https://tanzil.net/trans/
// (tr.transliteration, tr.yazir, tr.ates). Translation terms are non-commercial.
// Run with npx tsx scripts/import-quran.ts simple.txt transliteration.txt yazir.txt ates.txt
import { readFileSync, writeFileSync } from "node:fs";
import { SurahList } from "../contents/SurahList";

const [simple, transcription, yazir, ates] = process.argv.slice(2);

function readEdition(path: string, edition: string) {
    const lines = readFileSync(path, "utf8").split(/\r?\n/);
    const start = lines.findIndex(line => line.startsWith("#"));
    const notice = lines.slice(start).join("\n");
    if (!notice.includes(edition)) throw new Error(`Wrong edition in ${path}`);
    const rows = lines.slice(0, start).filter(Boolean);
    if (rows.length !== 6236) throw new Error(`Unexpected verse count in ${path}`);
    let index = 0;
    return {
        notice,
        next(surah: number, verse: number) {
            const prefix = `${surah}|${verse}|`;
            const row = rows[index++];
            if (!row.startsWith(prefix) || !row.slice(prefix.length).trim()) {
                throw new Error(`Missing or misaligned verse ${surah}:${verse} in ${path}`);
            }
            return row.slice(prefix.length);
        },
    };
}

const arabic = readEdition(simple, "Tanzil Quran Text (Simple,");
const reading = readEdition(transcription, "ID: tr.transliteration");
const elmalili = readEdition(yazir, "ID: tr.yazir");
const suleyman = readEdition(ates, "ID: tr.ates");
const chapters = SurahList.map(({ id, verse_count }) => {
    const verses = Array.from({ length: verse_count }, (_, index) => {
        const number = index + 1;
        return {
            number,
            text: arabic.next(id, number),
            transcription: reading.next(id, number),
            yazir: elmalili.next(id, number),
            ates: suleyman.next(id, number),
        };
    });
    return { id, verses };
});

const notices = [arabic, reading, elmalili, suleyman].map(source => source.notice);
const rows = chapters.map(({ id, verses }) => {
    const lines = verses.map(verse => JSON.stringify(verse));
    return `  {"id":${id},"verses":[\n    ${lines.join(",\n    ")}\n  ]}`;
});
writeFileSync("contents/quran.json", `{
  "notices": ${JSON.stringify(notices)},
  "chapters": [
${rows.join(",\n")}
  ]
}
`);

// A shared import from two routes puts the entire Quran in every web page's startup bundle.
const daily = [
    [94, 5], [2, 152], [2, 153], [2, 186], [2, 201], [3, 8],
    [3, 139], [5, 8], [7, 56], [7, 199], [9, 119], [11, 115],
    [13, 28], [14, 41], [16, 90], [17, 24], [17, 53], [18, 10],
    [19, 96], [21, 107], [23, 118], [25, 74], [28, 77], [29, 69],
    [33, 41], [39, 53], [40, 60], [49, 10], [55, 60], [93, 11],
].map(([id, number]) => {
    const { text, yazir } = chapters[id - 1].verses[number - 1];
    return { id, number, text, translation: yazir };
});
const selection = { notices: [arabic.notice, elmalili.notice], daily };
writeFileSync("contents/daily-verses.json", JSON.stringify(selection, null, 2) + "\n");
