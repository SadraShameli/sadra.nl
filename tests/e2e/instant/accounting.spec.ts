import { instant } from '@next/playwright';
import { expect, test } from '@playwright/test';

import { signInAsRoot } from '../support/rootSession';

test('accounting dashboard shell commits under instant()', async ({
    baseURL,
    page,
}) => {
    if (baseURL === undefined) throw new TypeError('baseURL is not set');
    await signInAsRoot(page, baseURL);
    const mainContent = page.locator('#main-content');
    const newRunPanel = mainContent.getByRole('heading', {
        exact: true,
        name: 'Start import',
    });

    await instant(
        page,
        async () => {
            await page.goto('/profile/accounting');
            await expect(
                page.getByRole('heading', {
                    exact: true,
                    level: 1,
                    name: 'Import',
                }),
            ).toBeVisible();
            await expect(
                mainContent
                    .locator('[data-slot="route-subnav"]')
                    .getByRole('link', { exact: true, name: 'Runs' }),
            ).toBeVisible();
            await expect(newRunPanel).toHaveCount(0);
        },
        { baseURL },
    );

    await page.reload();
    await expect(newRunPanel).toBeVisible();
});
