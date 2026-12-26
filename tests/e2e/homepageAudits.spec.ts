import { expect, type Locator, type Page, test } from '@playwright/test';

const MAX_POSTER_BYTES = 64 * 1024;
const MAX_POSTER_WIDTH = 1200;
const MAX_POSTER_HEIGHT = 900;

const STAGE_COUNT = 5;

const SPOTIFY_API = 'https://open.spotify.com/embed/iframe-api/v1';
const SPOTIFY_STAND_IN = `globalThis.onSpotifyIframeApiReady({
    createController(element, options, onCreated) {
        element.textContent = options.url;
        onCreated({
            addListener(event, listener) {
                if (event === 'ready') listener({});
            },
            destroy() {},
        });
    },
});`;

test('the Sensor Hub menu drives to its project across pages and after scrolling on', async ({
    page,
}) => {
    await page.goto('/contact');
    const menu = page.getByRole('navigation', { exact: true, name: 'Main' });
    const sensorHub = page.locator('#project-sensor-hub');
    const tradingBot = page.locator('#project-trading-bot');
    for (let navigation = 0; navigation < 2; navigation++) {
        await menu
            .getByRole('button', { exact: true, name: 'Sensor Hub' })
            .click();
        await menu.getByRole('link', { name: 'About the project' }).click();
        await expect(page).toHaveURL(/\/#project-sensor-hub$/);
        await expect(
            sensorHub.getByRole('heading', { name: 'Sensor Hub' }),
        ).toBeInViewport();
        await tradingBot
            .getByRole('heading', { name: 'TradingBot' })
            .scrollIntoViewIfNeeded();
        await expect(
            sensorHub.getByRole('heading', { name: 'Sensor Hub' }),
        ).not.toBeInViewport();
    }
});

test('the test drive passes every project with one text in sight at a time', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/#portfolio');
    const portfolio = page.locator('#portfolio');
    await expect(
        portfolio.getByRole('heading', {
            level: 2,
            name: 'Selected projects',
        }),
    ).toHaveCount(1);
    await expect(portfolio.getByRole('heading', { level: 3 })).toHaveText([
        'TradingBot',
        'ShiftPilot',
        'Iran Strategic Development',
        'Mino Markt',
        'Sensor Hub',
        'Project A.I.',
    ]);
    const market = page.locator('#project-mino-markt');
    await page.goto('about:blank');
    await page.goto('/#project-mino-markt');
    await expect(portfolio.locator('.drive')).toHaveAttribute(
        'data-stage',
        'ready',
        { timeout: 10_000 },
    );
    await expect(market.locator('.drive__text')).toHaveCSS('opacity', '1');
    await expect(page.locator('#project-project-ai .drive__text')).toHaveCSS(
        'opacity',
        '0',
    );
    for (const [id, address] of [
        ['trading-bot', 'tradingbot.sadra.nl'],
        ['shift-pilot', 'shiftpilot.sadra.nl'],
        ['iran-book', 'book.sadra.nl'],
        ['mino-markt', 'minomarkt.nl'],
    ] as const) {
        const stop = page.locator(`#project-${id}`);
        await stop.evaluate((element) =>
            element.scrollIntoView({ behavior: 'instant' }),
        );
        await stop.getByRole('link', { name: address }).click({ trial: true });
    }
    await expect(
        page
            .getByRole('navigation', { exact: true, name: 'Index' })
            .getByRole('link', { exact: true, name: 'Portfolio' }),
    ).toHaveAttribute('href', '/#portfolio');
});

test('the test drive never shows behind the section after it', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const drive = page.locator('.drive');
    const view = page.locator('.drive__view');
    for (const past of [0, 0.5, 1]) {
        await drive.evaluate((track, share) => {
            const end = track.getBoundingClientRect().bottom + window.scrollY;
            window.scrollTo({
                behavior: 'instant',
                top: end - window.innerHeight * (1 - share),
            });
        }, past);
        const section = await drive.boundingBox();
        const world = await view.boundingBox();
        if (section === null || world === null)
            throw new Error('The test drive is not laid out');
        expect(world.y + world.height).toBeLessThanOrEqual(
            section.y + section.height + 1,
        );
    }
});

test('the projects read as a plain list with reduced motion', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#portfolio');
    const texts = page.locator('.drive__text');
    await expect(texts).toHaveCount(4);
    const shown = await texts.all();
    for (const text of shown) await expect(text).toHaveCSS('opacity', '1');
    await expect(page.locator('.drive__intro')).toHaveCSS('opacity', '1');
    await expect(page.locator('.drive__world')).toBeHidden();
    const photos = await page.locator('.drive__photo').all();
    expect(photos).toHaveLength(4);
    for (const photo of photos) await expect(photo).toBeVisible();
});

