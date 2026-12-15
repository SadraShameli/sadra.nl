import { expect, test } from '@playwright/test';

import { routes } from '../../src/lib/site/routes';
import { ToolSectionId } from '../../src/lib/site/toolSectionIds';

test('sizing renders the complete worker grid and take-profit rows within the phone width', async ({
    page,
}) => {
    await page.setViewportSize({ height: 844, width: 390 });
    let workers = 0;
    page.on('worker', () => {
        workers++;
    });
    await page.goto(routes.propCalculator.sizing);
    await expect(
        page.locator(`#${ToolSectionId.OptimalRisk} tbody tr`).first(),
    ).toBeVisible();
    const takeProfit = page.getByRole('heading', {
        name: 'Take-profit what-if',
    });
    await expect(takeProfit).toHaveCount(1);
    const monitor = await page.evaluateHandle(() => {
        const durations: number[] = [];
        const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
                durations.push(entry.duration);
        });
        observer.observe({ type: 'longtask' });
        const startedAt = performance.now();
        return () => {
            for (const entry of observer.takeRecords())
                durations.push(entry.duration);
            observer.disconnect();
            return {
                elapsed: performance.now() - startedAt,
                longest: Math.max(0, ...durations),
            };
        };
    });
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
    const timing = await monitor.evaluate((finish) => finish());
    await monitor.dispose();
    expect(timing.longest).toBeLessThan(500);
    expect(timing.elapsed).toBeLessThan(15_000);
    await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
    );
    const section = page.locator(
        'section[aria-labelledby="take-profit-what-if-heading"]',
    );
    await expect(section.locator('tbody tr').first()).toBeVisible();
    await expect(takeProfit).toHaveCount(1);
    expect(workers).toBeGreaterThanOrEqual(2);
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
