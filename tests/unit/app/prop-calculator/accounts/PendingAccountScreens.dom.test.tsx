import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    AccountCreator,
    AccountEditor,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountForm';
import { PendingAdvice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/PendingAdvice';
import { PendingAccountDetail } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/AccountDetailView';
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
import { PendingPage } from '~/components/PendingPage';
import { NO_PLAN_OPT_INS } from '~/lib/prop-calculator';
import { TRPCReactProvider } from '~/trpc/react';

vi.mock('~/lib/i18n/navigation', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({ data: null, error: null, isPending: true }),
}));

interface Screen {
    readonly headings: readonly string[];
    readonly known: readonly string[];
    readonly name: string;
    readonly view: ReactNode;
}

const SCREENS: readonly Screen[] = [
    {
        headings: ['Journal edge'],
        known: ['Win rate', 'Your journal', 'Rulebook assumes'],
        name: 'edge',
        view: <EdgeView />,
    },
    {
        headings: ['Scale gate', 'Firm roster'],
        known: ['Moved live', 'Live-transfer rate'],
        name: 'firms',
        view: <FirmsView />,
    },
    {
        headings: [
            'Payouts and fees',
            'Deposits and withdrawals',
            'Firm-reported total reconciliation',
        ],
        known: ['All accounts', 'Add transfer', 'Add statement', 'Cash flow'],
        name: 'ledger',
        view: <LedgerView />,
    },
    {
        headings: ['Rounds by firm', 'Your rounds', 'New round'],
        known: ['Choose a firm', 'Add round', 'Mean multiple'],
        name: 'rounds',
        view: <RoundsView />,
    },
    {
        headings: ['Ranked', 'Listed, not ranked: unverified'],
        known: [
            'Ranking objective',
            'Rank by',
            'Cycle net',
            'Ranked by the objective above.',
            'Capacity: ',
        ],
        name: 'next slot',
        view: <NextSlotView userId="" />,
    },
    {
        headings: ['', 'Accounts not in a group'],
        known: [
            'Copy groups',
            'Create group',
            'Worst-case daily loss',
            'Choose an account',
        ],
        name: 'copy groups',
        view: <CopyGroupsView userId="" />,
    },
    {
        headings: ['Import accounts'],
        known: ['Snapshots', 'CSV text'],
        name: 'import',
        view: <ImportView />,
    },
    {
        headings: ['Adherence', ''],
        known: [
            'Balance at the last payout',
            'Trading days',
            'no recorded actual risk',
            'Next account',
            'Submit this week’s review',
        ],
        name: 'weekly review',
        view: <WeeklyReviewView />,
    },
    {
        headings: ['Firm and plan', 'Details', 'Personal stricter rules'],
        known: ['Purchased on', 'Copy group', 'Save'],
        name: 'account edit',
        view: <AccountEditor id="" />,
    },
    {
        headings: [
            'Plan rules',
            'Account state',
            'Sizing advice',
            'Alerts',
            'Snapshot history',
            'Payouts',
            'Fees',
            'Events',
            'Violations',
            'Replacement chain',
        ],
        known: [
            'All accounts',
            'Next action',
            'These figures simulate your personal payout request',
            'Floor',
            'Cash you receive from that payout',
            'Simulated with your personal rules.',
            'Path to the next payout',
            'Position in the value chain of the plan',
            'Keeping this account',
            'Running loss after',
            'Add payout',
        ],
        name: 'account',
        view: <PendingAccountDetail advice={<PendingAdvice />} />,
    },
];

const WRONG_WHILE_LOADING = /Invalid|NaN|1970|undefined|\u{FFFC}/u;

function HeldBack({ children }: { readonly children: ReactNode }) {
    return (
        <TRPCReactProvider>
            <NavigationBlockerProvider>
                <PendingPage>{children}</PendingPage>
            </NavigationBlockerProvider>
        </TRPCReactProvider>
    );
}

describe('an account page while its data is held back', () => {
    const request = vi.fn();
    let container: HTMLDivElement;
    let root: Root;

    function show(view: ReactNode) {
        act(() => {
            root.render(<HeldBack>{view}</HeldBack>);
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('fetch', request);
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
        vi.clearAllMocks();
    });

    it.each(SCREENS)(
        'is the real $name page with placeholders for its values',
        ({ headings, known, name, view }) => {
            show(view);
            expect(
                [...container.querySelectorAll('h2')].map(
                    ({ textContent }) => textContent,
                ),
            ).toEqual(headings);
            for (const text of known) {
                expect(container.textContent).toContain(text);
            }
            if (name !== 'import') {
                expect(
                    container.querySelectorAll('[data-slot="skeleton"]').length,
                ).toBeGreaterThan(0);
            }
            expect(container.querySelector('[data-slot="empty"]')).toBeNull();
            expect(container.textContent).not.toMatch(WRONG_WHILE_LOADING);
            expect(
                request.mock.calls.filter(([url]) =>
                    String(url).includes('trpc'),
                ),
            ).toEqual([]);
        },
    );

    it('shows the rulebook without passing a default off as a stored rule', () => {
        show(<RulebookView tradingPlan={null} />);
        const fields = [
            ...container.querySelectorAll<HTMLInputElement>(
                ':scope form input:not([type="checkbox"])',
            ),
        ];
        expect(fields.length).toBeGreaterThan(20);
        expect(fields.filter(({ value }) => value !== '')).toEqual([]);
        expect(container.textContent).toContain('Funded risk per trade');
        expect(container.textContent).not.toMatch(/Fix the/);
        expect(container.querySelector('form')?.inert).toBe(true);
    });

    it('shows the form for a new account with its dates still open', () => {
        show(
            <AccountCreator
                initialFirm={null}
                initialOptIns={NO_PLAN_OPT_INS}
                initialPlan={null}
            />,
        );
        expect(container.textContent).toContain('Initial snapshot');
        expect(
            [
                ...container.querySelectorAll<HTMLInputElement>(
                    '[data-slot="iso-date-input"]',
                ),
            ].filter(({ value }) => value !== ''),
        ).toEqual([]);
    });

    it.each([
        ...SCREENS,
        {
            name: 'rulebook',
            view: <RulebookView tradingPlan={null} />,
        },
        {
            name: 'new account',
            view: (
                <AccountCreator
                    initialFirm={null}
                    initialOptIns={NO_PLAN_OPT_INS}
                    initialPlan={null}
                />
            ),
        },
    ])('never reads the clock on the server for the $name page', ({ view }) => {
        const reads: string[] = [];
        const RealDate = Date;
        const readClock = () => {
            const line = new Error('clock').stack
                ?.split('\n')
                .find((frame) => frame.includes('/src/'));
            if (line !== undefined) reads.push(line.trim());
        };
        class WatchedDate extends RealDate {
            public static override now(): number {
                readClock();
                return super.now();
            }
            public constructor(...values: [] | [number | string]) {
                super(...(values as [number]));
                if (values.length === 0) readClock();
            }
        }
        vi.stubGlobal('Date', WatchedDate);
        renderToString(<HeldBack>{view}</HeldBack>);
        expect(reads).toEqual([]);
    });
});
