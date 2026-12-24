import { expect, type Page, test } from '@playwright/test';

import { HEADER_HEIGHT_VARIABLE } from '~/app/[locale]/(app)/_components/headerHeight';

const VIEWPORTS = [
    { height: 812, width: 375 },
    { height: 800, width: 1280 },
];

async function layoutShiftOnceHeaderIsMeasured(page: Page): Promise<number> {
    await page.waitForFunction(
        (variable) =>
            document.documentElement.style.getPropertyValue(variable) !== '',
        HEADER_HEIGHT_VARIABLE,
    );
    return page.evaluate(
        () =>
            new Promise<number>((resolve) => {
                let shift = 0;
                const addShifts = (entries: PerformanceEntryList) => {
                    for (const entry of entries) {
                        if (
                            'value' in entry &&
                            typeof entry.value === 'number'
                        ) {
                            shift += entry.value;
                        }
                    }
                };
                const observer = new PerformanceObserver((list) => {
                    addShifts(list.getEntries());
                });
                observer.observe({ buffered: true, type: 'layout-shift' });
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        addShifts(observer.takeRecords());
                        observer.disconnect();
                        resolve(shift);
                    });
                });
            }),
    );
}

for (const viewport of VIEWPORTS) {
    test(`the 404 screen holds still on reload while the header measures itself at ${String(viewport.width)}px`, async ({
        page,
    }) => {
        await page.setViewportSize(viewport);
        await page.goto('/no-such-page');
        await page.reload();
        expect(await layoutShiftOnceHeaderIsMeasured(page)).toBe(0);
    });
}
