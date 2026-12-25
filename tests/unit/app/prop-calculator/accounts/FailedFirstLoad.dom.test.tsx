import {
    QueryClient,
    QueryClientProvider,
    useQuery,
} from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OverviewView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/OverviewView';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { CopyGroupsView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/copy-groups/CopyGroupsView';
import { EdgeView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/edge/EdgeView';
import { FirmsView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/firms/FirmsView';
import { ImportView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/import/ImportView';
import { LedgerView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/ledger/LedgerView';
import { NextSlotView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/next-slot/NextSlotView';
import { WeeklyReviewView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/review/WeeklyReviewView';
import { RoundsView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rounds/RoundsView';
import { RulebookView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/RulebookView';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import {
    StaleDataNotice,
    type StaleSubject,
} from '~/components/StaleDataNotice';

const MESSAGE = 'Something went wrong here. Try again.';

const harness = vi.hoisted(() => {
    const failed = {
        data: undefined,
        error: new Error('Something went wrong here. Try again.'),
        isError: true,
        isFetching: false,
        isLoading: false,
        isPending: false,
        refetch: vi.fn(),
    };
    function failing(): unknown {
        return new Proxy(
            {},
            {
                get(_target, key) {
                    if (typeof key !== 'string') return;
                    if (key === 'query') return () => failed;
                    if (key === 'mutation') {
                        return () => ({
                            error: null,
                            isPending: false,
                            mutate: vi.fn(),
                            mutateAsync: vi.fn(),
                            reset: vi.fn(),
                        });
                    }
                    return failing();
                },
            },
        );
    }
    return { failing };
});

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));
vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({
        data: { user: { id: 'user-a' } },
        error: null,
        isPending: false,
    }),
}));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        abortableQueryTransport: {},
        procedures: {
            propAccounts: harness.failing(),
            queryClient: () => ({}),
        },
    });
});

function Failing({
    load,
    name,
}: {
    readonly load: () => Promise<string>;
    readonly name: StaleSubject;
}) {
    const query = useQuery({
        queryFn: load,
        queryKey: [name],
        retry: false,
    });
    return (
        <>
            <p>{query.data}</p>
            {query.isError && query.data === undefined && (
                <QueryErrorNotice query={query} title={name} />
            )}
            <StaleDataNotice queries={[query]} subject={name} />
        </>
    );
}

function retryButtons(): HTMLButtonElement[] {
    return [...document.querySelectorAll('button')].filter(
        (button) => button.textContent.trim() === 'Try again',
    );
}

const mounted: { root: null | Root } = { root: null };

function render(node: ReactNode, client = new QueryClient()) {
    act(() =>
        mounted.root?.render(
            <QueryClientProvider client={client}>
                <NavigationBlockerProvider>{node}</NavigationBlockerProvider>
            </QueryClientProvider>,
        ),
    );
}

async function settle(): Promise<void> {
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
    });
}

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    document.body.append(container);
    mounted.root = createRoot(container);
});

afterEach(() => {
    act(() => mounted.root?.unmount());
    document.body.replaceChildren();
    vi.unstubAllGlobals();
});

describe('a prop page whose first load failed', () => {
    it.each([
        ['overview', <OverviewView key="page" userId="user-a" />],
        ['firms', <FirmsView key="page" />],
        ['rounds', <RoundsView key="page" title="Rounds" />],
        ['next slot', <NextSlotView key="page" userId="user-a" />],
        ['edge', <EdgeView key="page" />],
        [
            'copy groups',
            <CopyGroupsView key="page" title="Copy groups" userId="user-a" />,
        ],
        ['import', <ImportView key="page" />],
        ['review', <WeeklyReviewView key="page" />],
        [
            'rulebook',
            <RulebookView key="page" title="Rulebook" tradingPlan={null} />,
        ],
    ])(
        'says so once on the %s page, with one way to try again',
        (_page, view) => {
            render(view);
            const alerts = [...document.querySelectorAll('[role="alert"]')];
            expect(alerts.map((alert) => alert.textContent)).toHaveLength(1);
            expect(retryButtons()).toHaveLength(1);
        },
    );
});

it('gives a reason shared by every failed list only once', () => {
    render(<OverviewView userId="user-a" />);
    const text = document.querySelector('[role="alert"]')?.textContent ?? '';
    expect(text).toContain('Your firms could not be loaded');
    expect(text.split(MESSAGE)).toHaveLength(2);
});

describe('the ledger whose first load failed', () => {
    it('reports each of its three lists once', () => {
        render(<LedgerView />);
        const titles = [
            ...document.querySelectorAll(
                ':scope [role="alert"] [data-slot="alert-title"]',
            ),
        ].map((title) => title.textContent);
        expect(titles).toEqual([
            'The ledger could not be loaded',
            'The deposits and withdrawals could not be loaded',
            'The totals of the firms could not be loaded',
        ]);
        expect(retryButtons()).toHaveLength(3);
    });
});

describe('trying again', () => {
    it('loads everything that failed on the page, and nothing else', async () => {
        const first = vi
            .fn<() => Promise<string>>()
            .mockRejectedValueOnce(new Error(MESSAGE))
            .mockResolvedValue('first loaded');
        const second = vi
            .fn<() => Promise<string>>()
            .mockRejectedValueOnce(new Error(MESSAGE))
            .mockResolvedValue('second loaded');
        const healthy = vi.fn(() => Promise.resolve('healthy'));
        render(
            <>
                <Failing load={first} name="payouts" />
                <Failing load={second} name="fees" />
                <Failing load={healthy} name="balances" />
            </>,
        );
        await settle();
        act(() => retryButtons()[0]?.click());
        await settle();
        expect(document.body.textContent).toContain('first loaded');
        expect(document.body.textContent).toContain('second loaded');
        expect(healthy).toHaveBeenCalledOnce();
    });

    it('is offered beside data that could not be refreshed', async () => {
        const load = vi
            .fn<() => Promise<string>>()
            .mockResolvedValueOnce('old')
            .mockRejectedValueOnce(new Error(MESSAGE))
            .mockResolvedValue('new');
        const client = new QueryClient();
        render(<Failing load={load} name="ledger" />, client);
        await settle();
        await act(async () => {
            await client.refetchQueries();
        });
        await settle();
        expect(document.body.textContent).toContain(
            'The ledger could not be refreshed',
        );
        act(() => retryButtons()[0]?.click());
        await settle();
        expect(document.body.textContent).toContain('new');
        expect(retryButtons()).toHaveLength(0);
    });
});
