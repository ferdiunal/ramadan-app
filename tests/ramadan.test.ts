import { strict as assert } from "node:assert";
import { test } from "node:test";
import { addDays, format, parseISO } from "date-fns";
import { getHijriDate, getIslamicSpecialDay, getRamadanRange, getRamadanStatus } from "../services/hijri-service";
import { generateCurrentRamadanImsakiye, generateImsakiye, getMonthlyImsakiye } from "../services/imsakiye-service";
import { getPrayerTimesRaw } from "../services/prayer-service";
import { getRamadanTimer } from "../services/ramadan-countdown";
import { getPrayerReminders } from "../services/prayer-reminders";

const istanbul = [41.0082, 28.9784] as const;

for (const [day, hijri, specialDay] of [
    ["02-07", "30 Şaban", null],
    ["02-08", "1 Ramazan", "Ramazan Başlangıcı"],
    ["03-05", "26 Ramazan", "Kadir Gecesi"],
    ["03-06", "27 Ramazan", null],
    ["03-08", "29 Ramazan", "Arefe"],
    ["03-09", "1 Şevval", "Ramazan Bayramı 1. Gün"],
    ["03-10", "2 Şevval", "Ramazan Bayramı 2. Gün"],
    ["03-11", "3 Şevval", "Ramazan Bayramı 3. Gün"],
    ["03-12", "4 Şevval", null],
    ["05-16", "10 Zilhicce", "Kurban Bayramı 1. Gün"],
] as const) {
    test(`Diyanet 2027-${day} • ${hijri}`, () => {
        const date = parseISO(`2027-${day}T23:59:59`);
        assert.equal(getHijriDate(date).formatted, hijri + " 1448");
        assert.equal(getIslamicSpecialDay(date), specialDay);
    });
}

test("imsakiye contains all 29 consecutive fasts across both months", () => {
    const date = parseISO("2027-03-05T20:01");
    const result = generateCurrentRamadanImsakiye(...istanbul, "turkey", "İstanbul", date);
    assert.equal(result.todayIndex, 25);
    assert.equal(result.days.length, 29);
    assert.equal(generateImsakiye(result.ramadanStartDate, ...istanbul).days.length, 29);
    const monthly = [1, 2].flatMap(month => getMonthlyImsakiye(2027, month, ...istanbul).days);
    const fasts = monthly.filter(day => day.isRamadan);
    assert.equal(fasts.length, 29);
    result.days.forEach((day, i) => {
        assert.equal(day.day, i + 1);
        assert.equal(day.gregorianDate, fasts[i].gregorianDate);
        assert.equal(day.isKadirNight, i === 25);
        const times = [day.imsak, day.gunes, day.ogle, day.ikindi, day.aksam, day.yatsi];
        times.forEach(time => assert.match(time, /^\d\d:\d\d$/));
        assert.deepEqual(times, [...times].sort());
    });
});

test("countdown uses calendar days and rolls to 1449 after arefe", () => {
    assert.equal(getRamadanStatus(parseISO("2027-02-07T23:59")).daysUntilRamadan, 1);
    assert.equal(getRamadanStatus(parseISO("2027-03-08")).daysUntilEid, 1);
    assert.equal(format(getRamadanRange(parseISO("2027-03-09")).start, "yyyy-MM-dd"), "2028-01-28");
    assert.equal(getRamadanRange(parseISO("2026-12-28")).length, 29);
});

test("exact imsak, iftar, next-day imsak and last iftar boundaries", () => {
    for (const day of ["2027-02-07", "2027-02-08", "2027-03-08"]) {
        const date = parseISO(day);
        const today = getPrayerTimesRaw(date, ...istanbul);
        const tomorrow = getPrayerTimesRaw(addDays(date, 1), ...istanbul);
        const at = (time: Date) => getRamadanTimer(time, getRamadanStatus(time), today, tomorrow);
        if (day !== "2027-02-07") {
            assert.equal(at(new Date(+today.fajr - 1)).time, "00:01");
            assert.equal(at(today.fajr).title, "İFTARA");
            assert.equal(at(new Date(+today.maghrib - 1)).time, "00:01");
        }
        assert.equal(at(today.maghrib).title, day === "2027-03-08" ? "RAMAZAN BAYRAMI" : "İMSAKA");
    }
});

test("prayer reminders skip disabled and past times, apply offsets and roll over", () => {
    const now = parseISO("2027-02-08T12:00");
    const reminders = getPrayerReminders(now, ...istanbul, [
        { id: "imsak", label: "İmsak", offset: 15, sound: "standard", enabled: true, vibration: true },
        { id: "aksam", label: "Akşam", offset: 0, sound: "silent", enabled: false, vibration: false },
    ]);
    assert.equal(reminders.length, 9);
    assert.equal(+reminders[0].date, +getPrayerTimesRaw(addDays(now, 1), ...istanbul).fajr - 15 * 60000);
});

test("reminder IDs survive edits, but revisions track location, delivery mode and preferences", () => {
    const now = parseISO("2027-02-28T12:00");
    const setting = { id: "aksam", label: "Akşam", offset: 0, sound: "standard", enabled: true, vibration: true } as const;
    const initial = getPrayerReminders(now, ...istanbul, [setting]);
    assert.equal(new Set(initial.map(item => item.identifier)).size, 10);
    assert.equal(initial[1].identifier, "prayer-aksam-2027-03-01");
    assert.deepEqual(getPrayerReminders(addDays(now, 1), ...istanbul, [setting])[0], initial[1]);
    for (const updated of [
        getPrayerReminders(now, 39.9334, 32.8597, [setting]),
        getPrayerReminders(now, ...istanbul, [setting], true),
        getPrayerReminders(now, ...istanbul, [{ ...setting, offset: 15 }]),
        getPrayerReminders(now, ...istanbul, [{ ...setting, sound: "silent" }]),
        getPrayerReminders(now, ...istanbul, [{ ...setting, vibration: false }]),
    ]) {
        assert.equal(updated[0].identifier, initial[0].identifier);
        assert.notEqual(updated[0].revision, initial[0].revision);
    }
});
