import { describe, expect, it, vi } from 'vitest';

import { mailText } from '~/lib/auth/mailText';
import { MagicLinkEmail } from '~/lib/email/messages/magic-link';
import { Locale } from '~/lib/i18n/Locale';
import { LOCALE_HEADER } from '~/lib/i18n/localeHeader';

vi.mock('server-only', () => ({}));

function localeOf(headers: Record<string, string>): Locale {
    return mailText({ headers: new Headers(headers) }).format.locale;
}

describe('the language of account mail', () => {
    it('is the language of the page that asked for it', () => {
        expect(localeOf({ [LOCALE_HEADER]: 'nl' })).toBe(Locale.Dutch);
        expect(
            localeOf({ cookie: 'NEXT_LOCALE=nl', [LOCALE_HEADER]: 'en' }),
        ).toBe(Locale.English);
    });

    it('is the saved language when an emailed link asked for it', () => {
        expect(localeOf({ cookie: 'a=1; NEXT_LOCALE=nl' })).toBe(Locale.Dutch);
        expect(localeOf({ cookie: 'NEXT_LOCALE=xx' })).toBe(Locale.English);
    });

    it.each([
        ['/nl/profile/account', Locale.Dutch],
        ['/en/profile/account', Locale.English],
    ])(
        'keeps the language of the approval link %s for the next mail',
        (callbackUrl, locale) => {
            const link = new URL('https://x.test/api/auth/verify-email');
            link.searchParams.set('callbackURL', callbackUrl);
            const other = locale === Locale.Dutch ? 'en' : 'nl';
            const headers = new Headers({
                'accept-language': other,
                cookie: `NEXT_LOCALE=${other}`,
            });
            expect(mailText({ headers }, link.href).format.locale).toBe(locale);
        },
    );

    it('is the language of the browser when nothing was chosen', () => {
        expect(localeOf({ 'accept-language': 'nl-NL,nl;q=0.9,en;q=0.8' })).toBe(
            Locale.Dutch,
        );
        expect(
            localeOf({ 'accept-language': 'fr;q=1,nl;q=0.4,en;q=0.8' }),
        ).toBe(Locale.English);
        expect(localeOf({ 'accept-language': 'fr' })).toBe(Locale.English);
    });

    it('is English without a request', () => {
        expect(mailText(undefined).format.locale).toBe(Locale.English);
    });

    it('writes the whole Dutch mail', async () => {
        const text = mailText({
            headers: new Headers({ [LOCALE_HEADER]: 'nl' }),
        });
        const mail = new MagicLinkEmail(
            text,
            'a@b.test',
            'https://x.test/',
            '204815',
        );
        const html = await mail.render();

        expect(mail.subject).toMatch(/^Inloggen bij /u);
        expect(html).toContain('lang="nl"');
        expect(html).toContain('Deze link verloopt over 5 minuten.');
        expect(html).toContain('Dan kun je deze e-mail gerust negeren.');
    });
});