test('the photos close the page after the record player and every section shares one background', async ({
    page,
}) => {
    await page.goto('/');
    const tops = await page
        .locator('#recordings, .record-stage, .photo-strip, footer')
        .evaluateAll((blocks) =>
            blocks.map((block) => block.getBoundingClientRect().top),
        );
    expect(tops).toHaveLength(4);
    expect(tops).toEqual(tops.toSorted((left, right) => left - right));
    const backgrounds = await page
        .locator('main section')
        .evaluateAll((sections) =>
            sections.map(
                (section) => getComputedStyle(section).backgroundColor,
            ),
        );
    expect(new Set(backgrounds).size).toBe(1);
});

test('scrolling down moves the photos sideways from the first to the last', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const strip = page.locator('.photo-strip');
    const photos = strip.getByRole('listitem');
    await scrollThrough(strip, 0);
    await expect(photos.first()).toBeInViewport({ ratio: 0.9 });
    await expect(photos.last()).not.toBeInViewport();
    await scrollThrough(strip, 1);
    await expect(photos.last()).toBeInViewport({ ratio: 0.9 });
    await expect(photos.first()).not.toBeInViewport();
});

test('on a phone the browser itself ties the photos to the scroll', async ({
    baseURL,
    browser,
}) => {
    const page = await browser.newPage({
        baseURL,
        hasTouch: true,
        isMobile: true,
        reducedMotion: 'no-preference',
        viewport: { height: 781, width: 428 },
    });
    try {
        await page.goto('/');
        const strip = page.locator('.photo-strip');
        const row = strip.locator('.photo-strip__row');
        const photos = strip.getByRole('listitem');
        await expect
            .poll(() =>
                row.evaluate((element) =>
                    element
                        .getAnimations()
                        .some(
                            ({ timeline }) => timeline instanceof ViewTimeline,
                        ),
                ),
            )
            .toBe(true);
        await scrollThrough(strip, 0);
        await expect(photos.first()).toBeInViewport({ ratio: 0.6 });
        await expect(photos.last()).not.toBeInViewport();
        await scrollThrough(strip, 1);
        await expect(photos.last()).toBeInViewport({ ratio: 0.6 });
        await expect(photos.first()).not.toBeInViewport();
    } finally {
        await page.close();
    }
});

test('the first photo waits under the title until the page holds still', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const strip = page.locator('.photo-strip');
    const row = strip.locator('.photo-strip__row');
    await expect(row).toHaveAttribute('style', /translate3d/, {
        timeout: 10_000,
    });
    await strip.evaluate((element) => {
        window.scrollTo({
            behavior: 'instant',
            top:
                window.scrollY +
                element.getBoundingClientRect().top -
                0.2 * window.innerHeight,
        });
    });
    await restingLeft(row);
    expect(await leftOf(strip.getByRole('listitem').first())).toBeCloseTo(
        await leftOf(strip.getByRole('heading')),
        0,
    );
});

test('a mouse wheel tick eases the page along instead of jumping it', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/lenis/);
    await page.mouse.move(700, 450);
    const steps = page.evaluate(async () => {
        const seen: number[] = [];
        while (seen.at(-1) !== 300) {
            await new Promise(requestAnimationFrame);
            seen.push(Math.round(window.scrollY));
        }
        return seen;
    });
    await page.mouse.wheel(0, 300);
    const inBetween = new Set(await steps);
    expect(inBetween.size).toBeGreaterThan(10);
});

test('the wheel leaves the page alone while a dialog holds it still', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/lenis/);
    await page.evaluate(() => {
        document.body.dataset.scrollLocked = '1';
        document.body.style.overflow = 'hidden';
        window.addEventListener('wheel', (event) => event.preventDefault(), {
            passive: false,
        });
    });
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 300);
    await page.evaluate(
        () => new Promise((resolve) => setTimeout(resolve, 400)),
    );
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('dragging the scroll bar eases the page towards the pointer', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/lenis/);
    const thumb = page.locator('.page-scrollbar__thumb');
    const box = await thumb.boundingBox();
    if (box === null) throw new Error('No scroll bar on the page');
    const x = box.x + box.width / 2;
    await page.mouse.move(x, box.y + 10);
    await page.mouse.down();
    await page.mouse.move(x, box.y + 210);
    const early = await page.evaluate(() => window.scrollY);
    await expect
        .poll(async () => {
            const moved = await thumb.boundingBox();
            return moved?.y ?? 0;
        })
        .toBeCloseTo(box.y + 200, 0);
    await page.mouse.up();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(
        early + 500,
    );
});

