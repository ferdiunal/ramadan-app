import { test, expect } from "./fixtures";

test("offline launch, skip, and return with local completion", async ({ page }) => {
    const login = page.waitForRequest(/identitytoolkit.*signUp/);
    await page.goto("/");
    await login;
    await page.getByText("Atla").click();
    await expect(page.getByText("Namaz Vakitleri")).toBeVisible();
    await page.goto("/");
    await expect(page.getByTestId("ramadan-timer")).toBeVisible();
});

test("all onboarding pages and dietary preferences survive offline edits", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Sonraki").click();
    await page.getByText("Sonraki").click();
    await page.getByText("Başlayalım").click();
    await page.getByText("Vegan", { exact: true }).click();
    await page.getByText("Yumurta").click();
    await page.getByText("Tercihleri Kaydet").click();
    await page.getByLabel("Profil", { exact: true }).click();
    await page.getByText("Beslenme Tercihleri").click();
    const selected = page.locator('[aria-selected="true"]');
    await expect(selected.filter({ hasText: "Vegan" })).toBeVisible();
    await expect(selected.filter({ hasText: "Yumurta" })).toBeVisible();
    await page.getByText("Glutensiz", { exact: true }).click();
    await page.getByText("Yumurta").click();
    await page.getByText("Tercihleri Kaydet").click();
    await page.getByText("Beslenme Tercihleri").click();
    await expect(selected.filter({ hasText: "Glutensiz" })).toBeVisible();
    await expect(selected.filter({ hasText: "Yumurta" })).toHaveCount(0);
});

test("location updates prayer times and persists through reload", async ({ page, context }) => {
    await context.setGeolocation({ latitude: 39.9334, longitude: 32.8597 });
    await context.grantPermissions(["geolocation"]);
    await page.goto("/home");
    const location = page.getByLabel("Konumu güncelle");
    await expect(location).toContainText("İSTANBUL");
    const timer = page.getByTestId("ramadan-timer");
    const initial = await timer.innerText();
    await location.click();
    await expect(location).toContainText("KONUMUM");
    await expect(timer).not.toHaveText(initial, { useInnerText: true });
    const updated = await timer.innerText();
    await page.reload();
    await expect(location).toContainText("KONUMUM");
    await expect(timer).toHaveText(updated, { useInnerText: true });
});

for (const allowed of [true, false]) {
    test(`qibla and calibration • geolocation ${allowed ? "granted" : "denied"}`, async ({ page, context }) => {
        await context.setGeolocation({ latitude: 41.0082, longitude: 28.9784 });
        await context.grantPermissions(allowed ? ["geolocation"] : []);
        await page.goto("/home");
        await page.getByLabel("Kıble").click();
        await expect(page.getByText(allowed ? "Konum Alındı" : "Konum izni gerekli")).toBeVisible();
        const compass = page.getByTestId("qibla-compass");
        if (!allowed) {
            await expect(compass).toHaveCount(0);
            await expect(page.getByText(/Mekke’ye Uzaklık/)).toHaveCount(0);
            await context.grantPermissions(["geolocation"]);
            await page.getByText("Konumu tekrar dene").click();
        }
        await expect(compass).toContainText(/[1-9]\d+°/);
        await expect(page.getByText(/Mekke’ye Uzaklık: [1-9]\d+ km/)).toBeVisible();
        await page.getByText("Kalibrasyon İpuçları").click();
        await page.getByText("Anladım").click();
        await expect(page.getByText("Anladım")).toHaveCount(0);
    });
}

test("qibla rechecks location and discards stale bearings after permission loss", async ({ page, context }) => {
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 39.9334, longitude: 32.8597 });
    await page.goto("/home");
    await page.getByLabel("Kıble", { exact: true }).click();
    const compass = page.getByTestId("qibla-compass");
    await expect(compass).toContainText("160°");
    await page.getByLabel("Kıbleden geri dön").click();
    await expect(page.getByTestId("ramadan-timer")).toBeVisible();
    await context.clearPermissions();
    await context.grantPermissions([]);
    await page.getByLabel("Kıble", { exact: true }).click();
    await expect(page.getByText("Konum izni gerekli")).toBeVisible();
    await expect(compass).toHaveCount(0);
    await expect(page.getByText(/Mekke’ye Uzaklık/)).toHaveCount(0);
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 41.0082, longitude: 28.9784 });
    await page.getByText("Konumu tekrar dene").click();
    await expect(compass).toContainText("152°");
    await context.setGeolocation(null);
    await page.getByLabel("Kıble konumunu yenile").click();
    await expect(page.getByText("Konum alınamadı")).toBeVisible();
    await expect(compass).toHaveCount(0);
});

