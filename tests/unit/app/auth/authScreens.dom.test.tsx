import { secondsToMilliseconds } from 'date-fns';
import { act, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthErrorCode } from '~/lib/auth/AuthErrorCode';
import { EMAIL_LINK_LIFETIME_SECONDS, EmailLink } from '~/lib/auth/EmailLink';
import { routes, withQuery } from '~/lib/site/routes';

import { stubLocationAssign } from '../stubLocationAssign';
import {
    clickButton,
    hrefOf,
    inputNamed,
    render,
    settle,
    submitForm,
    typeInto,
    unmountAll,
} from './authScreen';

interface AuthResult {
    readonly error: null | {
        readonly code?: string;
        readonly message?: string;
    };
}

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
const auth = vi.hoisted(() => ({
    emailOtp: vi.fn<(input: object) => Promise<AuthResult>>(),
    magicLink: vi.fn<(input: object) => Promise<AuthResult>>(),
    requestPasswordReset: vi.fn<(input: object) => Promise<AuthResult>>(),
    resetPassword: vi.fn<(input: object) => Promise<AuthResult>>(),
    sendVerificationEmail: vi.fn<(input: object) => Promise<AuthResult>>(),
    signInEmail: vi.fn<(input: object) => Promise<AuthResult>>(),
    signInSocial: vi.fn<(input: object) => Promise<AuthResult>>(),
    signUpEmail: vi.fn<(input: object) => Promise<AuthResult>>(),
    verifyEmail: vi.fn<(input: object) => Promise<AuthResult>>(),
}));

vi.mock('next/navigation', () => ({
    useRouter: () => router,
    useSearchParams: () => new URLSearchParams(window.location.search),
}));
vi.mock('~/lib/auth/client', () => ({
    authClient: {
        emailOtp: { verifyEmail: auth.verifyEmail },
        requestPasswordReset: auth.requestPasswordReset,
        resetPassword: auth.resetPassword,
        sendVerificationEmail: auth.sendVerificationEmail,
        signIn: {
            email: auth.signInEmail,
            emailOtp: auth.emailOtp,
            magicLink: auth.magicLink,
            social: auth.signInSocial,
        },
        signUp: { email: auth.signUpEmail },
    },
}));

const { savePendingEmail } =
    await import('~/app/[locale]/(auth)/_components/pendingEmail');
const { OAuthProvider } =
    await import('~/app/[locale]/(auth)/_components/OAuthProvider');
const { ForgotPasswordScreen } =
    await import('~/app/[locale]/(auth)/forgot-password/ForgotPasswordScreen');
const { CodeForm } = await import('~/app/[locale]/(auth)/login/code/CodeForm');
const { EmailLinkForm } =
    await import('~/app/[locale]/(auth)/login/email/EmailLinkForm');
const { LoginForm } = await import('~/app/[locale]/(auth)/login/LoginForm');
const { ResetPasswordScreen } =
    await import('~/app/[locale]/(auth)/reset-password/ResetPasswordScreen');
const { SignupForm } = await import('~/app/[locale]/(auth)/signup/SignupForm');
const { LinkSent } =
    await import('~/app/[locale]/(auth)/verify-request/LinkSent');

const CALLBACK_URL = '/profile/prop-calculator/accounts/new?firm=apex';
const CODE = '204815';
const EMAIL = 'owner@example.com';
const PASSWORD = 'Quartz-Lantern-Harbor-97';

function countOf(selector: string): number {
    return document.querySelectorAll(selector).length;
}

function guessRule(): string | undefined {
    return document.querySelector('.app-auth__rules li:last-child')
        ?.textContent;
}

function objectState(name: string): null | string | undefined {
    return document.querySelector('.object')?.getAttribute(name);
}

function pageText(): string {
    return document.body.textContent;
}

function rememberEmail(
    link: Parameters<typeof savePendingEmail>[0]['link'],
    ageSeconds = 0,
): void {
    savePendingEmail({
        email: EMAIL,
        link,
        sentAt: Date.now() - secondsToMilliseconds(ageSeconds),
    });
}