test('the section rail names, reaches and scrubs the sections', async ({
    page,
}) => {
    await page.setViewportSize({ height: 900, width: 1440 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/lenis/);
    const rail = page.getByRole('navigation', { name: 'Page sections' });
    const current = rail.locator('[aria-current]');
    await expect(page.locator('.page-scrollbar')).toBeHidden();
    await expect(current).toHaveText('Home');

    await rail.getByRole('link', { name: 'Sensor Hub' }).click();
    await expect(current).toHaveText('Sensor Hub');

    const line = rail
        .getByRole('link', { name: 'Tools' })
        .locator('.section-rail__line');
    const box = await line.boundingBox();
    if (box === null) throw new Error('No line for the tools on the rail');
    await page.mouse.move(box.x, box.y + box.height + 40);
    await page.mouse.down();
    await page.mouse.move(box.x, box.y + box.height / 2, { steps: 5 });
    await expect(current).toHaveText('Tools');
    await expect
        .poll(() =>
            line.evaluate((element) =>
                Number(element.style.getPropertyValue('--filled')),
            ),
        )
        .toBeCloseTo(0.5, 1);
    await page.mouse.up();
});

test('a press that slips off the section rail is forgotten', async ({
    page,
}) => {
    await page.setViewportSize({ height: 900, width: 1440 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/lenis/);
    const rail = page.getByRole('navigation', { name: 'Page sections' });
    const line = rail
        .getByRole('link', { name: 'Recordings' })
        .locator('.section-rail__line');
    const box = await line.boundingBox();
    if (box === null) throw new Error('No line for the recordings');
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x, y);
    await page.mouse.down();
    await page.mouse.move(400, y);
    await page.mouse.up();
    await page.mouse.move(box.x, y + 20, { steps: 10 });
    await expect(rail).toHaveAttribute('data-held', 'false');
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('every page keeps one scroll bar after a visit to the homepage', async ({
    page,
}) => {
    await page.setViewportSize({ height: 900, width: 1440 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('.page-scrollbar')).toBeHidden();
    await page
        .getByRole('contentinfo')
        .getByRole('link', { name: 'Contact' })
        .first()
        .click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.locator('.page-scrollbar')).toHaveCSS('display', 'block');

    await page
        .getByRole('link', { name: /sign in|log in/i })
        .first()
        .click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator('html')).toHaveCSS('scrollbar-width', 'auto');
});

test('clicking a photo without dragging leaves the page where it is', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const strip = page.locator('.photo-strip');
    await strip.evaluate((element) => {
        window.scrollTo({
            behavior: 'instant',
            top:
                window.scrollY +
                element.getBoundingClientRect().top -
                window.innerHeight / 3,
        });
    });
    const photo = strip.getByRole('listitem').first();
    await restingLeft(photo);
    const before = await page.evaluate(() => window.scrollY);
    const box = await photo.boundingBox();
    if (box === null) throw new Error('No photo on the page');
    await page.mouse.click(box.x + 80, box.y + 40);
    await page.waitForTimeout(700);
    expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(before, -1);
});

test('a footer link returns to its section every time it is clicked', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    const link = footer.getByRole('link', { exact: true, name: 'Portfolio' });
    for (let visit = 0; visit < 2; visit++) {
        await footer.scrollIntoViewIfNeeded();
        await link.first().click();
        await expect(page).toHaveURL(/#portfolio$/);
        await expect(page.locator('#portfolio')).toBeInViewport();
        await expect(footer).not.toBeInViewport();
    }
});

test('opening a section in a new tab leaves this page where it is', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#portfolio');
    const footer = page.getByRole('contentinfo');
    await footer.scrollIntoViewIfNeeded();
    const before = await topOf(footer);
    await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('button', { name: 'Portfolio' })
        .click();
    await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: 'Selected projects' })
        .click({ modifiers: ['ControlOrMeta'] });
    await page.waitForTimeout(300);
    expect(await topOf(footer)).toBeCloseTo(before, -1);
});