test("dhikr counter advances and restores the next step", async ({ page }) => {
    await page.goto("/home");
    const counter = page.getByLabel("Zikir sayısını artır");
    await expect(page.getByText("0/33")).toBeVisible();
    for (let i = 0; i < 34; i++) await counter.click();
    await expect(page.getByText("Elhamdulillah")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Elhamdulillah")).toBeVisible();
    await expect(page.getByText("1/33")).toBeVisible();
});

test("kitchen menu, portion and shopping checklist", async ({ page }) => {
    await page.goto("/home");
    await page.getByLabel("Mutfak").click();
    await page.getByText("Malzemeleri Gör & Listeye Ekle").click();
    await page.getByLabel("Porsiyon artır").click();
    await expect(page.getByText("6 Kişi")).toBeVisible();
    const item = page.getByRole("checkbox").filter({ hasText: "Patlıcan" });
    await item.click();
    await expect(item).toBeChecked();
    await item.click();
    await expect(item).not.toBeChecked();
    await page.getByText("Menü Detayları").click();
    await expect(page.getByText("Mercimek Çorbası")).toBeVisible();
});

test("explore mosques, filter and open qibla", async ({ page }) => {
    await page.goto("/explore");
    await page.getByText("Camiler").click();
    const search = page.getByPlaceholder("Cami ara...");
    await search.fill("xyz");
    await expect(page.getByText("Cami bulunamadı")).toBeVisible();
    await search.fill("sultan");
    await expect(page.getByText("Sultanahmet Camii")).toBeVisible();
    await expect(page.getByText("Fatih Camii")).toHaveCount(0);
    await page.getByText("Kıbleyi Göster").click();
    await expect(page.getByText("Kıble Bulucu")).toBeVisible();
});

test("explore prayer guide and switch categories", async ({ page }) => {
    await page.goto("/explore");
    await page.getByText("Namaz", { exact: true }).click();
    await expect(page.getByText(/Sabah Namazı/).first()).toBeVisible();
    await page.getByText("Diğer Namazlar").click();
    await expect(page.getByText(/Cuma Namazı/).first()).toBeVisible();
});

test("surah search, no results, uncached offline detail, back", async ({ page }) => {
    await page.goto("/home");
    await page.getByLabel("Keşfet").click();
    await page.getByText("Dualar", { exact: true }).click();
    const search = page.getByPlaceholder("Sure ara...");
    await search.fill("xyz");
    await expect(page.getByText("Sonuç bulunamadı.")).toBeVisible();
    await search.fill("Fatiha");
    await page.getByText(/Fatiha/).first().click();
    await expect(page.getByText(/internet bağlantınızı/)).toBeVisible();
    await page.getByText("Geri Dön").click();
    await expect(search).toBeVisible();
});

test("surah loads, is cached, added and removed from favorites", async ({ page }) => {
    await page.route("https://api.acikkuran.com/surah/1**", route => route.fulfill({
        json: { data: { verse_count: 7, verses: [
            { id: 1, verse_number: 1, translation: { text: "Örnek meâl" } },
        ] } },
    }));
    await page.goto("/dualar");
    await page.getByText(/Fatiha/).first().click();
    await expect(page.getByText("Örnek meâl")).toBeVisible();
    await page.getByLabel("Favorilere ekle").click();
    await expect(page.getByLabel("Favorilerden çıkar")).toBeVisible();
    await page.unroute("https://api.acikkuran.com/surah/1**");
    await page.goto("/dualar");
    await page.getByText("Favoriler", { exact: true }).click();
    await page.getByText(/Fatiha/).first().click();
    await expect(page.getByText("Örnek meâl")).toBeVisible();
    await page.getByLabel("Favorilerden çıkar").click();
    await page.goBack();
    await page.getByText("Favoriler", { exact: true }).first().click();
    await expect(page.getByText("Henüz favori eklemediniz.")).toBeVisible();
});

test("Kadir night banner, message template and recipient", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-03-05T12:00:00+03:00"));
    await page.goto("/home");
    await page.getByText(/Kadir Geceniz/).click();
    await page.getByText("Kadir Gecesi", { exact: true }).first().click();
    const recipient = page.getByPlaceholder("Örn: Ahmet");
    await recipient.fill("Ferdi");
    await expect(recipient).toHaveValue("Ferdi");
    await page.getByText("Mesajı Düzenle").click();
    await page.getByLabel("Mesaj metni").fill("Ferdi, Kadir Gecen mübarek olsun.");
    await page.getByText("Düzenlemeyi Kaydet").click();
    await expect(page.getByText("Ferdi, Kadir Gecen mübarek olsun.")).toBeVisible();
});

