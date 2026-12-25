import { type ReactNode } from 'react';
import { renderToReadableStream, renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EmailLink } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

import { withEnglishMessages } from '../../../stubs/withMessages';
import { render, unmountAll } from './authScreen';

const navigation = vi.hoisted(() => ({
    search: new URLSearchParams(),
}));

vi.mock('next/navigation', () => ({
    redirect: (target: string) => {
        throw new Error(`redirected to ${target}`);
    },
    usePathname: () => '/',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => navigation.search,
}));
vi.mock('~/environment', () => ({ environment: {} }));
vi.mock('~/lib/auth/session', () => ({
    readSession: () => Promise.resolve(null),
}));

const { default: AuthErrorPage } =
    await import('~/app/[locale]/(auth)/auth-error/page');
const { default: ForgotPasswordPage, generateMetadata: forgotMetadata } =
    await import('~/app/[locale]/(auth)/forgot-password/page');
const { default: LoginPage } = await import('~/app/[locale]/(auth)/login/page');
const { default: ResetPasswordPage, generateMetadata: resetMetadata } =
    await import('~/app/[locale]/(auth)/reset-password/page');
const { default: VerifyRequestPage } =
    await import('~/app/[locale]/(auth)/verify-request/page');
const { default: CodePage } =
    await import('~/app/[locale]/(auth)/login/code/page');
const { default: SignupPage } =
    await import('~/app/[locale]/(auth)/signup/page');

interface TitledPage {
    readonly generateMetadata: (page: {
        readonly searchParams: Promise<Record<string, string>>;
    }) => Promise<object>;
}

const PAGE_MODULES: Readonly<Record<string, () => Promise<TitledPage>>> = {
    '/auth-error/page': () => import('~/app/[locale]/(auth)/auth-error/page'),
    '/login/code/page': () => import('~/app/[locale]/(auth)/login/code/page'),
    '/login/email/page': () => import('~/app/[locale]/(auth)/login/email/page'),
    '/login/page': () => import('~/app/[locale]/(auth)/login/page'),
    '/signup/page': () => import('~/app/[locale]/(auth)/signup/page'),
    '/verify-request/page': () =>
        import('~/app/[locale]/(auth)/verify-request/page'),
};

const CALLBACK_URL = '/profile/prop-calculator/accounts/new?firm=apex';
const LINK_EXPIRED_TEXT = 'This reset link has expired or already been used.';

function headingIn(html: string): null | string | undefined {
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    return parsed.querySelector('h1')?.textContent;
}

async function htmlOf(page: ReactNode): Promise<string> {
    const stream = await renderToReadableStream(withEnglishMessages(page));
    await stream.allReady;
    return new Response(stream).text();
}

function linksIn(html: string): readonly (null | string)[] {
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    return [
        ...new Set(
            [...parsed.querySelectorAll('a')].map((link) =>
                link.getAttribute('href'),
            ),
        ),
    ];
}

async function problemHtml(
    search: Record<string, string | undefined>,
): Promise<string> {
    return htmlOf(<AuthErrorPage searchParams={Promise.resolve(search)} />);
}

function searchOf(values: Record<string, string>) {
    return { searchParams: Promise.resolve(values) };
}

beforeEach(() => {
    navigation.search = new URLSearchParams();
});

describe('account page bugs', () => {
    it.each([
        {
            label: 'the INVALID_TOKEN error',
            search: { error: 'INVALID_TOKEN' },
        },
        { label: 'an unknown error', search: { error: 'something' } },
        { label: 'no token', search: {} },
    ])('shows the expired reset link for $label', async ({ search }) => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        await render(
            <ResetPasswordPage searchParams={Promise.resolve(search)} />,
        );
        expect(document.body.textContent).toContain(LINK_EXPIRED_TEXT);
        expect(document.querySelector('input')).toBeNull();
        await unmountAll();
        vi.unstubAllGlobals();
    });

    it.each([
        {
            Page: AuthErrorPage,
            text: 'The login did not work. Go back and try again.',
            title: 'Login problem',
        },
        {
            Page: ForgotPasswordPage,
            text: 'to get a reset link',
            title: 'Forgot password?',
        },
        {
            Page: ResetPasswordPage,
            text: 'At least 12 characters',
            title: 'Set new password',
        },
    ])('reads "$title" in full without JavaScript', ({ Page, text, title }) => {
        const html = renderToString(
            <Page searchParams={new Promise(() => undefined)} />,
        );
        const page = new DOMParser().parseFromString(html, 'text/html');
        expect(page.querySelector('h1')?.textContent).toBe(title);
        expect(page.body.textContent).toContain(text);
        expect(page.querySelector('[data-slot="skeleton"]')).toBeNull();
        expect(page.querySelector('a, button')).not.toBeNull();
    });

    it.each([
        {
            name: 'verify page',
            page: (
                <VerifyRequestPage
                    searchParams={new Promise(() => undefined)}
                />
            ),
        },
        {
            name: 'code page',
            page: <CodePage searchParams={new Promise(() => undefined)} />,
        },
    ])('claims nothing on the $name before the browser knows', ({ page }) => {
        const html = renderToString(page);
        expect(html).not.toContain('email');
        expect(html).not.toContain('<h1');
    });

    it('names an expired verification link on the error page', async () => {
        const html = await htmlOf(
            <AuthErrorPage
                searchParams={Promise.resolve({ error: 'TOKEN_EXPIRED' })}
            />,
        );
        expect(html).toContain('expired or already been used');
    });

    it('keeps the callbackUrl between sign in and sign up', async () => {
        navigation.search = new URLSearchParams({ callbackUrl: CALLBACK_URL });
        const searchParams = Promise.resolve({ callbackUrl: CALLBACK_URL });
        const query = navigation.search.toString();
        expect(
            linksIn(await htmlOf(<LoginPage searchParams={searchParams} />)),
        ).toContain(`/signup?${query}`);
        expect(
            linksIn(await htmlOf(<SignupPage searchParams={searchParams} />)),
        ).toContain(`/login?${query}`);
    });
});

