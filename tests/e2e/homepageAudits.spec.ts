import { expect, type Locator, type Page, test } from '@playwright/test';

const MAX_POSTER_BYTES = 64 * 1024;
const MAX_POSTER_WIDTH = 1200;
const MAX_POSTER_HEIGHT = 900;

test('the Sensor Hub menu opens its portfolio tab across pages and after another selection', async ({
    page,
}) => {
    await page.goto('/portfolio');
    const menu = page.getByRole('navigation', { exact: true, name: 'Main' });
    const portfolio = page.locator('#portfolio');
    for (let navigation = 0; navigation < 2; navigation++) {
        await menu
            .getByRole('button', { exact: true, name: 'Sensor Hub' })
            .click();
        await menu.getByRole('link', { name: /^sensor hub$/i }).click();
        await expect(page).toHaveURL(/\?project=sensor-hub#portfolio$/);
        await expect(
            portfolio.getByRole('tab', { exact: true, name: 'Sensor Hub' }),
        ).toHaveAttribute('aria-selected', 'true');
        await portfolio
            .getByRole('tab', { exact: true, name: 'Mino Markt' })
            .click();
        await expect(page).toHaveURL(/\?project=mino-markt#portfolio$/);
    }
    await page.reload();
    await expect(
        portfolio.getByRole('tab', { exact: true, name: 'Mino Markt' }),
    ).toHaveAttribute('aria-selected', 'true');
});

test('the portfolio showcase supports project selection and keyboard navigation', async ({
    page,
}) => {
    await page.goto('/');
    const portfolio = page.locator('#portfolio');
    await expect(
        portfolio.getByRole('tablist', { name: 'Selected projects' }),
    ).toBeVisible();
    await expect(
        portfolio.getByRole('tabpanel', { exact: true, name: 'TradingBot' }),
    ).toBeVisible();
    await expect(portfolio.getByRole('tab')).toHaveText([
        'TradingBot',
        'Sensor Hub',
        'Project A.I.',
        'Mino Markt',
    ]);
    await portfolio
        .getByRole('tab', { exact: true, name: 'TradingBot' })
        .press('ArrowRight');
    await expect(
        portfolio.getByRole('tabpanel', { exact: true, name: 'Sensor Hub' }),
    ).toBeVisible();
    await portfolio
        .getByRole('tab', { exact: true, name: 'Sensor Hub' })
        .press('ArrowRight');
    const robot = portfolio.getByRole('tabpanel', {
        exact: true,
        name: 'Project A.I.',
    });
    await expect(robot).toBeVisible();
    await expect(
        robot.getByRole('link', { name: 'View project' }),
    ).toHaveAttribute('href', 'https://github.com/SadraShameli/ProjectAI');
    await portfolio
        .getByRole('tab', { exact: true, name: 'Mino Markt' })
        .click();
    const market = portfolio.getByRole('tabpanel', {
        exact: true,
        name: 'Mino Markt',
    });
    await expect(market).toBeVisible();
    await expect(market.getByRole('list')).toHaveCount(0);
    await expect(
        portfolio.getByRole('link', { name: 'Explore the portfolio' }),
    ).toHaveAttribute('href', '/portfolio');
    await expect(
        page
            .getByRole('navigation', { exact: true, name: 'Index' })
            .getByRole('link', {
                exact: true,
                name: 'Portfolio',
            }),
    ).toHaveAttribute('href', '/#portfolio');
});

test('the gallery starts continuous scrolling on entry and stops at the end', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const gallery = page.locator('[aria-roledescription="carousel"]');
    const play = gallery.getByRole('button', {
        exact: true,
        name: 'Play slideshow',
    });
    const pause = gallery.getByRole('button', {
        exact: true,
        name: 'Pause slideshow',
    });
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await gallery.scrollIntoViewIfNeeded();
    await expect(pause).toHaveAttribute('aria-pressed', 'true');
    const firstImage = gallery.locator('img').first();
    const initial = await firstImage.boundingBox();
    if (!initial) throw new Error('The first gallery image is not visible');
    await expect
        .poll(
            async () => {
                const bounds = await firstImage.boundingBox();
                return bounds?.x;
            },
            { timeout: 2500 },
        )
        .toBeLessThan(initial.x - 10);
    await pause.click();
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await play.click();
    const next = gallery.getByRole('button', {
        exact: true,
        name: 'Next photo',
    });
    const imageCount = await gallery.locator('img').count();
    for (
        let index = 0;
        index < imageCount && (await next.isEnabled());
        index++
    ) {
        await next.click();
    }
    await expect(next).toBeDisabled();
    await expect(play).toBeDisabled();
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
    await expect
        .poll(() =>
            requests.some((path) => path.includes('getRecordingsNoFile')),
        )
        .toBe(true);
});

test('portfolio images use responsive cached variants and entries stay readable without scripts', async ({
    baseURL,
    browser,
}) => {
    const page = await browser.newPage({
        baseURL,
        javaScriptEnabled: false,
        viewport: { height: 900, width: 1440 },
    });
    try {
        await page.goto('/portfolio');
        const entry = page.locator('.app-portfolio__entry').first();
        const image = entry.locator('img');
        await expect(entry.locator('..')).toHaveCSS('opacity', '1');
        await expect(image).toHaveAttribute('srcset', /\/_next\/image\?/u);
        await expect(image).toHaveAttribute('loading', 'lazy');
        const width = await image.evaluate(
            (element: HTMLImageElement) => element.naturalWidth,
        );
        expect(width).toBeGreaterThan(0);
        expect(width).toBeLessThanOrEqual(640);
    } finally {
        await page.close();
    }
});

test('the hero turns the watch over between its two halves', async ({
    page,
}) => {
    await page.goto('/');
    const hero = page.locator('.app-home__hero');
    const trader = hero.getByRole('button', { name: /^daytrader/i });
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
    test(`the hero shows both roles, its text and its button at once at ${viewport.width}x${viewport.height}`, async ({
        page,
    }) => {
        await page.setViewportSize(viewport);
        await page.goto('/');
        const hero = page.locator('.app-home__hero');
        await expect(hero.getByRole('link')).toHaveCount(1);
        for (const element of [
            hero.getByRole('button', { name: /^daytrader/i }),
            hero.getByRole('button', { name: /^engineer/i }),
            hero.getByText(/^Futures daytrader and software engineer/),
            hero.getByRole('link', { name: 'See the tools' }),
        ])
            await expect(element).toBeInViewport({ ratio: 1 });
    });
}

test('the hero shows a rendered watch before any script has run', async ({
    baseURL,
    browser,
    request,
}) => {
    const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
    try {
        await page.goto('/');
        const image = await page
            .locator('.hero-watch-poster')
            .evaluate(
                (poster) =>
                    getComputedStyle(poster, '::before').backgroundImage,
            );
        const source = /url\("(?<source>[^"]+)"\)/.exec(image)?.groups?.source;
        if (source === undefined)
            throw new Error('The hero has no watch image');
        const response = await request.get(source);
        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toBe('image/webp');
    } finally {
        await page.close();
    }
});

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
        page.getByRole('heading', { name: 'This is Sensor Hub.' }),
    ).toBeVisible();
    expect(errors).toEqual([]);
});