test('a printed page shows the titles that were not scrolled to yet', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const waiting = page.locator('[data-reveal="armed"]');
    await expect(waiting.first()).toBeAttached();
    await page.emulateMedia({ media: 'print' });
    const hidden = await waiting.evaluateAll((elements) =>
        elements
            .flatMap((element) => [
                ...element.querySelectorAll(
                    ':scope .heading-word__ink, :scope .console-rise__panel',
                ),
            ])
            .map((element) => getComputedStyle(element))
            .filter(
                ({ opacity, transform }) =>
                    opacity === '0' || transform !== 'none',
            ),
    );
    expect(hidden).toHaveLength(0);
});

test('without WebGL and motion the drawn watch turns over at once', async ({
    page,
}) => {
    await withoutWebGl(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const watch = page.locator('.hero-watch-place > *');
    await expect(watch).toBeAttached();
    const turns = await page.evaluate(async () => {
        const face = document.querySelector('.hero-watch-place > *');
        const word = [
            ...document.querySelectorAll<HTMLElement>('.hero-word'),
        ].at(-1);
        if (face === null || word === undefined) return [];
        const seen = [getComputedStyle(face).transform];
        word.click();
        for (let frame = 0; frame < 60; frame++) {
            await new Promise(requestAnimationFrame);
            seen.push(getComputedStyle(face).transform);
        }
        return seen;
    });
    expect(new Set(turns).size).toBe(2);
});

test('with reduced motion the record player answers a click at once', async ({
    page,
}) => {
    await page.addInitScript(() => {
        const { prototype } = WebGL2RenderingContext;
        const clear = Object.getOwnPropertyDescriptor(prototype, 'clear');
        Object.defineProperty(prototype, 'clear', {
            value(this: unknown, ...mask: unknown[]) {
                performance.mark('drawn');
                const draw: unknown = clear?.value;
                if (typeof draw === 'function') Reflect.apply(draw, this, mask);
            },
        });
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const canvas = page.locator('.record-stage canvas');
    await canvas.scrollIntoViewIfNeeded();
    await expect(canvas).toHaveCSS('opacity', '1', { timeout: 10_000 });
    const box = await canvas.boundingBox();
    if (box === null) throw new Error('No record player on the page');
    const button = await findButton(page, canvas, box);
    const drawings = () =>
        page.evaluate(() => performance.getEntriesByName('drawn').length);
    const idle = await drawings();
    await expect.poll(drawings, { intervals: [20] }).toBeGreaterThan(idle);
    const ticked = await drawings();
    await page.mouse.click(button.x, button.y);
    await expect
        .poll(drawings, { intervals: [20], timeout: 500 })
        .toBeGreaterThan(ticked);
});

test('reduced motion keeps the plain mouse wheel', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.page-scrollbar')).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
});

test('the photos glide on after the page stops and then come to rest', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const strip = page.locator('.photo-strip');
    const row = strip.locator('.photo-strip__row');
    await scrollThrough(strip, 0.3);
    const before = await restingLeft(row);
    const justAfter = await row.evaluate(async (element) => {
        window.scrollBy({ behavior: 'instant', top: 400 });
        for (let frame = 0; frame < 3; frame++)
            await new Promise(requestAnimationFrame);
        return element.getBoundingClientRect().left;
    });
    expect(justAfter).toBeGreaterThan(before - 300);
    await expect
        .poll(async () => Math.abs((await leftOf(row)) - (before - 400)))
        .toBeLessThan(5);
});

test('letting go of a fast drag lets the photos coast to a stop', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await scrollThrough(page.locator('.photo-strip'), 0.3);
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.move(900, 450);
    await page.mouse.down();
    await page.mouse.move(600, 450, { steps: 6 });
    await page.mouse.up();
    await expect
        .poll(() => page.evaluate(() => window.scrollY))
        .toBeGreaterThan(before + 350);
});

test('chapter titles play again when they come back into view', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const title = page.locator('#readings h2');
    for (let visit = 0; visit < 2; visit++) {
        await expect(title).toHaveAttribute('data-reveal', 'armed', {
            timeout: 10_000,
        });
        await title.evaluate((element) => {
            element.scrollIntoView({ behavior: 'instant', block: 'center' });
        });
        await expect(title).toHaveAttribute('data-reveal', 'playing');
        await page.evaluate(() => {
            window.scrollTo({ behavior: 'instant', top: 0 });
        });
    }
});

