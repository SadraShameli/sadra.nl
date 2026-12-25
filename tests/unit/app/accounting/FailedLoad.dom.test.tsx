import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const harness = vi.hoisted(() => {
    const state = { failing: new Set<string>() };
    return {
        idle: {
            mutation: () => ({
                isPending: false,
                mutate: vi.fn(),
                variables: undefined,
            }),
        },
        loads: (name: string, data: unknown) => ({
            query: () =>
                state.failing.has(name)
                    ? {
                          data: undefined,
                          error: { message: 'down' },
                          isError: true,
                          isFetching: false,
                          isPending: false,
                          refetch: vi.fn(),
                      }
                    : {
                          data,
                          error: null,
                          isError: false,
                          isFetching: false,
                          isPending: false,
                          refetch: vi.fn(),
                      },
        }),
        state,
    };
});

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { idle, loads } = harness;
    return trpcDoubleReact({
        abortableQueryTransport: {},
        procedures: {
            accounting: {
                bankAccounts: {
                    delete: idle,
                    list: loads('banks', []),
                    upsert: idle,
                },
                credentials: {
                    delete: idle,
                    list: loads('credentials', [
                        {
                            createdAt: new Date('2026-09-01T00:00:00Z'),
                            id: 'books',
                            isActive: true,
                            kind: 'eboekhouden',
                            label: 'Main',
                            lastUsedAt: null,
                            meta: {},
                        },
                        {
                            createdAt: new Date('2026-09-01T00:00:00Z'),
                            id: 'wise',
                            isActive: true,
                            kind: 'wise',
                            label: 'Wise',
                            lastUsedAt: null,
                            meta: {},
                        },
                    ]),
                    setActive: idle,
                    test: idle,
                },
                ledgers: { list: loads('ledgers', []) },
                mutations: {
                    count: loads('count', 0),
                    latestDate: loads('latestDate', '2026-10-06'),
                    list: loads('mutations', []),
                },
                rules: {
                    backtest: loads('backtest', undefined),
                    create: idle,
                    delete: idle,
                    list: loads('rules', []),
                    reorder: idle,
                    update: idle,
                },
                runs: {
                    get: loads('run', { outcomes: {} }),
                    list: loads('runs', {
                        items: [
                            {
                                accountingCredentialId: 'books',
                                bookingsCount: 1,
                                createdAt: new Date('2026-10-01T09:30:00Z'),
                                id: 'run-1',
                                isInterrupted: false,
                                startDate: '2026-09-01',
                                status: 'posted',
                                totals: { inEur: 1, outEur: 0, resultEur: 1 },
                                unknownsCount: 0,
                            },
                        ],
                        totalCount: 1,
                    }),
                    unread: loads('unread', []),
                    updateBooking: idle,
                },
                taxCodes: { list: loads('taxCodes', []) },
                transactions: { list: loads('transactions', []) },
            },
            queryClient: () => ({}),
        },
    });
});
vi.mock(
    '~/app/[locale]/(dashboard)/profile/accounting/_components/useImportStream',
    () => ({
        useImportStream: () => ({
            abort: vi.fn(),
            error: null,
            events: [],
            reset: vi.fn(),
            running: false,
            start: vi.fn(),
        }),
    }),
);

const { AccountingDashboard } =
    await import('~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingDashboard');
const { ConnectionsManager } =
    await import('~/app/[locale]/(dashboard)/profile/accounting/_components/ConnectionsManager');
const { CounterpartNameSelect } =
    await import('~/app/[locale]/(dashboard)/profile/accounting/_components/CounterpartNameSelect');
const { LedgersBrowser } =
    await import('~/app/[locale]/(dashboard)/profile/accounting/_components/LedgersBrowser');
const { MutationsBrowser } =
    await import('~/app/[locale]/(dashboard)/profile/accounting/_components/MutationsBrowser');
const { PostingHarness } = await import('./PostingHarness');
const { RulesManager } =
    await import('~/app/[locale]/(dashboard)/profile/accounting/_components/RulesManager');
const { RunsBrowser } =
    await import('~/app/[locale]/(dashboard)/profile/accounting/_components/RunsBrowser');
const { TransactionsBrowser } =
    await import('~/app/[locale]/(dashboard)/profile/accounting/_components/TransactionsBrowser');

const CONNECTIONS = 'your connections';
const NAME_SELECT = (
    <CounterpartNameSelect label="Payer" onChange={vi.fn()} value="" />
);

