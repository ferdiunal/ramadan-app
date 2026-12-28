import { test, expect } from "./fixtures";

for (const [day, time, title, hijri] of [
    ["02-07", "11:00", "RAMAZAN’A", "30 Şaban"],
    ["02-07", "21:00", "İMSAKA", "30 Şaban"],
    ["02-08", "03:00", "İMSAKA", "1 Ramazan"],
    ["02-08", "12:00", "İFTARA", "1 Ramazan"],
    ["02-08", "21:00", "İMSAKA", "1 Ramazan"],
    ["03-05", "12:00", "İFTARA", "26 Ramazan"],
    ["03-08", "12:00", "İFTARA", "29 Ramazan"],
    ["03-08", "22:00", "RAMAZAN BAYRAMI", "29 Ramazan"],
    ["03-09", "12:00", "RAMAZAN’A", "1 Şevval"],
    ["03-10", "12:00", "RAMAZAN’A", "2 Şevval"],
    ["03-11", "12:00", "RAMAZAN’A", "3 Şevval"],
    ["03-12", "12:00", "RAMAZAN’A", "4 Şevval"],
]) {
    test(`2027-${day} ${time} • ${title}`, async ({ page }) => {
        await page.clock.setFixedTime(new Date(`2027-${day}T${time}:00+03:00`));
        await page.goto("/home");
        await expect(page.getByTestId("ramadan-timer")).toContainText(title);
        await expect(page.getByText(hijri + " 1448", { exact: true })).toBeVisible();
        if (day === "03-05") await expect(page.getByText(/Kadir Geceniz/)).toBeVisible();
        if (day === "03-08") await expect(page.getByText(/Arefe/)).toBeVisible();
        if (hijri.endsWith("Şevval")) {
            await expect(page.getByText(/Ramazan Bayramınız/)).toHaveCount(day === "03-12" ? 0 : 1);
        }
    });
}

test("midnight refreshes the day without restarting the app", async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByText("1 Ramazan 1448")).toBeVisible();
    await page.clock.setFixedTime(new Date("2027-02-09T00:00:01+03:00"));
    await expect(page.getByText("2 Ramazan 1448")).toBeVisible();
    await expect(page.getByTestId("ramadan-timer")).toContainText("İMSAKA");
});

test("month navigation and the full cross-month imsakiye", async ({ page }) => {
    await page.goto("/home");
    await page.getByLabel("Takvim").click();
    await expect(page.getByText("Şubat 2027", { exact: true })).toBeVisible();
    await page.getByLabel("Sonraki ay").click();
    await expect(page.getByText("Mart 2027", { exact: true })).toBeVisible();
    await page.getByLabel("Önceki ay").click();
    await page.getByText("Ramazan imsakiyesi").click();
    await expect(page.getByText("Ramazan 1448", { exact: true })).toBeVisible();
    await expect(page.getByTestId("day-2-8")).toBeVisible();
    await page.getByTestId("day-2-8").hover();
    await page.mouse.wheel(0, 3500);
    await expect(page.getByTestId("day-3-5")).toContainText("Kadir Gecesi");
    await expect(page.getByTestId("day-3-8")).toContainText("Arefe");
    await expect(page.getByTestId("day-3-9")).toHaveCount(0);
    await page.getByText("Aylık takvim").click();
    await expect(page.getByText("Şubat 2027", { exact: true })).toBeVisible();
});

test("after Eid the upcoming imsakiye starts in January 2028", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-03-12T12:00:00+03:00"));
    await page.goto("/calendar");
    await page.getByText("Ramazan imsakiyesi").click();
    await expect(page.getByText("Ramazan 1449", { exact: true })).toBeVisible();
    await expect(page.getByTestId("day-1-28")).toContainText("Ramazan Başlangıcı");
    await page.getByText("BUGÜN").click();
    await expect(page.getByText("Mart 2027", { exact: true })).toBeVisible();
});

test("six daily prayer times match the selected calendar row", async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByText("Namaz Vakitleri")).toBeVisible();
    const times = await page.getByTestId("prayer-times").getByText(/^\d\d:\d\d$/).allTextContents();
    expect(times).toHaveLength(6);
    await page.getByText("Tümünü Gör").click();
    const row = page.getByTestId("day-2-8");
    for (const time of times) await expect(row).toContainText(time);
});
