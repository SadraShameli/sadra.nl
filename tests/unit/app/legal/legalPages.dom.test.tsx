import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import PrivacyPage from '~/app/[locale]/(app)/legal/privacy/page';
import TermsPage from '~/app/[locale]/(app)/legal/terms/page';
import { routes } from '~/lib/site/routes';

import { hrefOf, render, unmountAll } from '../auth/authScreen';

const PAGES = [
    ['privacy policy', PrivacyPage, 'Privacy policy'],
    ['terms of use', TermsPage, 'Terms of use'],
] as const;

function headings(): { level: number; text: string }[] {
    return [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map(
        ({ tagName, textContent }) => ({
            level: Number(tagName.slice(1)),
            text: textContent,
        }),
    );
}

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});

afterEach(async () => {
    await unmountAll();
    vi.unstubAllGlobals();
});

describe('legal pages', () => {
    it.each(PAGES)(
        'gives the %s one h1, sections right below it and unique ids',
        async (_, page, title) => {
            await render(await page());
            const [first, ...sections] = headings();
            expect(first).toEqual({ level: 1, text: title });
            expect(sections.length).toBeGreaterThan(3);
            for (const { level, text } of sections) {
                expect(level).toBe(2);
                expect(text).not.toBe('');
            }
            const ids = [...document.querySelectorAll('[id]')].map(
                ({ id }) => id,
            );
            expect(new Set(ids).size).toBe(ids.length);
        },
    );

    it('links the two documents to each other and to the contact page', async () => {
        await render(await PrivacyPage());
        expect(hrefOf('Terms of use')).toBe(routes.legal.terms);
        expect(hrefOf('contact page')).toBe(routes.contact);
        await unmountAll();
        await render(await TermsPage());
        expect(hrefOf('Privacy policy')).toBe(routes.legal.privacy);
    });

    it.each(PAGES)(
        'ends the card of the %s with the link to the other document',
        async (_, page) => {
            await render(await page());
            const card = document.querySelector('.object-card');
            expect(card?.lastElementChild?.getAttribute('aria-label')).toBe(
                'Legal',
            );
        },
    );

    it('dates both pages and names where the database is', async () => {
        await render(await PrivacyPage());
        const text = document.body.textContent;
        expect(text).toContain('Last updated: 26 Dec 2026');
        expect(text).toContain(
            'The site and its database run on a server in the EU that I rent and manage myself.',
        );
        expect(text).not.toContain('Aiven');
        await unmountAll();
        await render(await TermsPage());
        expect(document.body.textContent).toContain(
            'Last updated: 25 Dec 2026',
        );
    });

    it('lists every kind of data with its own icon', async () => {
        await render(await PrivacyPage());
        const items = [...document.querySelectorAll('.legal-list > li')];
        const names = items.map(
            (item) => item.querySelector(':scope strong')?.textContent,
        );
        expect(new Set(names).size).toBe(items.length);
        expect(document.querySelectorAll('.legal-list svg')).toHaveLength(
            items.length,
        );
    });
});
