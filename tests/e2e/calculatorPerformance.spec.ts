import { expect, test } from '@playwright/test';

import { routes } from '../../src/lib/site/routes';
import { ToolSectionId } from '../../src/lib/site/toolSectionIds';

test('sizing renders the complete worker grid and take-profit rows within the phone width', async ({
    page,
}) => {
    await page.setViewportSize({ height: 844, width: 390 });
    const workers = new Set<string>();
    page.on('worker', (worker) => workers.add(worker.url()));
    await page.goto(routes.propCalculator.sizing);
    await expect(
        page.locator(`#${ToolSectionId.OptimalRisk} tbody tr`).first(),
    ).toBeVisible();
    await page
        .locator(`#${ToolSectionId.Sensitivity}`)
        .scrollIntoViewIfNeeded();
    const grids = page.locator('.app-prop-calculator__sensitivity-table');
    await expect(grids).toHaveCount(4);
    const tables = await grids.all();
    for (const grid of tables) {
        await expect(grid.locator('[data-heat-step]')).toHaveCount(49, {
            timeout: 15_000,
        });
    }
    await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
    );
    const section = page.locator(
        'section[aria-labelledby="take-profit-what-if-heading"]',
    );
    await expect(section.locator('tbody tr').first()).toBeVisible();
    expect(workers.size).toBeGreaterThan(0);
    for (const width of [320, 360, 390, 430]) {
        await page.setViewportSize({ height: 844, width });
        await expect
            .poll(() =>
                page.evaluate(
                    () =>
                        document.documentElement.scrollWidth -
                        document.documentElement.clientWidth,
                ),
            )
            .toBe(0);
    }
});