test('dragging the photos moves the page along with them', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const strip = page.locator('.photo-strip');
    await scrollThrough(strip, 0.3);
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.move(900, 450);
    await page.mouse.down();
    await page.mouse.move(600, 450, { steps: 6 });
    await page.mouse.up();
    await expect
        .poll(() => page.evaluate(() => window.scrollY))
        .toBeGreaterThan(before + 250);
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`the about link lands with its title below the header with motion ${reducedMotion}`, async ({
        page,
    }) => {
        await page.emulateMedia({ reducedMotion });
        await page.goto('/#about');
        const title = page.locator('#about h2').first();
        const header = page.getByRole('banner');
        await expect(title).toBeInViewport({ ratio: 1, timeout: 10_000 });
        await expect
            .poll(async () => {
                const above = await header.boundingBox();
                const below = await title.boundingBox();
                return (below?.y ?? 0) - (above?.y ?? 0) - (above?.height ?? 0);
            })
            .toBeGreaterThan(0);
    });
}

test('reduced motion leaves the photos in a row that scrolls by itself', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#about');
    const row = page.locator('.photo-strip__row');
    const canScroll = await row.evaluate(
        (element) =>
            getComputedStyle(element).overflowX === 'auto' &&
            element.scrollWidth > element.clientWidth,
    );
    expect(canScroll).toBe(true);
});

for (const isInBackground of [true, false]) {
    test(`every 3D scene draws again after a visit to another page with drawing ${isInBackground ? 'in the background' : 'on the page'}`, async ({
        page,
    }) => {
        test.slow();
        if (!isInBackground)
            await page.addInitScript(() => {
                Reflect.deleteProperty(globalThis, 'OffscreenCanvas');
            });
        const problems: string[] = [];
        page.on('pageerror', ({ message }) => {
            problems.push(message);
        });
        page.on('console', (message) => {
            if (message.text().includes('3D stage'))
                problems.push(message.text());
        });
        await page.route(SPOTIFY_API, (route) =>
            route.fulfill({
                body: SPOTIFY_STAND_IN,
                contentType: 'text/javascript',
            }),
        );
        await page.setViewportSize({ height: 900, width: 1440 });
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.goto('/');
        await expectEveryStageDrawn(page);
        for (let visit = 0; visit < 2; visit++) {
            await page
                .getByRole('contentinfo')
                .getByRole('link', { name: 'Contact' })
                .first()
                .click();
            await expect(page).toHaveURL(/\/contact$/);
            await expect(page.locator('.record-stage')).toBeHidden();
            await page.goBack();
            await expect(page.locator('.record-stage')).toBeVisible();
            await expectEveryStageDrawn(page);
        }
        expect(problems).toEqual([]);
    });
}

test('the record player loads the song into its Spotify card', async ({
    page,
}) => {
    await page.route(SPOTIFY_API, (route) =>
        route.fulfill({
            body: SPOTIFY_STAND_IN,
            contentType: 'text/javascript',
        }),
    );
    await page.goto('/');
    const stage = page.locator('.record-stage');
    await scrollThrough(stage, 1);
    await expect(
        stage.getByRole('heading', { name: 'On repeat.' }),
    ).toBeInViewport();
    await expect(
        stage.getByText('https://open.spotify.com/track/'),
    ).toBeInViewport({ timeout: 10_000 });
});

test('the record player keeps a plain Spotify card when its script is blocked', async ({
    page,
}) => {
    await page.route(SPOTIFY_API, (route) => route.abort());
    await page.goto('/');
    const stage = page.locator('.record-stage');
    await scrollThrough(stage, 1);
    await expect(
        stage.getByTitle('The song on repeat, on Spotify'),
    ).toBeInViewport({ timeout: 10_000 });
});

test('recording controls expose distinct accessible slider names', async ({
    page,
}) => {
    await page.goto('/#recordings');
    await expect(page.locator('.app-recording')).toBeVisible({
        timeout: 10_000,
    });
    await expect(
        page.getByRole('slider', { exact: true, name: 'Playback position' }),
    ).toBeVisible();
    await expect(
        page.getByRole('slider', { exact: true, name: 'Playback volume' }),
    ).toBeVisible();
});

