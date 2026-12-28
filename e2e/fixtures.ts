import { test as base, expect } from "@playwright/test";

export const test = base.extend({
    page: async ({ page }, use) => {
        const errors: string[] = [];
        page.on("pageerror", error => errors.push(error.message));
        // Isolate each browser from production Firebase and external content.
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
