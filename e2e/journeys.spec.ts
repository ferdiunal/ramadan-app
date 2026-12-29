import { test, expect } from "./fixtures";

test("offline launch, skip, and return with local completion", async ({ page }) => {
    await page.goto("/");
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

test("surah search, no results, first read with external services blocked, back", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", request => {
        if (request.url().includes("acikkuran.com")) requests.push(request.url());
    });
    await page.goto("/home");
    await page.getByLabel("Keşfet").click();
    await page.getByText("Kur’an-ı Kerim", { exact: true }).click();
    const search = page.getByPlaceholder("Sure ara...");
    await search.fill("xyz");
    await expect(page.getByText("Sonuç bulunamadı.")).toBeVisible();
    await search.fill("الفاتحة");
    await page.getByText(/Fatiha/).first().click();
    await expect(page.getByText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ")).toBeVisible();
    await expect(page.getByText("bismi-llâhi-rraḥmâni-rraḥîm.")).toBeVisible();
    await expect(page.getByText("Rahmân ve Rahîm olan Allah'ın ismiyle.")).toBeVisible();
    await page.getByLabel("Geri dön", { exact: true }).click();
    await expect(search).toBeVisible();
    expect(requests).toEqual([]);
});

test("surah favorites survive reload and can be removed", async ({ page }) => {
    await page.goto("/dualar");
    await page.getByText(/Fatiha/).first().click();
    await expect(page.getByText("Hamd o âlemlerin Rabbi,")).toBeVisible();
    await page.getByLabel("Favorilere ekle").click();
    await expect(page.getByLabel("Favorilerden çıkar")).toBeVisible();
    await page.goto("/dualar");
    await page.getByText("Favoriler", { exact: true }).click();
    await page.getByText(/Fatiha/).first().click();
    await expect(page.getByText("Hamd o âlemlerin Rabbi,")).toBeVisible();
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

test("local profile • cancel then confirm clearing only app data", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Atla").click();
    await page.getByLabel("Zikir sayısını artır").click();
    await page.goto("/ai-guide");
    await page.getByText("Kaydet", { exact: true }).click();
    await expect(page.getByText("Kaydedildi")).toBeVisible();
    await page.evaluate(() => {
        localStorage.setItem("@dietary/guest", JSON.stringify({ diet: "all", allergies: [] }));
        localStorage.setItem("@prayer_location", JSON.stringify({ location: "Ankara" }));
        localStorage.setItem("@ramazan/favorites", JSON.stringify([{ id: 1, addedAt: 1 }]));
        localStorage.setItem("unrelated", "keep");
    });
    await page.goto("/profile");
    await expect(page.getByText("Ankara")).toBeVisible();
    await expect(page.getByText(/Hesabı Bağla|Oturumu Kapat/)).toHaveCount(0);
    const clear = page.getByText("Cihazdaki Verileri Sil");
    page.once("dialog", dialog => dialog.dismiss());
    await clear.click();
    await expect(page.getByText("Ankara")).toBeVisible();
    page.once("dialog", dialog => dialog.accept());
    await clear.click();
    await expect(page.getByText("Atla")).toBeVisible();
    await page.goto("/");
    await expect(page.getByText("Atla")).toBeVisible();
    const keys = await page.evaluate(() => Object.keys(localStorage));
    expect(keys).toContain("unrelated");
    expect(keys.filter(key => /^(@dietary\/|@prayer_location|@ramazan\/|dhikr_state_|@onboarding_complete)/.test(key))).toEqual([]);
});

test("spiritual guide and daily content", async ({ page }) => {
    await page.goto("/dualar");
    await page.getByText("Günün Ayeti", { exact: true }).click();
    await expect(page.getByText("AI Manevi Rehber")).toBeVisible();
    await expect(page.getByText("İnşirah Suresi, 5")).toBeVisible();
    await expect(page.getByText("Demek ki, zorlukla beraber bir kolaylık vardır.")).toBeVisible();
    await page.getByText("Kaydet", { exact: true }).click();
    await expect(page.getByText("Kaydedildi")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Kaydedildi")).toBeVisible();
    await page.clock.setFixedTime(new Date("2027-02-09T00:01:00+03:00"));
    await page.reload();
    await expect(page.getByText("Bakara Suresi, 152")).toBeVisible();
    await expect(page.getByText(/O halde beni anın/)).toBeVisible();
    await page.getByText("08.02.2027").click();
    await expect(page.getByText("İnşirah Suresi, 5")).toBeVisible();
    await page.getByText("Bugün", { exact: true }).click();
    await expect(page.getByText("Bakara Suresi, 152")).toBeVisible();
});

test("legacy preferences modal returns to dashboard", async ({ page }) => {
    await page.goto("/modal");
    await page.getByText("Vegan").click();
    await page.getByText("Tamamla").click();
    await expect(page.getByTestId("ramadan-timer")).toBeVisible();
});

for (const storage of ["localStorage", "IndexedDB"]) {
    test(`upgrade • restore active local records once from ${storage}`, async ({ page }) => {
        // Seed storage on the app origin before its first migration runs.
        await page.route("**/seed-profile", route => route.fulfill({ contentType: "text/html", body: "<!doctype html>" }));
        await page.goto("/seed-profile");
        await page.evaluate(async storage => {
            const key = "firebase:authUser:fixture:[DEFAULT]";
            const value = { uid: "active", isAnonymous: true };
            localStorage.setItem("@onboarding_complete", "1");
            localStorage.setItem("@migration_v1_complete", "true");
            localStorage.setItem("@dietary/active", JSON.stringify({ diet: "vegan", allergies: ["egg"] }));
            localStorage.setItem("@dietary/other", JSON.stringify({ diet: "all", allergies: [] }));
            localStorage.setItem("dhikr_state_active", JSON.stringify({ step: 1, count: 7, lastUpdated: 10 }));
            if (storage === "localStorage") {
                localStorage.setItem(key, JSON.stringify(value));
                return;
            }
            await new Promise<void>((resolve, reject) => {
                const request = indexedDB.open("firebaseLocalStorageDb", 1);
                request.onupgradeneeded = () => request.result.createObjectStore("firebaseLocalStorage", { keyPath: "fbase_key" });
                request.onsuccess = () => {
                    const db = request.result;
                    const tx = db.transaction("firebaseLocalStorage", "readwrite");
                    tx.objectStore("firebaseLocalStorage").put({ fbase_key: key, value });
                    tx.oncomplete = () => { db.close(); resolve(); };
                    tx.onerror = () => reject(tx.error);
                };
                request.onerror = () => reject(request.error);
            });
        }, storage);
        await page.goto("/");
        await expect(page.getByText("7/33")).toBeVisible();
        await page.getByLabel("Zikir sayısını artır").click();
        await page.reload();
        await expect(page.getByText("8/33")).toBeVisible();
        await page.goto("/nutrition-preferences");
        const selected = page.locator('[aria-selected="true"]');
        await expect(selected.filter({ hasText: "Vegan" })).toBeVisible();
        await expect(selected.filter({ hasText: "Yumurta" })).toBeVisible();
    });
}

test("profile photo stays on this device after reload", async ({ page }) => {
    await page.goto("/profile");
    const chooser = page.waitForEvent("filechooser");
    await page.getByLabel("Profil fotoğrafını değiştir").click();
    await (await chooser).setFiles("assets/images/favicon.png");
    const photo = page.getByLabel("Profil fotoğrafı", { exact: true });
    await expect(photo).toBeVisible();
    await page.reload();
    await expect(photo).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("@ramazan/avatar")?.startsWith("data:image/png;base64,"))).toBe(true);
});

