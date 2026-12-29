import { test as base, expect } from "@playwright/test";

export const test = base.extend({
    page: async ({ page }, use) => {
        const errors: string[] = [];
        page.on("pageerror", error => errors.push(error.message));
        // Fail even when the network sandbox successfully blocks a remote sync.
        page.on("request", request => {
            const { hostname } = new URL(request.url());
            if (/firebase|firestore|identitytoolkit|securetoken|^fcm\./i.test(hostname)) {
                errors.push(`Unexpected Firebase request to ${hostname}`);
            }
        });
        await page.route("**/*", route => {
            const url = new URL(route.request().url());
            return url.hostname === "127.0.0.1" ? route.continue() : route.abort();
        });
        await page.clock.setFixedTime(new Date("2027-02-08T12:00:00+03:00"));
        await use(page);
        expect(errors).toEqual([]);
    },
});
export { expect };