test('video posters stay within the homepage image delivery budget', async ({
    page,
    request,
}) => {
    await withoutWebGl(page);
    await page.goto('/');
    await page.locator('#sensor-hub').scrollIntoViewIfNeeded();
    await expect(page.locator('#sensor-hub video[poster]')).toBeVisible();
    await page.locator('#recordings').scrollIntoViewIfNeeded();
    await expect(page.locator('.app-recording video[poster]')).toBeVisible();
    const posters = await page
        .locator('video[poster]')
        .evaluateAll((videos) =>
            videos.map((video) => video.getAttribute('poster')),
        );
    expect(posters).toHaveLength(2);
    for (const poster of posters) {
        expect(poster).not.toBeNull();
        if (poster === null) throw new Error('Missing video poster');
        const response = await request.get(poster);
        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toMatch(
            /^image\/(avif|webp)/,
        );
        const body = await response.body();
        expect(body.byteLength).toBeLessThan(MAX_POSTER_BYTES);
        const dimensions = await page.evaluate(async (source) => {
            const image = document.createElement('img');
            image.src = source;
            await image.decode();
            return { height: image.naturalHeight, width: image.naturalWidth };
        }, poster);
        expect(dimensions.width).toBeLessThanOrEqual(MAX_POSTER_WIDTH);
        expect(dimensions.height).toBeLessThanOrEqual(MAX_POSTER_HEIGHT);
    }
});

test('sensor data waits for the visitor to approach the panels', async ({
    page,
}) => {
    const requests: string[] = [];
    page.on('request', (request) => {
        const path = new URL(request.url()).pathname;
        if (path.startsWith('/api/trpc/')) requests.push(path);
    });
    await page.goto('/');
    await page
        .getByRole('navigation', { exact: true, name: 'Main' })
        .getByRole('button', { exact: true, name: 'Sensor Hub' })
        .click();
    await page.keyboard.press('Escape');
    expect(
        requests.some(
            (path) =>
                path.includes('getLocations') ||
                path.includes('getRecordingsNoFile'),
        ),
    ).toBe(false);
    await page.locator('#readings').scrollIntoViewIfNeeded();
    await expect
        .poll(() => requests.some((path) => path.includes('getLocations')))
        .toBe(true);
    await page.locator('#recordings').scrollIntoViewIfNeeded();
    await expect(page.locator('.app-recording')).toBeVisible({
        timeout: 10_000,
    });
    await expect(
        page.getByText('Log in to listen to the recordings.'),
    ).toBeVisible();
    expect(requests.some((path) => path.includes('getRecordingsNoFile'))).toBe(
        false,
    );
});

test('nothing on the page is wider than a phone screen, so the hero stays pinned', async ({
    baseURL,
    browser,
}) => {
    const page = await browser.newPage({
        baseURL,
        hasTouch: true,
        isMobile: true,
        viewport: { height: 847, width: 390 },
    });
    try {
        await page.goto('/');
        await expect(
            page.locator('.drive [data-reveal]').first(),
        ).toBeAttached();
        const widths = await page.evaluate(() => [
            document.documentElement.scrollWidth,
            window.innerWidth,
        ]);
        expect(widths).toEqual([390, 390]);
    } finally {
        await page.close();
    }
});

test('every pinned scene reaches the bottom when a phone browser hides its toolbar', async ({
    page,
}) => {
    const screen = { height: 760, width: 440 };
    const toolbar = 100;
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize(screen);
    await page.goto('/');
    await page.addStyleTag({
        content: `.app-home, .app-home__hero { --stage-overhang: ${toolbar}px !important; }`,
    });
    await expect(page.locator('.hero-words')).toBeInViewport({ ratio: 1 });
    await page.locator('.recordings').scrollIntoViewIfNeeded();
    const canvases = page.locator('.app-home canvas');
    await expect(canvases).toHaveCount(5);
    await expect
        .poll(() =>
            canvases.evaluateAll((elements) =>
                elements.map((element) => element.clientHeight),
            ),
        )
        .toEqual(Array.from({ length: 5 }, () => screen.height + toolbar));
});

test('the hero turns the watch over between its two halves', async ({
    page,
}) => {
    await page.goto('/');
    const hero = page.locator('.app-home__hero');
    const trader = hero.getByRole('button', { name: /^trader/i });
    const engineer = hero.getByRole('button', { name: /^engineer/i });
    await expect(trader).toHaveAttribute('aria-pressed', 'true');
    await engineer.click();
    await expect(engineer).toHaveAttribute('aria-pressed', 'true');
    await expect(trader).toHaveAttribute('aria-pressed', 'false');
    await trader.click();
    await expect(trader).toHaveAttribute('aria-pressed', 'true');
});

for (const viewport of [
    { height: 390, width: 844 },
    { height: 667, width: 375 },
    { height: 900, width: 1440 },
]) {
    test(`the hero shows both roles at once at ${viewport.width}x${viewport.height}`, async ({
        page,
    }) => {
        await page.setViewportSize(viewport);
        await page.goto('/');
        const hero = page.locator('.app-home__hero');
        for (const element of [
            hero.getByRole('button', { name: /^trader/i }),
            hero.getByRole('button', { name: /^engineer/i }),
        ])
            await expect(element).toBeInViewport({ ratio: 1 });
    });
}

