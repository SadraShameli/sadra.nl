import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OAuthButtons } from '~/app/[locale]/(auth)/_components/OAuthButtons';
import { OAuthProvider } from '~/app/[locale]/(auth)/_components/OAuthProvider';
import { EmailLinkForm } from '~/app/[locale]/(auth)/login/email/EmailLinkForm';
import { LoginForm } from '~/app/[locale]/(auth)/login/LoginForm';
import { SignupForm } from '~/app/[locale]/(auth)/signup/SignupForm';
import { routes, withQuery } from '~/lib/site/routes';

import { stubLocationAssign } from '../stubLocationAssign';
import {
    clickButton,
    render,
    submitForm,
    typeInto,
    unmountAll,
} from './authScreen';

type AuthCall = ReturnType<typeof vi.fn>;

interface AuthPath {
    readonly isMailed: boolean;
    readonly name: string;
    readonly run: () => Promise<void>;
    readonly sent: AuthCall;
}

interface RejectedCallbackUrl {
    readonly label: string;
    readonly url: null | string;
}

const navigation = vi.hoisted(() => ({
    push: vi.fn(),
    refresh: vi.fn(),
}));

const auth = vi.hoisted(() => ({
    email: vi.fn(() => Promise.resolve({ error: null })),
    magicLink: vi.fn(() => Promise.resolve({ error: null })),
    signUpEmail: vi.fn(() => Promise.resolve({ error: null })),
    social: vi.fn(() => Promise.resolve({ error: null })),
}));

vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: navigation.push, refresh: navigation.refresh }),
    useSearchParams: () => new URLSearchParams(window.location.search),
}));

vi.mock('~/lib/auth/client', () => ({
    authClient: {
        signIn: {
            email: auth.email,
            magicLink: auth.magicLink,
            social: auth.social,
        },
        signUp: { email: auth.signUpEmail },
    },
}));

const EMAIL = 'owner@example.com';
const PASSWORD = 'Quartz-Lantern-Harbor-97';

const REJECTED_CALLBACK_URLS: readonly RejectedCallbackUrl[] = [
    { label: 'no callbackUrl', url: null },
    { label: 'an empty callbackUrl', url: '' },
    { label: 'a protocol-relative URL', url: '//evil.com' },
    { label: 'a backslash after the slash', url: String.raw`/\evil.com` },
    { label: 'a backslash then a slash', url: String.raw`/\/evil.com` },
    { label: 'an absolute URL', url: 'https://evil.com' },
    { label: 'a script URL', url: 'javascript:alert(1)' },
    { label: 'a NUL character', url: '/accounts\u{0}' },
    { label: 'a tab', url: '/accounts\t' },
    {
        label: 'a header injection',
        url: '/accounts\r\nLocation: https://evil.com',
    },
    { label: 'a path over 512 characters', url: `/${'a'.repeat(600)}` },
];

const ACCEPTED_CALLBACK_URL = '/profile/prop-calculator/accounts/new?firm=apex';

function callbackUrlSentBy(call: AuthCall): unknown {
    const calls: readonly (readonly unknown[])[] = call.mock.calls;
    const argument = calls.at(-1)?.[0];
    return typeof argument === 'object' && argument !== null
        ? Reflect.get(argument, 'callbackURL')
        : undefined;
}

function withCallbackUrl(callbackUrl: null | string): void {
    const query =
        callbackUrl === null
            ? new URLSearchParams()
            : new URLSearchParams({ callbackUrl });
    const search = query.toString();
    history.replaceState(
        null,
        '',
        search === '' ? routes.auth.login : `${routes.auth.login}?${search}`,
    );
}