async function renderAt(path: string, screen: ReactNode): Promise<void> {
    history.replaceState(null, '', path);
    await render(screen);
}

function withCallback(
    path: string,
    parameters: Record<string, number | string> = {},
): string {
    return withQuery(path, { ...parameters, callbackUrl: CALLBACK_URL });
}

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.clearAllMocks();
    sessionStorage.clear();
    for (const call of Object.values(auth)) {
        call.mockResolvedValue({ error: null });
    }
});

afterEach(async () => {
    await unmountAll();
    history.replaceState(null, '', '/');
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe('callbackUrl between the account screens', () => {
    it('stays in every link', async () => {
        await renderAt(
            withCallback(routes.auth.login),
            <LoginForm providers={[]} />,
        );
        expect(hrefOf('Sign up')).toBe(withCallback(routes.auth.signup));
        expect(hrefOf('Forgot password?')).toBe(
            withCallback(routes.auth.forgotPassword),
        );
        expect(hrefOf('Log in by email')).toBe(
            withCallback(routes.auth.emailLink),
        );
        await unmountAll();

        rememberEmail(EmailLink.SignIn);
        await render(<LinkSent link={Promise.resolve(EmailLink.SignIn)} />);
        expect(hrefOf('enter a code')).toBe(withCallback(routes.auth.code));
        await unmountAll();

        await render(<CodeForm />);
        expect(hrefOf('Use another email')).toBe(
            withCallback(routes.auth.emailLink),
        );
    });

    it('stays in the push after each email', async () => {
        await renderAt(withCallback(routes.auth.emailLink), <EmailLinkForm />);
        await typeInto('email', EMAIL);
        await submitForm();
        await vi.waitFor(() => {
            expect(router.push).toHaveBeenLastCalledWith(
                withCallback(routes.auth.verifyRequest, {
                    link: EmailLink.SignIn,
                }),
            );
        });
        await unmountAll();

        await render(<ForgotPasswordScreen isSent={Promise.resolve(false)} />);
        await typeInto('email', EMAIL);
        await submitForm();
        await vi.waitFor(() => {
            expect(router.push).toHaveBeenLastCalledWith(
                withCallback(routes.auth.forgotPassword, { sent: 1 }),
            );
        });
        expect(auth.requestPasswordReset).toHaveBeenCalledWith({
            email: EMAIL,
            redirectTo: `/en${withCallback(routes.auth.resetPassword)}`,
        });
    });

    it('stays in the push after sign up and after a new password', async () => {
        await renderAt(
            withCallback(routes.auth.signup),
            <SignupForm providers={[]} />,
        );
        await typeInto('name', 'Owner');
        await typeInto('email', EMAIL);
        await typeInto('password', PASSWORD);
        await typeInto('confirm', PASSWORD);
        await submitForm();
        await vi.waitFor(() => {
            expect(router.push).toHaveBeenLastCalledWith(
                withCallback(routes.auth.verifyRequest, {
                    link: EmailLink.Verification,
                }),
            );
        });
        await unmountAll();

        await render(<ResetPasswordScreen token={Promise.resolve('token')} />);
        await typeInto('password', PASSWORD);
        await typeInto('confirm', PASSWORD);
        await submitForm();
        await vi.waitFor(() => {
            expect(router.push).toHaveBeenLastCalledWith(
                withCallback(routes.auth.login, { success: 'reset' }),
            );
        });
    });
});

describe('code screen', () => {
    it.each([
        { call: auth.emailOtp, link: EmailLink.SignIn },
        { call: auth.verifyEmail, link: EmailLink.Verification },
    ] as const)(
        'submits the sixth digit once for a $link link and loads the callbackUrl',
        async ({ call, link }) => {
            const assign = stubLocationAssign();
            rememberEmail(link);
            await renderAt(withCallback(routes.auth.code), <CodeForm />);
            await typeInto('code', CODE);
            await vi.waitFor(() => {
                expect(assign).toHaveBeenCalledWith(CALLBACK_URL);
            });
            await submitForm();
            expect(call).toHaveBeenCalledExactlyOnceWith({
                email: EMAIL,
                otp: CODE,
            });
            expect(objectState('data-open')).toBe('true');
        },
    );

    it.each([
        { code: 'INVALID_OTP', text: 'That code is wrong or no longer valid.' },
        { code: 'OTP_EXPIRED', text: 'That code is wrong or no longer valid.' },
        {
            code: 'TOO_MANY_ATTEMPTS',
            text: 'That code is wrong or no longer valid.',
        },
        {
            code: AuthErrorCode.TooManyCodes,
            text: 'Too many codes tried. Use the link in the email.',
        },
        { code: undefined, text: 'Could not check that code.' },
    ])('explains $code and empties the field', async ({ code, text }) => {
        const assign = stubLocationAssign();
        auth.emailOtp.mockResolvedValue({ error: { code } });
        rememberEmail(EmailLink.SignIn);
        await renderAt(routes.auth.code, <CodeForm />);
        await typeInto('code', CODE);
        await vi.waitFor(() => {
            expect(
                document.querySelector('[role="alert"]')?.textContent,
            ).toContain(text);
        });
        await act(settle);
        expect(inputNamed('code').value).toBe('');
        expect(document.activeElement).toBe(inputNamed('code'));
        expect(assign).not.toHaveBeenCalled();
        await typeInto('code', CODE);
        await vi.waitFor(() => {
            expect(auth.emailOtp).toHaveBeenCalledTimes(2);
        });
    });

    it.each([
        { label: 'no stored email', prepare: () => undefined },
        {
            label: 'a password reset email',
            prepare: () => rememberEmail(EmailLink.PasswordReset),
        },
        {
            label: 'a damaged store',
            prepare: () =>
                sessionStorage.setItem('auth.pendingEmail.v1', '{"email":1'),
        },
    ])(
        'sends the visitor to the email screen with $label',
        async ({ prepare }) => {
            prepare();
            await renderAt(withCallback(routes.auth.code), <CodeForm />);
            expect(router.replace).toHaveBeenCalledWith(
                withCallback(routes.auth.emailLink),
            );
        },
    );

    it('works when the browser blocks storage', async () => {
        vi.spyOn(window, 'sessionStorage', 'get').mockImplementation(() => {
            throw new DOMException('blocked', 'SecurityError');
        });
        rememberEmail(EmailLink.SignIn);
        await renderAt(routes.auth.code, <CodeForm />);
        expect(router.replace).not.toHaveBeenCalled();
        expect(pageText()).toContain('Send it again');
        vi.restoreAllMocks();
        rememberEmail(EmailLink.SignIn);
    });
});

describe('screens whose address is still loading', () => {
    it('shows the sealed letter, address and countdown right after sending', async () => {
        rememberEmail(EmailLink.SignIn);
        await renderAt(
            routes.auth.verifyRequest,
            <LinkSent link={new Promise(() => undefined)} />,
        );
        expect(objectState('data-state')).toBe('sealed');
        expect(pageText()).toContain(
            'Open the link in your email to continue.',
        );
        expect(pageText()).toContain(EMAIL);
        expect(countOf('time')).toBe(1);
    });

    it('keeps the title in place when the address arrives', async () => {
        const token = Promise.withResolvers<null | string>();
        await renderAt(
            routes.auth.resetPassword,
            <ResetPasswordScreen token={token.promise} />,
        );
        const title = document.querySelector('h1');
        expect(
            document.querySelector<HTMLButtonElement>('button[type=submit]')
                ?.disabled,
        ).toBe(true);
        await typeInto('password', 'early');
        await act(async () => {
            token.resolve('token');
            await settle();
        });
        expect(countOf('input')).toBe(2);
        expect(inputNamed('password').value).toBe('early');
        expect(document.querySelector('h1')).toBe(title);
        await typeInto('password', PASSWORD);
        await typeInto('confirm', PASSWORD);
        await submitForm();
        await vi.waitFor(() => {
            expect(auth.resetPassword).toHaveBeenCalledWith({
                newPassword: PASSWORD,
                token: 'token',
            });
        });
    });

    it('shows the sent reset link before the new address arrives', async () => {
        await renderAt(
            routes.auth.forgotPassword,
            <ForgotPasswordScreen isSent={new Promise(() => undefined)} />,
        );
        await typeInto('email', EMAIL);
        await submitForm();
        await vi.waitFor(() => {
            expect(pageText()).toContain('If an account exists for this email');
        });
    });
});

async function fillSignup(password: string): Promise<void> {
    await typeInto('name', 'Owner');
    await typeInto('email', EMAIL);
    await typeInto('password', password);
    await typeInto('confirm', PASSWORD);
}

async function signInSuccessfully(): Promise<void> {
    await renderAt(
        withCallback(routes.auth.login),
        <LoginForm providers={[]} />,
    );
    await typeInto('email', EMAIL);
    await typeInto('password', PASSWORD);
    await submitForm();
    await vi.waitFor(() => {
        expect(objectState('data-open')).toBe('true');
    });
}

function stubReducedMotion(isReduced: boolean): void {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
        Object.assign(new EventTarget(), {
            addListener: vi.fn(),
            matches: isReduced && query.includes('reduce'),
            media: query,
            onchange: null,
            removeListener: vi.fn(),
        }),
    );
}

describe('leaving after a sign in', () => {
    it('lets the padlock open while the next page loads ahead', async () => {
        stubReducedMotion(false);
        const assign = stubLocationAssign();
        await signInSuccessfully();
        expect(assign).not.toHaveBeenCalled();
        expect(
            document.querySelector('script[type="speculationrules"]')
                ?.textContent,
        ).toContain(CALLBACK_URL);
        await vi.waitFor(() => {
            expect(assign).toHaveBeenCalledExactlyOnceWith(CALLBACK_URL);
        });
    });

    it('leaves at once with reduced motion', async () => {
        stubReducedMotion(true);
        const assign = stubLocationAssign();
        await signInSuccessfully();
        expect(assign).toHaveBeenCalledExactlyOnceWith(CALLBACK_URL);
    });
});

describe('sent link screen', () => {
    const lifetime = EMAIL_LINK_LIFETIME_SECONDS[EmailLink.SignIn];

    it('shows the address and the time that is left', async () => {
        rememberEmail(EmailLink.SignIn, lifetime - 60);
        await renderAt(
            routes.auth.verifyRequest,
            <LinkSent link={Promise.resolve(EmailLink.SignIn)} />,
        );
        expect(pageText()).toContain(EMAIL);
        expect(document.querySelector('time')?.textContent).toMatch(
            /^(?:01:00|00:59)$/u,
        );
        expect(objectState('data-state')).toBe('sealed');
    });

    it('breaks the letter when the link expires and counts again after a resend', async () => {
        rememberEmail(EmailLink.SignIn, lifetime);
        await renderAt(
            withCallback(routes.auth.verifyRequest),
            <LinkSent link={Promise.resolve(EmailLink.SignIn)} />,
        );
        expect(objectState('data-state')).toBe('broken');
        expect(pageText()).toContain('Link expired');
        expect(document.querySelector('time')).toBeNull();
        expect(pageText()).not.toContain('enter a code');
        await clickButton(/Send it again/u);
        await vi.waitFor(() => {
            expect(pageText()).toContain('Check your email');
        });
        expect(auth.magicLink).toHaveBeenCalledWith(
            expect.objectContaining({
                callbackURL: `/en${CALLBACK_URL}`,
                email: EMAIL,
            }),
        );
        expect(objectState('data-state')).toBe('sealed');
        await clickButton(/Sent again/u);
        expect(auth.magicLink).toHaveBeenCalledTimes(1);
    });

    it('resends a verification link and shows a failure', async () => {
        auth.sendVerificationEmail.mockResolvedValue({
            error: { message: 'Mail is down' },
        });
        rememberEmail(EmailLink.Verification);
        await renderAt(
            withCallback(routes.auth.verifyRequest),
            <LinkSent link={Promise.resolve(EmailLink.Verification)} />,
        );
        await clickButton(/Send it again/u);
        await vi.waitFor(() => {
            expect(
                document.querySelector('[role="alert"]')?.textContent,
            ).toContain('Could not send the link. Please try again.');
        });
        expect(auth.sendVerificationEmail).toHaveBeenCalledWith({
            callbackURL: `/en${CALLBACK_URL}`,
            email: EMAIL,
        });
        await clickButton(/Send it again/u);
        expect(auth.sendVerificationEmail).toHaveBeenCalledTimes(2);
    });

    it('asks for the email when none is stored for this link', async () => {
        rememberEmail(EmailLink.SignIn);
        await renderAt(
            routes.auth.verifyRequest,
            <LinkSent link={Promise.resolve(EmailLink.Verification)} />,
        );
        expect(pageText()).toContain(
            'Enter your email to get a new verification link.',
        );
        expect(pageText()).toContain('Get a new link');
        expect(pageText()).not.toContain('Check your email');
        expect(pageText()).not.toContain('Didn’t get it? Check spam or');
        await typeInto('email', EMAIL);
        await submitForm();
        await vi.waitFor(() => {
            expect(document.querySelector('time')).not.toBeNull();
        });
        expect(auth.sendVerificationEmail).toHaveBeenCalledTimes(1);
    });
});

describe('password reset screens', () => {
    it('sends the reset link again to the stored address', async () => {
        rememberEmail(EmailLink.PasswordReset);
        await renderAt(
            routes.auth.forgotPassword,
            <ForgotPasswordScreen isSent={Promise.resolve(true)} />,
        );
        expect(pageText()).toContain('If an account exists for this email');
        expect(pageText()).toContain(EMAIL);
        expect(document.querySelector('time')).not.toBeNull();
        expect(pageText()).toContain('Check spam.');
        await clickButton(/Send it again/u);
        await vi.waitFor(() => {
            expect(auth.requestPasswordReset).toHaveBeenCalledWith({
                email: EMAIL,
                redirectTo: `/en${routes.auth.resetPassword}`,
            });
        });
    });

    it('shows the form when the address says sent but no email was', async () => {
        await renderAt(
            withCallback(routes.auth.forgotPassword),
            <ForgotPasswordScreen isSent={Promise.resolve(true)} />,
        );
        expect(pageText()).toContain('Forgot password?');
        expect(pageText()).not.toContain('Check your email');
        expect(countOf('input[name=email]')).toBe(1);
    });

    it('shows a failed request instead of the sent screen', async () => {
        auth.requestPasswordReset.mockResolvedValue({
            error: { code: AuthErrorCode.ServerUnreachable },
        });
        await renderAt(
            routes.auth.forgotPassword,
            <ForgotPasswordScreen isSent={Promise.resolve(false)} />,
        );
        await typeInto('email', EMAIL);
        await submitForm();
        await vi.waitFor(() => {
            expect(pageText()).toContain('No connection.');
        });
        expect(router.push).not.toHaveBeenCalled();
    });

    it('names every password rule and marks the ones that are met', async () => {
        await renderAt(
            routes.auth.resetPassword,
            <ResetPasswordScreen token={Promise.resolve('token')} />,
        );
        await typeInto('password', 'abc');
        expect(
            [...document.querySelectorAll('.app-auth__rules li')].map(
                (rule) => rule.textContent,
            ),
        ).toEqual([
            'At least 12 characters (not met)',
            'Lowercase letter (met)',
            'Uppercase letter (not met)',
            'Digit (not met)',
            'Hard to guess (not met)',
        ]);
    });

    it('shows the expired link when the token stops working', async () => {
        auth.resetPassword.mockResolvedValue({
            error: { code: 'INVALID_TOKEN' },
        });
        await renderAt(
            routes.auth.resetPassword,
            <ResetPasswordScreen token={Promise.resolve('token')} />,
        );
        await typeInto('password', PASSWORD);
        await typeInto('confirm', PASSWORD);
        await submitForm();
        await vi.waitFor(() => {
            expect(hrefOf('Request a new link')).toBe(
                routes.auth.forgotPassword,
            );
        });
    });
});

describe('sign in with an unverified address', () => {
    beforeEach(async () => {
        auth.signInEmail.mockResolvedValue({
            error: {
                code: 'EMAIL_NOT_VERIFIED',
                message: 'Email not verified',
            },
        });
        await renderAt(
            withCallback(routes.auth.login),
            <LoginForm providers={[]} />,
        );
        await typeInto('email', EMAIL);
        await typeInto('password', PASSWORD);
        await submitForm();
        await vi.waitFor(() => {
            expect(pageText()).toContain('Send a new verification link');
        });
    });

    it('sends a new link and opens the verify screen with the address', async () => {
        await typeInto('email', 'someone.else@example.com');
        await clickButton(/Send a new verification link/u);
        await vi.waitFor(() => {
            expect(router.push).toHaveBeenCalledWith(
                withCallback(routes.auth.verifyRequest, {
                    link: EmailLink.Verification,
                }),
            );
        });
        expect(auth.sendVerificationEmail).toHaveBeenCalledExactlyOnceWith({
            callbackURL: `/en${CALLBACK_URL}`,
            email: EMAIL,
        });
        await unmountAll();
        await render(
            <LinkSent link={Promise.resolve(EmailLink.Verification)} />,
        );
        expect(pageText()).toContain(EMAIL);
    });

    it('stays on the page when the link cannot be sent', async () => {
        auth.sendVerificationEmail.mockResolvedValue({
            error: { message: 'Mail is down' },
        });
        await clickButton(/Send a new verification link/u);
        await vi.waitFor(() => {
            expect(pageText()).toContain(
                'Could not send the link. Please try again.',
            );
        });
        expect(pageText()).toContain('Send a new verification link');
        expect(router.push).not.toHaveBeenCalled();
    });

    it('drops the offer on the next attempt', async () => {
        auth.signInEmail.mockResolvedValue({
            error: { code: AuthErrorCode.InvalidEmailOrPassword },
        });
        await submitForm();
        await vi.waitFor(() => {
            expect(pageText()).toContain(
                'The email address or the password is not right',
            );
        });
        expect(pageText()).not.toContain('Send a new verification link');
    });
});

describe('sign in and sign up screens', () => {
    it('shakes again on every refusal', async () => {
        await renderAt(routes.auth.login, <LoginForm providers={[]} />);
        const card = document.querySelector<HTMLElement>('.object-card');
        expect(card?.dataset.refusal).toBeUndefined();
        await submitForm();
        await vi.waitFor(() => {
            expect(card?.dataset.refusal).toBe('odd');
        });
        await submitForm();
        await vi.waitFor(() => {
            expect(card?.dataset.refusal).toBe('even');
        });
    });

    it('opens the padlock after a sign in and keeps it shut after an error', async () => {
        auth.signInEmail.mockResolvedValueOnce({
            error: { code: AuthErrorCode.InvalidEmailOrPassword },
        });
        await renderAt(routes.auth.login, <LoginForm providers={[]} />);
        await typeInto('email', EMAIL);
        await typeInto('password', PASSWORD);
        await submitForm();
        await vi.waitFor(() => {
            expect(pageText()).toContain(
                'The email address or the password is not right',
            );
        });
        expect(objectState('data-open')).toBe('false');
        await submitForm();
        await vi.waitFor(() => {
            expect(objectState('data-open')).toBe('true');
        });
    });

    it('focuses the first wrong field and ties the message to it', async () => {
        await renderAt(routes.auth.signup, <SignupForm providers={[]} />);
        await submitForm();
        const name = inputNamed('name');
        await vi.waitFor(() => {
            expect(document.activeElement).toBe(name);
        });
        const errorId = name.getAttribute('aria-describedby') ?? '';
        expect(
            document.querySelector(`#${CSS.escape(errorId)}`)?.textContent,
        ).toBe('Enter your name.');
    });

    it('shows the same screen after sign up whatever the address is', async () => {
        await renderAt(routes.auth.signup, <SignupForm providers={[]} />);
        await fillSignup(PASSWORD);
        await submitForm();
        await vi.waitFor(() => {
            expect(router.push).toHaveBeenCalled();
        });
        await unmountAll();
        await render(
            <LinkSent link={Promise.resolve(EmailLink.Verification)} />,
        );
        expect(pageText()).toContain(
            'If this email still needs to be verified',
        );
        expect(hrefOf('Log in')).toBe(routes.auth.login);
    });

    it('ticks the guess rule only for a password that is hard to guess', async () => {
        await renderAt(routes.auth.signup, <SignupForm providers={[]} />);
        await typeInto('password', PASSWORD);
        await vi.waitFor(() => {
            expect(guessRule()).toBe('Hard to guess (met)');
        });
        await typeInto('password', 'Password1234');
        expect(guessRule()).toBe('Hard to guess (not met)');
        await act(settle);
        expect(guessRule()).toBe('Hard to guess (not met)');
    });

    it('marks every empty field and leaves the listed rule out of the message', async () => {
        await renderAt(routes.auth.signup, <SignupForm providers={[]} />);
        await submitForm();
        await vi.waitFor(() => {
            expect(countOf('input[aria-invalid="true"]')).toBe(4);
        });
        expect(pageText()).toContain('Enter the password again.');
        expect(pageText()).not.toContain('Password must be at least');
        const described =
            inputNamed('password').getAttribute('aria-describedby');
        expect(
            document.querySelector(`#${CSS.escape(described ?? '')}`)
                ?.textContent,
        ).toContain('At least 12 characters');
    });

    it('clears a wrong second password when the first one is corrected', async () => {
        await renderAt(routes.auth.signup, <SignupForm providers={[]} />);
        await fillSignup('Quartz-Lantern-Harbor-98');
        await submitForm();
        await vi.waitFor(() => {
            expect(pageText()).toContain('The passwords are not the same.');
        });
        await typeInto('password', PASSWORD);
        await vi.waitFor(() => {
            expect(pageText()).not.toContain('The passwords are not the same.');
        });
    });

    it.each([
        { name: 'log in', Screen: LoginForm },
        { name: 'sign up', Screen: SignupForm },
    ])('shows a Google failure in the $name card', async ({ Screen }) => {
        auth.signInSocial.mockResolvedValue({ error: {} });
        await renderAt(
            routes.auth.login,
            <Screen providers={[OAuthProvider.Google]} />,
        );
        await clickButton(/Google/u);
        await vi.waitFor(() => {
            expect(
                document.querySelector('form [role="alert"]')?.textContent,
            ).toBe('Could not start the login. Please try again.');
        });
    });

    it('shows and hides the password', async () => {
        await renderAt(routes.auth.login, <LoginForm providers={[]} />);
        const toggle = document.querySelector<HTMLButtonElement>(
            'button[aria-label="Show password"]',
        );
        act(() => toggle?.click());
        expect(inputNamed('password').type).toBe('text');
        act(() => toggle?.click());
        expect(inputNamed('password').type).toBe('password');
    });

    it.each([
        { buttons: 0, dividers: 0, providers: [] },
        { buttons: 1, dividers: 1, providers: [OAuthProvider.Github] },
        {
            buttons: 2,
            dividers: 1,
            providers: [OAuthProvider.Google, OAuthProvider.Github],
        },
    ])(
        'shows $buttons provider buttons when that many are configured',
        async ({ buttons, dividers, providers }) => {
            await renderAt(
                routes.auth.signup,
                <SignupForm providers={providers} />,
            );
            expect(countOf('.app-auth__providers button')).toBe(buttons);
            expect(countOf('.app-auth__or')).toBe(dividers);
            await unmountAll();
            await render(<LoginForm providers={providers} />);
            expect(countOf('.app-auth__providers button')).toBe(buttons);
            expect(hrefOf('Log in by email')).toBe(routes.auth.emailLink);
        },
    );
});