for (const viewport of [
    { height: 650, width: 1366 },
    { height: 720, width: 1280 },
    { height: 790, width: 1440 },
    { height: 667, width: 375 },
]) {
    test(`the pinned Sensor Hub keeps its link on screen at ${viewport.width}x${viewport.height}`, async ({
        page,
    }) => {
        await page.setViewportSize(viewport);
        await page.goto('/');
        const section = page.locator('#sensor-hub');
        const link = section.getByRole('link', {
            name: 'See the live readings',
        });
        for (const share of [0.05, 0.5, 0.95]) {
            await scrollThrough(section, share);
            await expect(link).toBeInViewport({ ratio: 1 });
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
        expect(bounds?.height).toBeGreaterThan(viewport.height * 3);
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
    await hero.getByRole('button', { name: /^engineer/i }).click();
    await expect(hero.getByText(/^Turn the watch over/)).toHaveCSS(
        'opacity',
        '1',
    );
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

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

async function withoutWebGl(page: Page): Promise<void> {
    await page.addInitScript(() => {
        const original = Object.getOwnPropertyDescriptor(
            HTMLCanvasElement.prototype,
            'getContext',
        );
        Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
            value(this: HTMLCanvasElement, kind: string, options: unknown) {
                if (kind === 'webgl2') return null;
                const open: unknown = original?.value;
                if (typeof open !== 'function') return null;
                return Reflect.apply(open, this, [kind, options]) as unknown;
            },
        });
    });
}