const AUTH_PATHS: readonly AuthPath[] = [
    {
        isMailed: true,
        name: 'the signup form',
        run: async () => {
            await render(<SignupForm providers={[]} />);
            await typeInto('name', 'Owner');
            await typeInto('email', EMAIL);
            await typeInto('password', PASSWORD);
            await typeInto('confirm', PASSWORD);
            await submitForm();
        },
        sent: auth.signUpEmail,
    },
    {
        isMailed: true,
        name: 'the magic link form',
        run: async () => {
            await render(<EmailLinkForm />);
            await typeInto('email', EMAIL);
            await submitForm();
        },
        sent: auth.magicLink,
    },
    {
        isMailed: false,
        name: 'the OAuth buttons',
        run: async () => {
            await render(
                <OAuthButtons
                    onFailure={vi.fn()}
                    onStart={vi.fn()}
                    providers={[OAuthProvider.Google]}
                />,
            );
            await clickButton(/google/i);
        },
        sent: auth.social,
    },
];

beforeEach(() => {
    Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', true);
    vi.clearAllMocks();
});

afterEach(async () => {
    vi.restoreAllMocks();
    withCallbackUrl(null);
    await unmountAll();
});

async function destinationFrom(url: null | string): Promise<unknown> {
    const assign = stubLocationAssign();
    withCallbackUrl(url);
    await render(<LoginForm providers={[]} />);
    await typeInto('email', EMAIL);
    await typeInto('password', PASSWORD);
    await submitForm();
    await vi.waitFor(() => {
        expect(assign).toHaveBeenCalledTimes(1);
    });
    expect(callbackUrlSentBy(auth.email)).toBeUndefined();
    return assign.mock.calls[0]?.[0];
}

describe('callbackUrl after a password sign in', () => {
    it.each(REJECTED_CALLBACK_URLS)(
        'goes home once for $label',
        async ({ url }) => {
            expect(await destinationFrom(url)).toBe(routes.home);
        },
    );

    it('goes once to a same-origin path with a query', async () => {
        expect(await destinationFrom(ACCEPTED_CALLBACK_URL)).toBe(
            ACCEPTED_CALLBACK_URL,
        );
    });
});

describe('callbackUrl on every auth path', () => {
    describe.each(AUTH_PATHS)('$name', ({ isMailed, run, sent }) => {
        it.each(REJECTED_CALLBACK_URLS)(
            'sends the home route to better-auth for $label',
            async ({ url }) => {
                withCallbackUrl(url);
                await run();
                await vi.waitFor(() => {
                    expect(sent).toHaveBeenCalledTimes(1);
                });
                expect(callbackUrlSentBy(sent)).toBe(
                    isMailed ? '/en' : routes.home,
                );
            },
        );

        it('keeps a same-origin path with a query', async () => {
            withCallbackUrl(ACCEPTED_CALLBACK_URL);
            await run();
            await vi.waitFor(() => {
                expect(sent).toHaveBeenCalledTimes(1);
            });
            expect(callbackUrlSentBy(sent)).toBe(
                isMailed
                    ? `/en${ACCEPTED_CALLBACK_URL}`
                    : ACCEPTED_CALLBACK_URL,
            );
        });
    });

    it('sends failed email links and OAuth callbacks to the auth error page', async () => {
        for (const call of AUTH_PATHS.slice(1)) {
            await call.run();
            expect(call.sent).toHaveBeenCalledWith(
                expect.objectContaining({
                    errorCallbackURL: call.isMailed
                        ? `/en${routes.auth.error}`
                        : routes.auth.error,
                }),
            );
            await unmountAll();
        }
    });

    it('keeps the callbackUrl when an email link or an OAuth callback fails', async () => {
        withCallbackUrl(ACCEPTED_CALLBACK_URL);
        for (const call of AUTH_PATHS.slice(1)) {
            await call.run();
            expect(call.sent).toHaveBeenCalledWith(
                expect.objectContaining({
                    errorCallbackURL: withQuery(
                        call.isMailed
                            ? `/en${routes.auth.error}`
                            : routes.auth.error,
                        { callbackUrl: ACCEPTED_CALLBACK_URL },
                    ),
                }),
            );
            await unmountAll();
        }
    });
});
