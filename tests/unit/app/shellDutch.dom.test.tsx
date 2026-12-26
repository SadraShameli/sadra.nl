import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Navbar from '~/app/[locale]/(app)/_components/Navbar';
import { LoginForm } from '~/app/[locale]/(auth)/login/LoginForm';
import { SectionError } from '~/components/SectionError';
import { AuthErrorCode } from '~/lib/auth/AuthErrorCode';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { Locale } from '~/lib/i18n/Locale';
import { routes } from '~/lib/site/routes';

import { withMessages } from '../../stubs/withMessages';

vi.mock('next/navigation', () => ({
    usePathname: () => routes.contact,
    useRouter: () => ({}),
    useSearchParams: () => new URLSearchParams(),
}));
vi.mock('~/lib/auth/client', () => ({ authClient: {} }));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));

function AuthErrors() {
    const authErrorText = useAuthErrorText();
    return (
        <ul>
            <li>
                {authErrorText(
                    { code: AuthErrorCode.InvalidEmailOrPassword },
                    'fallback',
                )}
            </li>
            <li>{authErrorText({ status: 429 }, 'fallback')}</li>
            <li>{authErrorText({ code: 'SOMETHING_NEW' }, 'fallback')}</li>
        </ul>
    );
}

describe('the shell in Dutch', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(node: ReactNode) {
        act(() => {
            root.render(withMessages(Locale.Dutch, node));
        });
    }

    beforeEach(() => {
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
    });

    it('labels the navbar', () => {
        render(<Navbar accountMenu={null} menuExtras={{}} />);

        const main = container.querySelector('nav[aria-label="Hoofdmenu"]');
        expect(
            [...(main?.querySelectorAll(':scope ul button') ?? [])].map(
                (trigger) => trigger.textContent,
            ),
        ).toEqual(['Portfolio', 'Sensor Hub', 'Tools', 'Over mij']);
        expect(
            container.querySelector('button[aria-label="Menu openen"]'),
        ).not.toBeNull();
    });

    it('labels the sign-in form', () => {
        render(<LoginForm providers={[]} />);

        expect(
            [...container.querySelectorAll('label')].map(
                (label) => label.textContent,
            ),
        ).toEqual(['E-mail', 'Wachtwoord']);
        expect(
            container.querySelector('button[type="submit"]')?.textContent,
        ).toBe('Inloggen');
    });

    it('explains a failed page and offers a retry', () => {
        render(
            <SectionError
                error={new Error('down')}
                retry={vi.fn()}
                section="De prop-calculator"
            />,
        );

        expect(container.querySelector('h1')?.textContent).toBe(
            'De prop-calculator kon niet laden.',
        );
        expect(container.textContent).toContain(
            'Er ging iets mis bij het laden van deze pagina.',
        );
        expect(container.querySelector('button')?.textContent).toBe(
            'Opnieuw proberen',
        );
    });

    it('translates known sign-in errors, rate limits and nothing else', () => {
        render(<AuthErrors />);

        expect(
            [...container.querySelectorAll('li')].map(
                (item) => item.textContent,
            ),
        ).toEqual([
            'Het e-mailadres of het wachtwoord klopt niet.',
            'Te veel pogingen. Probeer het later opnieuw.',
            'fallback',
        ]);
    });
});
