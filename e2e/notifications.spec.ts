import { test, expect } from "./fixtures";

for (const path of ["/notification-detail", "/notification-detail?id=invalid"]) {
    test(`invalid reminder link returns to settings • ${path}`, async ({ page }) => {
        await page.goto(path);
        await expect(page).toHaveURL(/\/notifications$/);
        await expect(page.getByTestId(/^setting-/)).toHaveCount(6);
    });
}

test("direct reminder link uses saved prayer name and returns to settings on save", async ({ page }) => {
    await page.goto("/notification-detail?id=aksam&label=Yatsı");
    await expect(page.getByText("Akşam Ayarları", { exact: true })).toBeVisible();
    await page.getByText("15 dk önce").click();
    await page.getByText("Kaydet", { exact: true }).click();
    await expect(page.getByTestId("setting-aksam")).toContainText("15 dk önce");
    await page.reload();
    await expect(page.getByTestId("setting-aksam")).toContainText("15 dk önce");
    await expect(page.getByTestId("setting-yatsi")).toContainText("30 dk önce");
});

for (const allowed of [false, true]) {
    test(`test notification • permission ${allowed ? "granted" : "denied"}`, async ({ page, context }) => {
        await context.grantPermissions(allowed ? ["notifications"] : []);
        await page.goto("/notifications");
        await page.getByText("Test Bildirimi Gönder").click();
        await expect(page.getByText(allowed ? "Test bildirimi gönderildi" : "Bildirim izni gerekli")).toBeVisible();
    });
}

test("notification detail, switch and persisted offset and sound", async ({ page }) => {
    await page.goto("/profile");
    await page.getByText("Bildirim Ayarları").click();
    const imsak = page.getByTestId("setting-imsak");
    await imsak.getByLabel("İmsak ayarları").click();
    await page.getByText("45 dk önce").click();
    await page.getByLabel("Titreşim", { exact: true }).click();
    await page.getByText("Sessiz", { exact: true }).filter({ visible: true }).click();
    await page.getByText("Kaydet", { exact: true }).click();
    await expect(imsak).toContainText("45 dk önce");
    const toggle = imsak.locator("input");
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await page.reload();
    await expect(imsak).toContainText("45 dk önce");
    await expect(imsak).toContainText("Sessiz");
    await expect(toggle).not.toBeChecked();
    await imsak.getByLabel("İmsak zamanlaması").click();
    await expect(page.getByLabel("Titreşim", { exact: true })).not.toBeChecked();
});

test("global sound applies to all six prayers and survives restart", async ({ page }) => {
    await page.goto("/notifications");
    const rows = page.getByTestId(/^setting-/);
    await page.getByText("Sessiz", { exact: true }).click();
    await expect(rows.filter({ hasText: "Sessiz" })).toHaveCount(6);
    await page.reload();
    await expect(rows.filter({ hasText: "Sessiz" })).toHaveCount(6);
    await page.getByText("Standart", { exact: true }).click();
    await expect(rows.filter({ hasText: "Standart" })).toHaveCount(6);
});
