import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Footer from '~/app/[locale]/(app)/_components/Footer';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { siteContent } from '~/lib/site/content';
import { HOME_SECTIONS } from '~/lib/site/homeSections';
import { routes } from '~/lib/site/routes';

import { resolveServerTree } from './resolveServerTree';

const navigation = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({
    usePathname: () => navigation.pathname,
    useRouter: vi.fn(),
}));
vi.mock('next/cache', () => ({ cacheLife: vi.fn() }));

const FROZEN_NOW = new Date('2026-10-18T12:00:00Z');
const COPYRIGHT = `© 2026 ${siteContent.manifest.name}`;

const { t } = textIn(Locale.English, 'site.footer');

describe('Footer', () => {
    let container: HTMLDivElement;
    let root: Root;

    async function render() {
        const tree = await resolveServerTree(<Footer />);
        act(() => {
            root.render(tree);
        });
    }

    function wordStyles(word: string): string[] {
        return [...footer().querySelectorAll(':scope [aria-hidden] span')]
            .filter(
                (span) =>
                    span.childElementCount === 0 && span.textContent === word,
            )
            .map((span) => span.className);
    }

    function footer(): HTMLElement {
        const footers = container.querySelectorAll('footer');
        expect(footers).toHaveLength(1);
        const [only] = footers;
        if (only === undefined) throw new Error('no footer rendered');
        return only;
    }

    function linksIn(label: string): HTMLAnchorElement[] {
        return [
            ...footer().querySelectorAll<HTMLAnchorElement>(
                `nav[aria-label="${CSS.escape(label)}"] a`,
            ),
        ];
    }

    beforeEach(() => {
        navigation.pathname = routes.home;
        vi.useFakeTimers({ now: FROZEN_NOW, toFake: ['Date'] });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('ends every page with the full closing footer', async () => {
        await render();

        const element = footer();
        const contact = [
            ...element.querySelectorAll<HTMLAnchorElement>('a'),
        ].find((link) => link.textContent === t('contactMe'));
        expect(contact?.getAttribute('href')).toBe(routes.contact);
        for (const label of ['Index', 'Elsewhere', 'Fine print']) {
            expect(linksIn(label).length).toBeGreaterThan(0);
        }
        expect(element.textContent).toContain(COPYRIGHT);
        for (const word of [t('marqueeTrader'), t('marqueeEngineer')]) {
            expect(element.textContent).toContain(word);
        }
    });

    it('does not invite to the contact page on the contact page itself', async () => {
        navigation.pathname = routes.contact;
        await render();

        expect(
            footer().querySelector(`a[href="${CSS.escape(routes.contact)}"]`),
        ).toBeNull();
        expect(footer().querySelector('h2')).toBeNull();
        expect(linksIn(t('elsewhere'))).not.toHaveLength(0);
    });

    it.each([routes.contact, routes.legal.terms])(
        'keeps the moving line off %s',
        async (pathname) => {
            navigation.pathname = pathname;
            await render();

            expect(wordStyles(t('marqueeTrader'))).toEqual([]);
        },
    );

    it('always fills Trader, leaves Engineer outlined and reacts to neither', async () => {
        await render();

        const trader = wordStyles(t('marqueeTrader'));
        const engineer = wordStyles(t('marqueeEngineer'));
        expect(trader).toHaveLength(6);
        expect(engineer).toHaveLength(6);
        expect(new Set(trader)).toEqual(new Set(['text-ink']));
        for (const style of engineer) {
            expect(style).toContain('text-transparent');
            expect(style).not.toContain('hover:');
        }
    });

    it('centres the way to reach me above one row of links', async () => {
        await render();

        const hrefs = (label: string) =>
            linksIn(label).map((link) => link.getAttribute('href'));
        expect(linksIn(t('index'))).toHaveLength(HOME_SECTIONS.length);
        expect(hrefs(t('finePrint'))).toEqual([
            routes.legal.privacy,
            routes.legal.terms,
        ]);
        expect(hrefs(t('elsewhere'))).toEqual(
            siteContent.socialLinks.map((profile) => profile.url),
        );
        expect(
            linksIn(t('elsewhere')).map((link) =>
                link.getAttribute('aria-label'),
            ),
        ).toEqual(siteContent.socialLinks.map((profile) => profile.title));
        expect(footer().textContent).not.toContain('07');
    });
});