const CASES: readonly {
    readonly failing: readonly string[];
    readonly name: string;
    readonly nouns: readonly string[];
    readonly view: ReactNode;
}[] = [
    {
        failing: ['credentials'],
        name: 'the dashboard without its connections',
        nouns: [CONNECTIONS],
        view: <AccountingDashboard />,
    },
    {
        failing: ['credentials'],
        name: 'the connections',
        nouns: [CONNECTIONS],
        view: <ConnectionsManager />,
    },
    {
        failing: ['credentials'],
        name: 'the counterpart select without its connections',
        nouns: [CONNECTIONS],
        view: NAME_SELECT,
    },
    {
        failing: ['rules'],
        name: 'the counterpart select without its rules',
        nouns: ['the booking rules'],
        view: NAME_SELECT,
    },
    {
        failing: ['credentials'],
        name: 'the ledgers without their connection',
        nouns: [CONNECTIONS],
        view: <LedgersBrowser />,
    },
    {
        failing: ['credentials'],
        name: 'the mutations without their connection',
        nouns: [CONNECTIONS],
        view: <MutationsBrowser />,
    },
    {
        failing: ['credentials'],
        name: 'the rules without their connection',
        nouns: [CONNECTIONS],
        view: <RulesManager />,
    },
    {
        failing: ['banks', 'ledgers', 'rules', 'taxCodes'],
        name: 'the rules page',
        nouns: [
            'the bank accounts',
            'the booking rules',
            'the ledger accounts',
            'the VAT codes',
        ],
        view: <RulesManager />,
    },
    {
        failing: ['credentials'],
        name: 'the run targets',
        nouns: [CONNECTIONS],
        view: <RunsBrowser />,
    },
    {
        failing: ['credentials'],
        name: 'the transactions without their connection',
        nouns: [CONNECTIONS],
        view: <TransactionsBrowser />,
    },
    {
        failing: ['latestDate'],
        name: 'the start date of a run',
        nouns: ['the date of your latest booking'],
        view: <AccountingDashboard />,
    },
    {
        failing: ['run'],
        name: 'the posting status',
        nouns: ['what was already posted'],
        view: <PostingHarness bookings={[]} onCompleted={vi.fn()} />,
    },
];

function alertTexts(): string[] {
    return [...document.querySelectorAll('[role="alert"]')].map(
        (alert) => alert.textContent,
    );
}

function button(label: string): HTMLButtonElement {
    const found = [...document.querySelectorAll('button')].find(
        (candidate) => candidate.textContent.trim() === label,
    );
    if (found === undefined) throw new Error(`no ${label} button`);
    return found;
}

function pushPanel(): ReactNode {
    return <PostingHarness bookings={[]} onCompleted={vi.fn()} />;
}

describe('an accounting view that could not load what it needs', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(view: ReactNode, failing: readonly string[]) {
        harness.state.failing = new Set(failing);
        act(() => {
            root.render(view);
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
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it.each(CASES)('says so for $name', ({ failing, nouns, view }) => {
        render(view, failing);
        const expected = nouns.map(
            (noun) => `Could not load ${noun}.Try again`,
        );
        const texts = alertTexts();
        expect(texts).toHaveLength(expected.length);
        expect(new Set(texts)).toEqual(new Set(expected));
        expect(container.textContent).not.toMatch(
            /No (?:accounting (?:connection|credential)|bank accounts|connections|rules|transaction source)/i,
        );
    });

    it.each([
        ['the ledger accounts', 'ledgers', <LedgersBrowser key="view" />],
        ['the entries', 'mutations', <MutationsBrowser key="view" />],
        [
            'the transactions',
            'transactions',
            <TransactionsBrowser key="view" />,
        ],
        ['the imports', 'runs', <RunsBrowser key="view" />],
    ])(
        'offers another try when the %s request fails',
        (noun, failing, view) => {
            render(view, [failing]);
            expect(container.textContent).toContain(`Could not load ${noun}.`);
            expect(button('Try again').disabled).toBe(false);
        },
    );

    it('does not start a run from a guessed date', () => {
        const request = vi.fn(() => new Promise<never>(() => undefined));
        vi.stubGlobal('fetch', request);
        render(<AccountingDashboard />, ['latestDate']);
        act(() => {
            button('Read transactions').click();
        });
        expect(container.textContent).toContain('Enter a date like');
        expect(request).not.toHaveBeenCalled();
    });

    it('does not post before it knows what was already posted', () => {
        render(pushPanel(), ['run']);
        expect(button('Post to eBoekhouden').disabled).toBe(true);
        render(pushPanel(), []);
        expect(button('Post to eBoekhouden').disabled).toBe(false);
    });

    it('explains the empty ledger and VAT choices inside the rule form', () => {
        render(<RulesManager />, ['ledgers', 'taxCodes']);
        act(() => {
            button('Add rule').click();
        });
        const dialog = document.querySelector('[role="dialog"]');
        expect(dialog?.textContent).toContain(
            'Could not load the ledger accounts.',
        );
        expect(dialog?.textContent).toContain('Could not load the VAT codes.');
    });
});