test('the homepage keeps a drawn watch and every section without WebGL', async ({
    page,
}) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => {
        errors.push(error.message);
    });
    await withoutWebGl(page);
    await page.goto('/');
    await expect(
        page.locator('.app-home__hero').getByText(/^NYSE (OPEN|CLOSED)$/),
    ).toBeVisible();
    await expect(
        page.getByRole('heading', { name: 'Sensor Hub.' }),
    ).toBeVisible();
    expect(errors).toEqual([]);
});

for (const viewport of [
    { height: 650, width: 1366 },
    { height: 720, width: 1280 },
    { height: 790, width: 1440 },
    { height: 667, width: 375 },
]) {
    test(`the pinned Sensor Hub keeps its words on screen at ${viewport.width}x${viewport.height}`, async ({
        page,
    }) => {
        await page.setViewportSize(viewport);
        await page.goto('/');
        const section = page.locator('#sensor-hub');
        const words = [
            section.getByRole('heading', { name: 'Sensor Hub.' }),
            section.getByText(/^Devices made by me/),
        ];
        for (const share of [0.05, 0.5, 0.95]) {
            await scrollThrough(section, share);
            for (const element of words)
                await expect(element).toBeInViewport({ ratio: 1 });
        }
    });
}

for (const viewport of [
    { height: 650, width: 1366 },
    { height: 768, width: 1024 },
    { height: 900, width: 1440 },
]) {
    test(`the recording player stays usable while the headphones come apart at ${viewport.width}x${viewport.height}`, async ({
        page,
    }) => {
        await page.setViewportSize(viewport);
        await page.goto('/#recordings');
        const recorder = page.locator('.app-recording');
        await expect(recorder.locator('canvas')).toBeAttached({
            timeout: 10_000,
        });
        const bounds = await recorder.boundingBox();
        expect(bounds?.height).toBeGreaterThan(viewport.height * 2.5);
        for (const share of [0.05, 0.5, 0.95]) {
            await scrollThrough(recorder, share);
            await expect(
                recorder.getByRole('button', { name: 'Download recording' }),
            ).toBeInViewport({ ratio: 1 });
            await expect(recorder.getByRole('searchbox')).toBeInViewport({
                ratio: 1,
            });
            await recorder.getByRole('searchbox').click();
        }
    });
}

test('a long recording list scrolls inside the pinned player on a short screen', async ({
    page,
}) => {
    await page.setViewportSize({ height: 650, width: 1366 });
    await page.goto('/#recordings');
    const recorder = page.locator('.app-recording');
    const items = recorder.locator('.app-recording__list-items');
    await expect(items).toBeVisible({ timeout: 10_000 });
    await items.evaluate((list) => {
        const [first] = list.children;
        if (!first) throw new Error('The recording list is empty');
        for (let count = 0; count < 12; count++)
            list.append(first.cloneNode(true));
    });
    await scrollThrough(recorder, 0.5);
    await expect(
        recorder.getByRole('button', { name: 'Download recording' }),
    ).toBeInViewport({ ratio: 1 });
    await expect(recorder.locator('.app-recording__list')).toBeInViewport({
        ratio: 1,
    });
});

test('the recorder shows its video beside the player without WebGL', async ({
    page,
}) => {
    await withoutWebGl(page);
    await page.goto('/#recordings');
    const recorder = page.locator('.app-recording');
    await expect(recorder.locator('video')).toBeVisible({ timeout: 10_000 });
    await expect(recorder.locator('canvas')).toHaveCount(0);
    const bounds = await recorder.boundingBox();
    const viewport = page.viewportSize();
    if (!bounds || !viewport) throw new Error('The recorder is not visible');
    expect(bounds.height).toBeLessThan(viewport.height);
});

test('reduced motion keeps the headphones still beside the player', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#recordings');
    const recorder = page.locator('.app-recording');
    await expect(recorder.locator('canvas')).toHaveCSS('opacity', '1', {
        timeout: 10_000,
    });
    const bounds = await recorder.boundingBox();
    const viewport = page.viewportSize();
    if (!bounds || !viewport) throw new Error('The recorder is not visible');
    expect(bounds.height).toBeLessThan(viewport.height);
});