test("profile language picker and theme change", async ({ page }) => {
    await page.goto("/profile");
    await page.getByText("Dil Seçimi").click();
    await page.getByText("English").click();
    await expect(page.getByText("Uygulama dili: English")).toBeVisible();
    await page.locator("input[type=checkbox]").click();
    await expect(page.getByText("Koyu Tema Aktif")).toBeVisible();
});

test("switch bundled surah translations with the browser offline", async ({ page, context }) => {
    await page.goto("/dualar");
    await page.getByText(/Fatiha/).first().click();
    await expect(page.getByText("Hamd o âlemlerin Rabbi,")).toBeVisible();
    await context.setOffline(true);
    const authors = page.getByRole("dialog");
    await page.getByLabel("Meâl seç").click();
    await authors.getByText("Süleyman Ateş", { exact: true }).click();
    await expect(page.getByText("Alemlerin Rabbi (sahibi, yetiştiricisi) Allah'a hamdolsun.")).toBeVisible();
    await expect(authors).toHaveCount(0);
    await page.getByLabel("Meâl seç").click();
    await authors.getByText("Elmalılı Hamdi Yazır", { exact: true }).click();
    await expect(page.getByText("Hamd o âlemlerin Rabbi,")).toBeVisible();
    await expect(authors).toHaveCount(0);
});

