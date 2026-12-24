import { describe, expect, it } from 'vitest';

import { EmailVerificationEmail } from '~/lib/email/messages/email-verification';
import { MagicLinkEmail } from '~/lib/email/messages/magic-link';
import { PasswordResetEmail } from '~/lib/email/messages/password-reset';
import { SITE_NAME } from '~/lib/site/siteName';

const URL = 'https://sadra.nl/api/auth/link?token=abc';
const CODE = '481920';
const SIGN_UP = { at: new Date('2026-12-24T00:10:00Z'), code: CODE };

describe('authentication link lifetimes in email copy', () => {
    it('states the five-minute sign-in link lifetime', async () => {
        const html = await new MagicLinkEmail('a@b.test', URL, CODE).render();
        expect(html).toContain('This link expires in 5 minutes');
        expect(html).not.toContain('24 hours');
    });

    it('keeps the one-hour link apart from the five-minute code', async () => {
        const html = await new EmailVerificationEmail(
            'a@b.test',
            URL,
            SIGN_UP,
        ).render();
        expect(html).toContain('This link expires in 1 hour');
        expect(html).toContain('The code expires in 5 minutes');
        expect(html).not.toContain('24 hours');
    });

    it('states the one-hour reset link lifetime', async () => {
        const html = await new PasswordResetEmail('a@b.test', URL).render();
        expect(html).toContain('This link expires in 1 hour');
    });
});

describe('codes in email copy', () => {
    it.each([
        new MagicLinkEmail('a@b.test', URL, CODE),
        new EmailVerificationEmail('a@b.test', URL, SIGN_UP),
    ])('shows an unbroken code outside the subject', async (email) => {
        const [html, text] = await Promise.all([
            email.render(),
            email.renderText(),
        ]);
        expect(html).toContain(`>${CODE}<`);
        expect(text).toMatch(new RegExp(`code to [^:]+:\\s+${CODE}\\s`, 'u'));
        expect(email.subject).not.toContain(CODE);
    });

    it('leaves the code out when the link changes an address', async () => {
        const text = await new EmailVerificationEmail(
            'a@b.test',
            URL,
            null,
        ).renderText();
        expect(text).not.toMatch(/\bcode\b/iu);
    });
});

describe('a sign-up by somebody else', () => {
    it('names the sign-up and offers the way that removes its access', async () => {
        const text = await new EmailVerificationEmail(
            'a@b.test',
            URL,
            SIGN_UP,
        ).renderText();
        const line = text.replaceAll(/\s+/gu, ' ');
        expect(line).toContain(
            `An account for a@b.test was created on ${SITE_NAME} on 24 December 2026 at 00:10 UTC.`,
        );
        expect(line).toContain("Wasn't you? Don't use the link or the code");
        expect(line).toContain('/login/email');
    });

    it('says nothing about a sign-up when an address changes', async () => {
        const text = await new EmailVerificationEmail(
            'a@b.test',
            URL,
            null,
        ).renderText();
        expect(text).not.toContain('was created');
        expect(text).toContain('safely ignore');
    });
});