test('reduced motion removes the pinned scrolling and still shows both halves', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const hero = page.locator('.app-home__hero');
    const viewport = page.viewportSize();
    const bounds = await hero.boundingBox();
    expect(bounds?.height).toBe(viewport?.height);
    const before = await page.evaluate(() => window.scrollY);
    const engineer = hero.getByRole('button', { name: /^engineer/i });
    await engineer.click();
    await expect(engineer).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

async function expectEveryStageDrawn(page: Page): Promise<void> {
    const canvases = page.locator('canvas');
    await page.locator('#recordings').scrollIntoViewIfNeeded();
    await expect(canvases).toHaveCount(STAGE_COUNT, { timeout: 10_000 });
    for (let index = 0; index < STAGE_COUNT; index++) {
        const canvas = canvases.nth(index);
        await canvas.scrollIntoViewIfNeeded();
        await expect(canvas).toHaveCSS('opacity', '1', {
            timeout: 10_000,
        });
        await expect
            .poll(() => paintedShare(canvas), {
                message: `3D scene ${index + 1} is drawn`,
                timeout: 10_000,
            })
            .toBeGreaterThan(0.01);
    }
    await expect(page.locator('.drive')).toHaveAttribute('data-stage', 'ready');
    await expect(
        page
            .locator('.record-stage')
            .getByText('https://open.spotify.com/track/'),
    ).toBeVisible({ timeout: 10_000 });
}

async function findButton(
    page: Page,
    canvas: Locator,
    { height, width, x, y }: Record<'height' | 'width' | 'x' | 'y', number>,
): Promise<Record<'x' | 'y', number>> {
    const spot = await canvas.evaluate(
        (element, area) => {
            if (!(element instanceof HTMLCanvasElement)) return null;
            const step = 8;
            for (let down = area.y; down < area.y + area.height; down += step)
                for (
                    let across = area.x;
                    across < area.x + area.width;
                    across += step
                ) {
                    element.dispatchEvent(
                        new PointerEvent('pointermove', {
                            clientX: across,
                            clientY: down,
                        }),
                    );
                    if (element.style.cursor === 'pointer')
                        return { x: across, y: down };
                }
            return null;
        },
        { height, width, x, y },
    );
    if (spot === null) throw new Error('No button on the record player');
    await page.mouse.move(spot.x, spot.y);
    return spot;
}

async function leftOf(row: Locator): Promise<number> {
    return row.evaluate((element) => element.getBoundingClientRect().left);
}

async function paintedShare(canvas: Locator): Promise<number> {
    return canvas.evaluate(async (element) => {
        if (!(element instanceof HTMLCanvasElement)) return 0;
        await new Promise(requestAnimationFrame);
        const copy = document.createElement('canvas');
        copy.width = 64;
        copy.height = 64;
        const pen = copy.getContext('2d');
        if (pen === null) return 0;
        pen.drawImage(element, 0, 0, copy.width, copy.height);
        const { data } = pen.getImageData(0, 0, copy.width, copy.height);
        const alphas = data.filter((_value, index) => index % 4 === 3);
        return alphas.filter((alpha) => alpha > 0).length / alphas.length;
    });
}

async function restingLeft(row: Locator): Promise<number> {
    let left = NaN;
    await expect(async () => {
        const previous = left;
        left = await leftOf(row);
        expect(Math.abs(left - previous)).toBeLessThan(0.5);
    }).toPass({ intervals: [150], timeout: 10_000 });
    return left;
}

async function scrollThrough(section: Locator, share: number): Promise<void> {
    await section.evaluate((element, progress) => {
        const { height, top } = element.getBoundingClientRect();
        window.scrollTo({
            behavior: 'instant',
            top:
                window.scrollY + top + (height - window.innerHeight) * progress,
        });
    }, share);
}

async function topOf(element: Locator): Promise<number> {
    return element.evaluate((node) => node.getBoundingClientRect().top);
}

async function withoutWebGl(page: Page): Promise<void> {
    await page.addInitScript(() => {
        for (const { prototype } of [HTMLCanvasElement, OffscreenCanvas]) {
            const original = Object.getOwnPropertyDescriptor(
                prototype,
                'getContext',
            );
            Object.defineProperty(prototype, 'getContext', {
                value(this: unknown, kind: string, options: unknown) {
                    if (kind === 'webgl2') return null;
                    const open: unknown = original?.value;
                    if (typeof open !== 'function') return null;
                    return Reflect.apply(open, this, [
                        kind,
                        options,
                    ]) as unknown;
                },
            });
        }
    });
}
