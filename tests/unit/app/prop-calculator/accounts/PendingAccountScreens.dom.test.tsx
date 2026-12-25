import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    AccountCreator,
    AccountEditor,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountForm';
import { PendingAccountPage } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountPage';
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

vi.mock(
    '~/components/PageTabs',
    () => import('../../../../stubs/openPageTabs'),
);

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
        headings: ['Win rate', 'Average per trade'],
        known: ['Win rate', 'Your journal', 'Your rulebook'],
        name: 'edge',
        view: <EdgeView />,
    },
    {
        headings: ['Your firms', 'Ready for larger accounts?'],
        known: ['Moved live', 'Chance to go live'],
        name: 'firms',
        view: <FirmsView />,
    },
    {
        headings: [
            'Payouts and fees',
            'How long payouts take',
            'Deposits and withdrawals',
            'Check against firm totals',
        ],
        known: [
            'All accounts',
            'Add deposit or withdrawal',
            'Add firm total',
            'Net',
        ],
        name: 'ledger',
        view: <LedgerView />,
    },
    {
        headings: ['Your rounds', 'Rounds by firm'],
        known: ['Add round', 'Return so far', 'Average return so far'],
        name: 'rounds',
        view: <RoundsView title="Rounds" />,
    },
    {
        headings: ['Before you buy', 'All plans'],
        known: [
            'The plans are not ranked yet',
            'Net per cycle',
            'The order can still change.',
        ],
        name: 'next slot',
        view: <NextSlotView userId="" />,
    },
    {
        headings: ['', ''],
        known: [
            'Copy groups',
            'Add copy group',
            'Most you can lose in a day',
            'Add account',
        ],
        name: 'copy groups',
        view: <CopyGroupsView title="Copy groups" userId="" />,
    },
    {
        headings: ['CSV with accounts', 'Columns of the file'],
        known: ['Balances', 'Or paste the text of the file'],
        name: 'import',
        view: <ImportView />,
    },
    {
        headings: [''],
        known: [
            'Balance after the last payout',
            'Trading days',
            'Next account',
            'Save this week',
        ],
        name: 'weekly review',
        view: <WeeklyReviewView />,
    },
    {
        headings: [
            'Firm and plan',
            'Details',
            'More details',
            'Your own limits',
        ],
        known: [
            'Change the stage or status under Log',
            'Bought on',
            'Copy group',
            'Save',
        ],
        name: 'account edit',
        view: <AccountEditor id="" />,
    },
    {
        headings: [
            'Your trades for today',
            'Check a risk first',
            'Payout',
            'Value and next payout',
            'Keep it or start again',
            'What the next trade can do',
            'Other risks compared',
            'Best choices in the simulation',
            'Plan rules',
            'Balances',
            'Payouts',
            'Fees',
            'Events',
            'Violations',
        ],
        known: [
            'Prop accounts',
            'Drawdown limit',
            'Next payout',
            'Compared with a new account',
            'Compared with a new account',
            'Lost in total after this',
            'Add payout',
        ],
        name: 'account',
        view: <PendingAccountPage />,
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
        show(<RulebookView title="Rulebook" tradingPlan={null} />);
        const fields = [
            ...container.querySelectorAll<HTMLInputElement>(
                ':scope form input:not([type="checkbox"])',
            ),
        ];
        expect(fields.length).toBeGreaterThan(5);
        expect(fields.filter(({ value }) => value !== '')).toEqual([]);
        expect(container.textContent).toContain('Risk per trade');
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
        expect(container.textContent).toContain('First balance');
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
            view: <RulebookView title="Rulebook" tradingPlan={null} />,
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
