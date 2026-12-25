import { type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OAuthProvider } from '~/app/[locale]/(auth)/_components/OAuthProvider';
import { savePendingEmail } from '~/app/[locale]/(auth)/_components/pendingEmail';
import { ForgotPasswordScreen } from '~/app/[locale]/(auth)/forgot-password/ForgotPasswordScreen';
import { CodeForm } from '~/app/[locale]/(auth)/login/code/CodeForm';
import { EmailLinkForm } from '~/app/[locale]/(auth)/login/email/EmailLinkForm';
import { LoginForm } from '~/app/[locale]/(auth)/login/LoginForm';
import { ResetPasswordScreen } from '~/app/[locale]/(auth)/reset-password/ResetPasswordScreen';
import { SignupForm } from '~/app/[locale]/(auth)/signup/SignupForm';
import { AuthErrorCode } from '~/lib/auth/AuthErrorCode';
import { EmailLink } from '~/lib/auth/EmailLink';
import { Locale } from '~/lib/i18n/Locale';
import { routes } from '~/lib/site/routes';

import { withPageMessages } from '../../../stubs/withMessages';
import { render, submitForm, typeInto, unmountAll } from './authScreen';

const auth = vi.hoisted(() => ({
    emailOtp: vi.fn(),
    magicLink: vi.fn(),
}));

vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));
vi.mock('~/lib/auth/client', () => ({
    authClient: {
        signIn: { emailOtp: auth.emailOtp, magicLink: auth.magicLink },
    },
}));

const EMAIL = 'owner@example.com';

function inDutch(screen: ReactNode): Promise<void> {
    return render(withPageMessages(Locale.Dutch, ['auth'], screen));
}

function pageText(): string {
    return document.body.textContent;
}

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    auth.magicLink.mockResolvedValue({ error: null });
});

afterEach(async () => {
    await unmountAll();
    sessionStorage.clear();
    vi.unstubAllGlobals();
});

describe('account screens in Dutch', () => {
    it.each([
        {
            screen: <LoginForm providers={[OAuthProvider.Google]} />,
            texts: ['Inloggen', 'Doorgaan met Google', 'Geen account?'],
        },
        {
            screen: <SignupForm providers={[]} />,
            texts: ['Registreren', 'Heb je al een account? Inloggen'],
        },
        {
            screen: <ForgotPasswordScreen isSent={Promise.resolve(false)} />,
            texts: ['Wachtwoord vergeten?', 'om een resetlink te krijgen'],
        },
        {
            screen: <ResetPasswordScreen token={Promise.resolve('token')} />,
            texts: [
                'Nieuw wachtwoord',
                'Minstens 12 tekens (niet voldaan)',
                'Lastig te raden (niet voldaan)',
            ],
        },
    ])('writes $texts.0', async ({ screen, texts }) => {
        await inDutch(screen);
        for (const text of texts) expect(pageText()).toContain(text);
    });

    it('mails a link that comes back to the Dutch pages', async () => {
        await inDutch(<EmailLinkForm />);
        expect(pageText()).toContain('De link werkt 5 minuten.');
        await typeInto('email', EMAIL);
        await submitForm();
        await vi.waitFor(() => {
            expect(auth.magicLink).toHaveBeenCalledWith({
                callbackURL: '/nl',
                email: EMAIL,
                errorCallbackURL: `/nl${routes.auth.error}`,
            });
        });
    });

    it('explains too many codes in Dutch', async () => {
        auth.emailOtp.mockResolvedValue({
            error: { code: AuthErrorCode.TooManyCodes, status: 429 },
        });
        savePendingEmail({
            email: EMAIL,
            link: EmailLink.SignIn,
            sentAt: Date.now(),
        });
        await inDutch(<CodeForm />);
        expect(pageText()).toContain('Vul de code van 6 cijfers in');
        await typeInto('code', '204815');
        await vi.waitFor(() => {
            expect(pageText()).toContain(
                'Te veel codes geprobeerd. Gebruik de link in de e-mail.',
            );
        });
    });
});