test("Eid banner opens 1448 greeting and personalized card preview", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-03-09T12:00:00+03:00"));
    await page.goto("/home");
    await page.getByText(/Ramazan Bayramınız/).click();
    await expect(page.getByText(/1 Şevval 1448/).filter({ visible: true })).toBeVisible();
    await page.getByText("Kart Paylaş").click();
    await page.getByText("Modern").click();
    await page.getByPlaceholder("Hayırlı Bayramlar dilerim...").fill("İyi bayramlar Ferdi");
    await expect(page.getByText('"İyi bayramlar Ferdi"', { exact: true })).toBeVisible();
});

for (const action of ["Oturumu Kapat", "Hesabı Kalıcı Olarak Sil"]) {
    test(`guest • cancel then confirm ${action}`, async ({ page }) => {
        await page.goto("/profile");
        page.once("dialog", dialog => dialog.dismiss());
        await page.getByText(action).click();
        await expect(page.getByText(action)).toBeVisible();
        page.once("dialog", dialog => dialog.accept());
        await page.getByText(action).click();
        await expect(page.getByText("Atla")).toBeVisible();
    });
}

test("spiritual guide and daily content", async ({ page }) => {
    await page.goto("/ai-guide");
    await expect(page.getByText("AI Manevi Rehber")).toBeVisible();
    await expect(page.getByText("İnşirah Suresi, 5")).toBeVisible();
});

test("legacy preferences modal returns to dashboard", async ({ page }) => {
    await page.goto("/modal");
    await page.getByText("Vegan").click();
    await page.getByText("Tamamla").click();
    await expect(page.getByTestId("ramadan-timer")).toBeVisible();
});

test("anonymous sign-in with isolated Firebase responses", async ({ page }) => {
    const id = "test-anonymous-user";
    await page.route(/identitytoolkit.*signUp/, route => route.fulfill({
        json: { localId: id, idToken: "fixture", refreshToken: "fixture", expiresIn: "3600" },
    }));
    await page.route(/identitytoolkit.*lookup/, route => route.fulfill({
        json: { users: [{ localId: id, providerUserInfo: [], createdAt: "1802016000000" }] },
    }));
    await page.goto("/profile");
    await expect(page.getByText("Hesabınızı Kaybetmeyin")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Hesabı Bağla")).toBeVisible();
});

test("profile language picker and theme change", async ({ page }) => {
    await page.goto("/profile");
    await page.getByText("Dil Seçimi").click();
    await page.getByText("English").click();
    await expect(page.getByText("Uygulama dili: English")).toBeVisible();
    await page.locator("input[type=checkbox]").click();
    await expect(page.getByText("Koyu Tema Aktif")).toBeVisible();
});

test("switch surah author and restore cached translation offline", async ({ page }) => {
    await page.route("https://api.acikkuran.com/surah/1**", route => {
        const author = new URL(route.request().url()).searchParams.get("author");
        return route.fulfill({
            json: { data: { verse_count: 7, verses: [
                { id: 1, verse_number: 1, translation: { text: "Meâl " + author } },
            ] } },
        });
    });
    await page.goto("/dualar");
    await page.getByText(/Fatiha/).first().click();
    await expect(page.getByText("Meâl 14")).toBeVisible();
    const authors = page.getByRole("dialog");
    await page.getByLabel("Meâl seç").click();
    await authors.getByText("Ahmed Hulusi", { exact: true }).click();
    await expect(page.getByText("Meâl 3")).toBeVisible();
    await expect(authors).toHaveCount(0);
    await page.unroute("https://api.acikkuran.com/surah/1**");
    await page.getByLabel("Meâl seç").click();
    await authors.getByText("Elmalılı Hamdi Yazır", { exact: true }).click();
    await expect(page.getByText("Meâl 14")).toBeVisible();
});

test("invalid special message link offers recovery", async ({ page }) => {
    await page.goto("/message-creator?dayId=missing");
    await expect(page.getByText("Özel gün bulunamadı")).toBeVisible();
});
