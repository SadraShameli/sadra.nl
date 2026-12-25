import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { savePendingEmail } from '~/app/[locale]/(auth)/_components/pendingEmail';
import VerifyRequestPage from '~/app/[locale]/(auth)/verify-request/page';
import { EmailLink } from '~/lib/auth/EmailLink';

import { render, unmountAll } from './authScreen';

vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});

afterEach(async () => {
    await unmountAll();
    sessionStorage.clear();
    vi.unstubAllGlobals();
});

describe('verify request page', () => {
    it.each([
        {
            left: /^(?:60:00|59:59)$/u,
            link: EmailLink.Verification,
            text: 'a verification link',
        },
        {
            left: /^(?:05:00|04:59)$/u,
            link: EmailLink.SignIn,
            text: 'We’ve sent you a login link. Open it to continue.',
        },
    ] as const)(
        'names $text and counts down its lifetime',
        async ({ left, link, text }) => {
            savePendingEmail({
                email: 'owner@example.com',
                link,
                sentAt: Date.now(),
            });
            await render(
                <VerifyRequestPage searchParams={Promise.resolve({ link })} />,
            );
            expect(document.body.textContent).toContain(text);
            expect(document.querySelector('time')?.textContent).toMatch(left);
        },
    );
});
