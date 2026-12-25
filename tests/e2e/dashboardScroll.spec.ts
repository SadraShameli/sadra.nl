import { expect, test } from '@playwright/test';

import { signInAsRoot } from './support/rootSession';

const PAGES = [
    '/profile',
    '/profile/account',
    '/profile/lifting/history',
    '/profile/lifting/settings',
    '/profile/sensor-hub',
];

const DESKTOP_SIZES = [
    { height: 900, width: 1440 },
    { height: 600, width: 1024 },
];

test('only the panel scrolls on a desktop, never the page behind it', async ({
    baseURL,
    page,
}) => {
    test.skip(
        process.env.E2E_ROOT_EMAIL === undefined,
        'Requires a root-account',
    );
    if (baseURL === undefined) throw new TypeError('Expected a base URL');
    await signInAsRoot(page, baseURL);
    for (const size of DESKTOP_SIZES) {
        await page.setViewportSize(size);
        for (const path of PAGES) {
            await page.goto(path);
            await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
            await expect(page.locator('main [aria-busy="true"]')).toHaveCount(
                0,
            );
            const extraHeight = await page.evaluate(
                () => document.documentElement.scrollHeight - innerHeight,
            );
            expect(extraHeight, `${path} at ${String(size.width)}`).toBe(0);
        }
    }
});
