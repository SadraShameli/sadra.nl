import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act, type ReactNode, useContext } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type ComputationCache } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/computationCache';
import { ComputationCacheContext } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation';
import { Locale } from '~/lib/i18n/Locale';

import { resolveServerTree } from '../../resolveServerTree';

const ACCOUNT_ID = '3f0c1a52-8b6e-4c8f-9d2a-5e1b7a9c4d10';

const probe = vi.hoisted(() => ({
    prefetched: [] as string[],
    seen: [] as (ComputationCache | null)[],
}));

vi.mock(
    '~/components/PendingPage',
    () => import('../../../../stubs/pendingPage'),
);

vi.mock('next/cache', async (importOriginal) => {
    const stubs = await import('../../nextRequestStubs');
    return stubs.nextCacheWithoutCacheComponents(importOriginal);
});
vi.mock('next/server', async (importOriginal) => {
    const stubs = await import('../../nextRequestStubs');
    return stubs.nextServerWithoutConnection(importOriginal);
});
vi.mock('~/lib/auth/server', () => ({
    getServerSession: () => Promise.resolve({ user: { id: 'user-1' } }),
}));

vi.mock('next/navigation', () => ({
    notFound: () => {
        throw new Error('unexpected notFound');
    },
    redirect: (href: string) => {
        throw new Error(`unexpected redirect to ${href}`);
    },
}));

vi.mock('~/trpc/server', () => {
    const recorder = (path: readonly string[]): unknown =>
        new Proxy(vi.fn(), {
            get: (_target, key) =>
                key === 'queryOptions'
                    ? () => ({ procedure: path.join('.') })
                    : recorder([...path, String(key)]),
        });
    return {
        HydrateClient: ({ children }: { children: ReactNode }) => children,
        prefetch: (options: { procedure: string }) => {
            probe.prefetched.push(options.procedure);
            return Promise.resolve();
        },
        trpc: recorder([]),
    };
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/AccountDetailView',
    () => ({
        AccountDetailView: ({ today }: { readonly today: ReactNode }) => today,
        PendingAccountDetail: () => null,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdviceProvider',
    () => ({
        AdviceProvider: ({ children }: { readonly children: ReactNode }) =>
            children,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdviceOutlook',
    () => ({ AdviceOutlook: () => null }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdviceToday',
    () => ({
        AdviceToday: () => {
            probe.seen.push(useContext(ComputationCacheContext));
            return null;
        },
    }),
);

const { default: PropAccountDetailPage } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/[id]/page');
const { default: PropAccountsLayout } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/layout');

function CacheProbe() {
    probe.seen.push(useContext(ComputationCacheContext));
    return null;
}

describe('the accounts pages share one computation cache (PT-34c, PT-21c)', () => {
    let container: HTMLDivElement;
    let root: Root;

    async function renderInLayout(children: ReactNode) {
        const tree = await resolveServerTree(
            PropAccountsLayout({
                children,
                params: Promise.resolve({ locale: Locale.English }),
            }),
        );
        act(() => {
            root.render(tree);
        });
    }

    async function renderPage() {
        const page = PropAccountDetailPage({
            params: Promise.resolve({ id: ACCOUNT_ID, locale: Locale.English }),
        });
        await renderInLayout(page);
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        probe.seen = [];
        probe.prefetched = [];
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('gives the advice panel a shared computation cache', async () => {
        await renderPage();

        expect(probe.seen.at(-1)).not.toBeNull();
    });

    it('hands the same cache to the advice panel after navigating away and back', async () => {
        await renderPage();
        const first = probe.seen.at(-1);

        act(() => {
            root.unmount();
        });
        root = createRoot(container);
        await renderPage();

        expect(first).not.toBeNull();
        expect(probe.seen.at(-1)).toBe(first);
    });

    it('gives the overview and every other accounts page the same cache as the account page', async () => {
        await renderPage();
        const advice = probe.seen.at(-1);

        act(() => {
            root.unmount();
        });
        root = createRoot(container);
        await renderInLayout(<CacheProbe />);

        expect(advice).not.toBeNull();
        expect(probe.seen.at(-1)).toBe(advice);
    });

    it('prefetches every query the portfolio load reads, so the detail page does not wait on a cold list', async () => {
        const portfolioSource = readFileSync(
            path.join(
                process.cwd(),
                'src',
                'app',
                '[locale]',
                '(dashboard)',
                'profile',
                'prop-calculator',
                'accounts',
                '_components',
                'overview',
                'usePortfolioData.ts',
            ),
            'utf8',
        );
        const portfolioQueries = portfolioSource
            .matchAll(/api\.(propAccounts\.\w+\.\w+)\.queryOptions/g)
            .map((match) => match[1])
            .toArray();
        expect(portfolioQueries.length).toBeGreaterThan(5);

        await renderPage();

        for (const query of portfolioQueries) {
            expect(probe.prefetched, query).toContain(query);
        }
    });
});
