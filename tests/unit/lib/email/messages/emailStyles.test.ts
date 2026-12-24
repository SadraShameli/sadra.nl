import { describe, expect, it } from 'vitest';

import { EmailKind } from '~/lib/email/EmailKind';
import { AccountDeletionEmail } from '~/lib/email/messages/account-deletion';
import { ContactFormEmail } from '~/lib/email/messages/contact-form';
import { DeviceCreatedEmail } from '~/lib/email/messages/device-created';
import { EmailChangeConfirmationEmail } from '~/lib/email/messages/email-change-confirmation';
import { EmailVerificationEmail } from '~/lib/email/messages/email-verification';
import { LocationCreatedEmail } from '~/lib/email/messages/location-created';
import { LoudnessAlertEmail } from '~/lib/email/messages/loudness-alert';
import { MagicLinkEmail } from '~/lib/email/messages/magic-link';
import { PasswordResetEmail } from '~/lib/email/messages/password-reset';
import { ReadingCreatedEmail } from '~/lib/email/messages/reading-created';
import { RecordingCreatedEmail } from '~/lib/email/messages/recording-created';
import { SignUpNotificationEmail } from '~/lib/email/messages/signup-notification';
import { EMAIL_COLORS } from '~/lib/email/templates/EmailPalette';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

const TEXT = textIn(Locale.English, 'email');
const TO = 'a@b.test';
const URL = 'https://sadra.nl/api/auth/link?token=abc';
const CODE = '481920';
const SIGN_UP = { at: new Date('2026-12-24T00:10:00Z'), code: CODE };

const LINK_EMAILS = [
    new AccountDeletionEmail(TEXT, TO, URL),
    new EmailChangeConfirmationEmail(TEXT, TO, 'new@b.test', URL),
    new EmailVerificationEmail(TEXT, TO, URL, SIGN_UP),
    new MagicLinkEmail(TEXT, TO, URL, CODE),
    new PasswordResetEmail(TEXT, TO, URL),
];

const EMAILS = [
    ...LINK_EMAILS,
    new ContactFormEmail(TO, 'Ann', 'ann@b.test', '127.0.0.1', 'Hello'),
    new DeviceCreatedEmail(TEXT, TO, { deviceId: 1, deviceName: 'Hall' }),
    new LocationCreatedEmail(TEXT, TO, { locationId: 1, locationName: 'Home' }),
    new LoudnessAlertEmail(TEXT, TO, { threshold: 70, value: 82 }),
    new ReadingCreatedEmail(TEXT, TO, {
        sensorReadings: [{ name: 'Loudness', unit: 'dB', value: 40 }],
    }),
    new RecordingCreatedEmail(TEXT, TO, {
        durationSeconds: 4,
        fileName: 'a.wav',
    }),
    new SignUpNotificationEmail(TO, 'ann@b.test', 'Ann'),
];

const CLASS_ATTRIBUTE = /\sclass="([^"]*)"/gu;
const FONT_FAMILY = /font-family:([^;"]+)/gu;
const VALID_FONT_NAME = /^(?:'[^']+'|[a-z][\w-]*(?: [a-z][\w-]*)*)$/iu;

function rgb(hex: string): string {
    const channels = [1, 3, 5].map((start) =>
        Number.parseInt(hex.slice(start, start + 2), 16),
    );
    return `rgb(${channels.join(',')})`;
}

describe('email styles', () => {
    it('covers every kind of email', () => {
        expect(new Set(EMAILS.map(({ kind }) => kind))).toEqual(
            new Set(Object.values(EmailKind)),
        );
    });

    it.each(EMAILS)('turns every class of $kind into styles', async (email) => {
        const html = await email.render();
        expect(
            html
                .matchAll(CLASS_ATTRIBUTE)
                .map(([, names]) => names)
                .toArray(),
        ).toEqual([]);
    });

    it.each(EMAILS)(
        'gives $kind font names a browser accepts',
        async (email) => {
            const html = await email.render();
            const names = html
                .replaceAll('&quot;', "'")
                .matchAll(FONT_FAMILY)
                .flatMap(([, families = '']) => families.split(','))
                .map((name) => name.trim())
                .toArray();
            expect(names).toContain('Bodoni Moda');
            for (const name of names) expect(name).toMatch(VALID_FONT_NAME);
        },
    );

    it.each(LINK_EMAILS)(
        'shows the link of $kind as a filled button',
        async (email) => {
            const html = await email.render();
            const button = /<a[^>]*token=abc[^>]*>/u.exec(html)?.[0] ?? '';
            const fill =
                email.kind === EmailKind.AccountDeletion
                    ? EMAIL_COLORS.danger
                    : EMAIL_COLORS.camel;
            expect(button).toContain(`background-color:${rgb(fill)}`);
            expect(button).toContain(`color:${rgb(EMAIL_COLORS['on-camel'])}`);
        },
    );
});
