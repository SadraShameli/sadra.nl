import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Compass } from '~/components/objects';
import { SectionError, SectionErrorScope } from '~/components/SectionError';
import { Locale } from '~/lib/i18n/Locale';

import { withPageMessages } from '../../stubs/withMessages';
import { clickButton, render, submitForm, unmountAll } from './auth/authScreen';

vi.mock('next-intl/server', async () => {
    const { textIn } = await import('~/lib/i18n/textIn');
    type Namespace = Parameters<typeof textIn>[1];
    return {
        getLocale: () => Promise.resolve(Locale.Dutch),
        getTranslations: ({ namespace }: { namespace: Namespace }) =>
            Promise.resolve(textIn(Locale.Dutch, namespace).t),
    };
});
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));
vi.mock('~/trpc/react', () => ({
    useTRPC: () => ({
        contact: { send: { mutationOptions: (options: object) => options } },
    }),
}));

const { default: ContactPage } =
    await import('~/app/[locale]/(app)/contact/page');
const { default: PrivacyPage } =
    await import('~/app/[locale]/(app)/legal/privacy/page');
const { default: TermsPage } =
    await import('~/app/[locale]/(app)/legal/terms/page');

function pageText(): string {
    return document.body.textContent;
}

function renderDutch(page: ReactNode): Promise<void> {
    return render(
        withPageMessages(
            Locale.Dutch,
            ['site'],
            <QueryClientProvider client={new QueryClient()}>
                <NavigationBlockerProvider>{page}</NavigationBlockerProvider>
            </QueryClientProvider>,
        ),
    );
}

function title(): string | undefined {
    return document.querySelector('h1')?.textContent;
}

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});

afterEach(async () => {
    await unmountAll();
    vi.unstubAllGlobals();
});

it('asks for a message in Dutch and explains what is missing', async () => {
    await renderDutch(await ContactPage());
    expect(title()).toBe('Neem contact op.');
    expect(pageText()).toContain('Of vind me op');
    expect(document.querySelector('input')?.placeholder).toBe('Je naam');
    await submitForm();
    expect(pageText()).toContain('Vul je naam in');
});

it('translates the whole privacy policy', async () => {
    await renderDutch(await PrivacyPage());
    expect(title()).toBe('Ons privacybeleid.');
    expect(document.querySelectorAll('.legal-list > li')).toHaveLength(11);
    expect(pageText()).toContain('Laatst bijgewerkt: 24 dec. 2026');
    expect(pageText()).toContain('Een inloglink werkt 5 minuten;');
    expect(pageText()).toContain('Neon en wordt gehost in de EU (Frankfurt)');
    expect(pageText()).not.toMatch(/\b(?:the|your|and|with)\b/iu);
});

it('translates the terms and their link to the policy', async () => {
    await renderDutch(await TermsPage());
    expect(title()).toBe('Onze voorwaarden.');
    expect(document.querySelector('nav a')?.textContent).toBe('Privacybeleid');
});

it('draws the points of the compass in Dutch', async () => {
    await renderDutch(<Compass />);
    expect(pageText()).toContain('NOZW');
});

it.each([
    [SectionErrorScope.Dashboard, 'Je profiel kon niet laden.', 'deze pagina'],
    [SectionErrorScope.Panel, 'Je profiel: laden mislukt.', 'dit onderdeel'],
])('explains a failure in the %s scope', async (scope, heading, part) => {
    const retry = vi.fn();
    await renderDutch(
        <SectionError
            error={new Error('down')}
            retry={retry}
            scope={scope}
            section="Je profiel"
        />,
    );
    expect(pageText()).toContain(heading);
    expect(pageText()).toContain(`bij het laden van ${part}.`);
    await clickButton(/Opnieuw proberen/);
    expect(retry).toHaveBeenCalledOnce();
});