test("surah picker preserves complete legacy translations and ignores broken caches", async ({ page }) => {
    await page.addInitScript(() => {
        const verses = Array.from({ length: 7 }, (_, index) => ({
            verse_number: index + 1,
            translation: { text: "Kayıtlı meâl " + (index + 1) },
        }));
        localStorage.setItem("@surah_1_author_3", JSON.stringify({ data: { id: 1, verses } }));
        localStorage.setItem("@surah_1_author_6", "{");
        localStorage.setItem("@surah_1_author_8", JSON.stringify({ data: { verses: verses.slice(1) } }));
        localStorage.setItem("@surah_1_author_11", JSON.stringify({ data: { id: 2, verses } }));
    });
    await page.goto("/dualar");
    await page.getByText("Fatiha", { exact: true }).click();
    await page.getByLabel("Meâl seç").click();
    const authors = page.getByRole("dialog");
    await expect(authors.getByText(/Ali Bulaç|Bayraktar Bayraklı|Diyanet İşleri/)).toHaveCount(0);
    await authors.getByText("Ahmed Hulusi", { exact: true }).click();
    await expect(page.getByText("Kayıtlı meâl 7")).toBeVisible();
});

test("surah links work after reload and use the bundled title", async ({ page }) => {
    await page.goto("/sure/112?name=Bakara");
    await expect(page.getByText("İhlas", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText(/4 Ayet/)).toBeVisible();
    await expect(page.getByText("De ki; O Allah bir tektir.")).toBeVisible();
    await page.getByLabel("Geri dön", { exact: true }).click();
    await expect(page.getByPlaceholder("Sure ara...")).toBeVisible();
});

test("surah search reads Bakara and Nas in sequence", async ({ page }) => {
    await page.goto("/dualar");
    const search = page.getByPlaceholder("Sure ara...");
    await search.fill("Bakara");
    await page.getByText("Bakara", { exact: true }).click();
    await expect(page.getByText(/286 Ayet/)).toBeVisible();
    await expect(page.getByText("elif-lâm-mîm.")).toBeVisible();
    await page.getByLabel("Geri dön", { exact: true }).click();
    await search.fill("Nâs");
    await page.getByText("Nas", { exact: true }).click();
    await expect(page.getByLabel("6. ayet", { exact: true })).toBeVisible();
    await expect(page.getByText("Gerek cinlerden, gerek insanlardan.")).toBeVisible();
    await expect(page.getByText("mine-lcinneti vennâs.")).toBeVisible();
});

test("invalid special message link offers recovery", async ({ page }) => {
    await page.goto("/message-creator?dayId=missing");
    await expect(page.getByText("Özel gün bulunamadı")).toBeVisible();
});