describe('log in after a page that needs an account', () => {
    it.each([
        { back: routes.home, callbackUrl: '/profile', page: 'Overview' },
        {
            back: routes.home,
            callbackUrl: '/nl/profile/lifting/history',
            page: 'History',
        },
        {
            back: routes.propCalculator.index,
            callbackUrl: CALLBACK_URL,
            page: 'Prop accounts',
        },
    ])(
        'names $page and leads back to $back',
        async ({ back, callbackUrl, page }) => {
            const html = await htmlOf(
                <LoginPage searchParams={Promise.resolve({ callbackUrl })} />,
            );
            expect(html).toContain(`Log in to open ${page}.`);
            expect(linksIn(html)).toContain(back);
            expect(linksIn(html).includes(routes.propCalculator.index)).toBe(
                back === routes.propCalculator.index,
            );
        },
    );

    it.each([undefined, '/profile/prop-calculator', '//evil.com', '/contact'])(
        'names no page for %s',
        async (callbackUrl) => {
            const html = await htmlOf(
                <LoginPage searchParams={Promise.resolve({ callbackUrl })} />,
            );
            expect(html).toContain('Log in to open your dashboard.');
            expect(linksIn(html)).not.toContain(routes.propCalculator.index);
        },
    );
});

describe('sign-in problem page', () => {
    it.each([
        ['AccessDenied', 'Try another account or another way to log in.'],
        ['access_denied', 'You canceled the login with Google or GitHub.'],
        ['account_not_linked', 'Log in the way you did before'],
        ['constructor', 'Something went wrong. Try again.'],
        ['email_not_found', 'did not share your email address'],
        ['FAILED_TO_GET_USER_INFO', 'Log in first, then open the link'],
        ['please_restart_the_process', 'took too long or was interrupted'],
        ['state_mismatch', 'took too long or was interrupted'],
        ['unable_to_create_user', 'Could not log you in. Please try again.'],
        ['Configuration', 'Logging in does not work right now'],
        ['CredentialsSignin', 'Invalid email or password.'],
        ['email_send', 'Could not send the login email. Please try again.'],
        [
            'EmailSignInError',
            'Could not send the login email. Please try again.',
        ],
        ['OAuthAccountNotLinked', 'Log in the way you did before'],
        [
            'OAuthCallbackError',
            'Logging in with Google or GitHub did not work.',
        ],
        ['OAuthSignInError', 'Could not open Google or GitHub.'],
        ['rate_limited', 'Too many requests.'],
        ['SessionRequired', 'Please log in to continue.'],
        ['sign_in', 'Could not log you in. Please try again.'],
        ['something_else', 'Something went wrong. Try again.'],
    ])('explains %s and leads back to sign in', async (error, message) => {
        const html = await problemHtml({ error });
        expect(html).toContain(message);
        expect(html).toContain('data-kind="power-switch"');
        expect(html).not.toContain('Request a new link');
        expect(linksIn(html)).toEqual([routes.auth.login, routes.contact]);
    });

    it.each([
        {
            error: 'INVALID_TOKEN',
            name: 'login link',
            target: '/login/email',
        },
        { error: 'Verification', name: 'login link', target: '/login/email' },
        {
            error: 'TOKEN_EXPIRED',
            link: EmailLink.Verification,
            name: 'verification link',
            target: '/verify-request?link=verification',
        },
        {
            error: 'TOKEN_EXPIRED',
            link: EmailLink.EmailChange,
            name: 'email change link',
            target: '/profile/account',
        },
        {
            error: 'INVALID_TOKEN',
            link: EmailLink.AccountDeletion,
            name: 'account deletion link',
            target: '/profile/account',
        },
        {
            error: 'INVALID_TOKEN',
            link: EmailLink.PasswordReset,
            name: 'reset link',
            target: '/forgot-password',
        },
    ])(
        'offers a new $name for $error',
        async ({ error, link, name, target }) => {
            const html = await problemHtml({ error, link });
            expect(html).toContain(
                `This ${name} has expired or already been used.`,
            );
            expect(html).toContain('data-state="broken"');
            expect(headingIn(html)).toBe('Link expired');
            expect(linksIn(html)).toEqual([target, routes.auth.login]);
        },
    );
});

describe('browser tab titles', () => {
    it.each([
        ['/auth-error/page', 'Login problem'],
        ['/login/code/page', 'Enter the code'],
        ['/login/email/page', 'Log in by email'],
        ['/login/page', 'Log in'],
        ['/signup/page', 'Sign up'],
        ['/verify-request/page', 'Check your email'],
    ])('names %s', async (path, title) => {
        const page = await PAGE_MODULES[path]?.();
        expect(await page?.generateMetadata(searchOf({}))).toEqual({ title });
    });

    it('names an expired link on the error page', async () => {
        const page = await PAGE_MODULES['/auth-error/page']?.();
        expect(
            await page?.generateMetadata(searchOf({ error: 'INVALID_TOKEN' })),
        ).toEqual({ title: 'Link expired' });
    });

    it('names the state of the password screens', async () => {
        expect(await forgotMetadata()).toEqual({
            title: 'Forgot password',
        });
        expect(await resetMetadata(searchOf({ token: 'a' }))).toEqual({
            title: 'Set new password',
        });
        expect(
            await resetMetadata(searchOf({ error: 'INVALID_TOKEN' })),
        ).toEqual({ title: 'Link expired' });
    });
});
