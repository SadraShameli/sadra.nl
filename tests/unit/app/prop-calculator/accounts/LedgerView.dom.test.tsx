import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LedgerView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/ledger/LedgerView';
import { Locale } from '~/lib/i18n/Locale';
import {
    AccountStage,
    AccountStatus,
    AccountTracking,
    BankrollTransferKind,
    DashboardBalanceConvention,
    FeeKind,
    PayoutStatus,
    ReportedPayoutBasis,
} from '~/lib/prop-accounts';
import {
    ALL_FIRMS,
    NO_PLAN_OPT_INS,
    serializePlanId,
} from '~/lib/prop-calculator';

import { withMessages } from '../../../../stubs/withMessages';
import { dialogTitled, typeInto } from '../../../components/formDialog';
import {
    chooseRowAction,
    confirmRowAction,
    openRowActions,
    rowActionItem,
    rowActionLabels,
    rowActionsTrigger,
} from '../../../components/rowActionsMenu';
import { clickColumnHeader, columnTexts } from '../tableSorting';
import { detailListEntries } from './detailListEntries';

interface FakeQuery {
    data: unknown;
    error: null | { message: string };
    isError: boolean;
    isPending: boolean;
}

function firstModeledPlan() {
    const [firm] = ALL_FIRMS;
    const [plan] = firm?.plans ?? [];
    if (firm === undefined || plan === undefined) {
        throw new Error('no modeled plan for the ledger view test');
    }
    return { firm, plan };
}

const { firm: FIRM, plan: PLAN } = firstModeledPlan();
const USER_ID = 'user-a';
const ACCOUNT_ID = '2a4c6e8f-1b3d-4f5a-9c7e-0d2f4a6c8e1b';
const TRANSFER_ID = '5b0c3f7e-8a51-4c4e-9f0a-3d0f1c2b4a61';
const STATEMENT_ID = '9c1d2e3f-4a5b-4c6d-8e7f-0a1b2c3d4e5f';
const PAYOUT_ID = '7e9a1c3d-5f2b-4d8e-a6c0-2b4d6f8a0c1e';

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const mutate = new Map<string, ReturnType<typeof vi.fn>>();
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    function mutateOf(name: string) {
        const existing = mutate.get(name);
        if (existing !== undefined) return existing;
        const created = vi.fn(() => Promise.resolve({}));
        mutate.set(name, created);
        return created;
    }
    return {
        mutateOf,
        mutation: (name: string) => ({
            mutation: () => ({
                isPending: false,
                mutate: mutateOf(name),
                mutateAsync: mutateOf(name),
            }),
        }),
        queries,
        query: (name: string) => ({
            query: () => queries.get(name) ?? pending,
        }),
        reset() {
            queries.clear();
            mutate.clear();
        },
    };
});

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts/ledger',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({
        data: { user: { id: USER_ID } },
        error: null,
        isPending: false,
    }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: { list: harness.query('account.list') },
                bankroll: {
                    create: harness.mutation('bankroll.create'),
                    list: harness.query('bankroll.list'),
                    remove: harness.mutation('bankroll.remove'),
                    update: harness.mutation('bankroll.update'),
                },
                externalFirm: { list: harness.query('externalFirm.list') },
                fee: { list: harness.query('fee.list') },
                firmStatement: {
                    create: harness.mutation('firmStatement.create'),
                    list: harness.query('firmStatement.list'),
                    remove: harness.mutation('firmStatement.remove'),
                    update: harness.mutation('firmStatement.update'),
                },
                payout: { list: harness.query('payout.list') },
            },
            queryClient: () => ({
                propAccounts: { invalidate: () => Promise.resolve() },
            }),
        },
    });
});

function account() {
    return {
        accountSize: PLAN.id.accountSize,
        archivedAt: null,
        copyGroupId: null,
        createdAt: new Date('2026-06-01T12:00:00Z'),
        dashboardConvention: DashboardBalanceConvention.Nominal,
        externalAlias: null,
        externalFirmId: null,
        firmId: FIRM.id,
        firstFundedTradeOn: null,
        fundedOn: null,
        id: ACCOUNT_ID,
        label: 'Alpha',
        liveStartBalanceCents: null,
        notes: null,
        optIns: NO_PLAN_OPT_INS,
        personalRules: {},
        planLabel: null,
        planRulesFingerprint: null,
        planSerial: serializePlanId(PLAN.id),
        purchasedOn: '2026-06-01',
        readIssues: [],
        replacesAccountId: null,
        roundId: null,
        stage: AccountStage.Funded,
        status: AccountStatus.Active,
        tags: [],
        tracking: AccountTracking.Modeled,
        updatedAt: new Date('2026-06-01T12:00:00Z'),
        userId: USER_ID,
    };
}

function answer(data: unknown): FakeQuery {
    return { data, error: null, isError: false, isPending: false };
}

function buttonLabelled(scope: ParentNode, label: string): HTMLButtonElement {
    const button = [...scope.querySelectorAll('button')].find(
        (candidate) =>
            candidate.getAttribute('aria-label') === label ||
            candidate.textContent.trim() === label,
    );
    if (button === undefined) throw new Error(`no button ${label}`);
    return button;
}

function chooseSelectValue(scope: ParentNode, value: string) {
    const select = [...scope.querySelectorAll('select')].find((candidate) =>
        [...candidate.options].some((option) => option.value === value),
    );
    if (select === undefined) throw new Error(`no select offering ${value}`);
    act(() => {
        Object.getOwnPropertyDescriptor(
            HTMLSelectElement.prototype,
            'value',
        )?.set?.call(select, value);
        select.dispatchEvent(new Event('change', { bubbles: true }));
    });
}

function element(scope: ParentNode, selector: string): HTMLElement {
    const found = scope.querySelector<HTMLElement>(selector);
    if (found === null) throw new Error(`nothing matches ${selector}`);
    return found;
}

function entryTable(section: ParentNode): HTMLElement {
    return element(section, '[data-slot="data-table"]');
}

function failed(message: string): FakeQuery {
    return {
        data: undefined,
        error: { message },
        isError: true,
        isPending: false,
    };
}

function fee(
    id: string,
    amountCents: number,
    paidOn: string,
    note: null | string,
) {
    return {
        accountId: ACCOUNT_ID,
        amountCents,
        createdAt: new Date('2026-09-10T12:00:00Z'),
        id,
        kind: FeeKind.EvalPurchase,
        note,
        paidOn,
        updatedAt: new Date('2026-09-10T12:00:00Z'),
        userId: USER_ID,
    };
}

function input(scope: ParentNode): HTMLInputElement {
    const found = scope.querySelector<HTMLInputElement>(
        'input[placeholder="0.00"]',
    );
    if (found === null) throw new Error('no input input[placeholder="0.00"]');
    return found;
}

function lagPayout(
    id: string,
    accountId: string,
    approvedOn: string,
    paidOn: string,
) {
    return {
        ...paidPayout(),
        accountId,
        approvedOn,
        id,
        paidOn,
        requestedOn: '2026-08-01',
    };
}

function listEntries(freeEntries = 0) {
    harness.queries.set('account.list', answer([account()]));
    harness.queries.set(
        'payout.list',
        answer([{ ...paidPayout(), note: 'first withdrawal' }]),
    );
    harness.queries.set(
        'fee.list',
        answer([
            fee('fee-1', 100_000, '2026-09-14', 'discount code'),
            fee('fee-2', 20_000, '2026-09-13', null),
            ...Array.from({ length: freeEntries }, (_, index) =>
                fee(`free-${String(index)}`, 0, '2026-09-01', null),
            ),
        ]),
    );
}

function openRecordDialog(scope: ParentNode, trigger: string, title: string) {
    act(() => {
        buttonLabelled(scope, trigger).click();
    });
    return element(dialogTitled(title), 'form');
}

function ownFirmAccount(id: string, externalFirmId: string) {
    return {
        ...account(),
        externalFirmId,
        firmId: null,
        id,
        planLabel: 'Own 50K',
        planSerial: null,
        tracking: AccountTracking.LedgerOnly,
    };
}

function paidPayout() {
    return {
        accountId: ACCOUNT_ID,
        approvedOn: null,
        createdAt: new Date('2026-09-10T12:00:00Z'),
        grossCents: 50_000,
        id: PAYOUT_ID,
        netCents: null,
        note: null,
        paidOn: '2026-09-12',
        requestedOn: '2026-09-10',
        status: PayoutStatus.Paid,
        updatedAt: new Date('2026-09-10T12:00:00Z'),
        userId: USER_ID,
    };
}

function sectionOf(scope: ParentNode, heading: string): HTMLElement {
    const section = element(scope, heading).closest('section');
    if (section === null) throw new Error(`no section for ${heading}`);
    return section;
}

function selectOffering(scope: ParentNode, value: string): HTMLSelectElement {
    const select = [...scope.querySelectorAll('select')].find((candidate) =>
        [...candidate.options].some((option) => option.value === value),
    );
    if (select === undefined) throw new Error(`no select offering ${value}`);
    return select;
}

function statement(id: string, reportedPayoutCents: number) {
    return {
        asOf: '2026-09-05',
        basis: ReportedPayoutBasis.Net,
        externalFirmId: null,
        firmId: FIRM.id,
        id,
        note: null,
        reportedPayoutCents,
        userId: USER_ID,
    };
}

async function submitForm(title: string) {
    const form = element(dialogTitled(title), 'form');
    await act(async () => {
        form.dispatchEvent(
            new Event('submit', { bubbles: true, cancelable: true }),
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
}

function transfer(id: string, amountCents: number) {
    return {
        amountCents,
        id,
        kind: BankrollTransferKind.Deposit,
        note: null,
        occurredOn: '2026-06-01',
        userId: USER_ID,
    };
}

function typeSearch(section: ParentNode, text: string) {
    const search = section.querySelector<HTMLInputElement>(
        'input[type="search"]',
    );
    if (search === null) throw new Error('no search box');
    typeInto(search, text);
}

describe('LedgerView bankroll and reconciliation (PT-58a3)', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render() {
        act(() => {
            root.render(<LedgerView />);
        });
    }

    beforeEach(() => {
        vi.useFakeTimers({
            now: new Date('2026-09-26T12:00:00Z'),
            toFake: ['Date'],
        });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.reset();
        harness.queries.set('account.list', answer([]));
        harness.queries.set('bankroll.list', answer([]));
        harness.queries.set('externalFirm.list', answer([]));
        harness.queries.set('fee.list', answer([]));
        harness.queries.set('firmStatement.list', answer([]));
        harness.queries.set('payout.list', answer([]));
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('lists a recorded deposit and its amount', () => {
        harness.queries.set(
            'bankroll.list',
            answer([
                {
                    amountCents: 500_000,
                    id: TRANSFER_ID,
                    kind: BankrollTransferKind.Deposit,
                    note: null,
                    occurredOn: '2026-06-01',
                    userId: USER_ID,
                },
            ]),
        );
        render();
        expect(container.textContent).toContain('Deposit');
        expect(container.textContent).toContain('$5,000');
    });

    it('writes the ledger in Dutch, with Dutch amounts and labels', () => {
        harness.queries.set(
            'bankroll.list',
            answer([
                {
                    ...transfer(TRANSFER_ID, 500_050),
                    occurredOn: '2026-05-01',
                },
            ]),
        );
        act(() => {
            root.render(withMessages(Locale.Dutch, <LedgerView />));
        });
        expect(container.textContent).toContain('Payouts en kosten');
        expect(container.textContent).toContain('Stortingen en opnames');
        expect(container.textContent).toContain('1 mei 2026');
        expect(container.textContent).toContain('$\u{A0}5.000,50');
        expect(container.textContent).toContain('Storting of opname toevoegen');
        expect(container.textContent).not.toContain('Deposit');
    });

    it('records a deposit through bankroll.create with exact cents', async () => {
        render();
        const form = openRecordDialog(
            container,
            'Add deposit or withdrawal',
            'Add deposit or withdrawal',
        );
        chooseSelectValue(form, BankrollTransferKind.Deposit);
        typeInto(input(form), '1,000.50');
        await submitForm('Add deposit or withdrawal');
        expect(harness.mutateOf('bankroll.create')).toHaveBeenCalledWith({
            amountCents: 100_050,
            kind: BankrollTransferKind.Deposit,
            note: null,
            occurredOn: '2026-09-26',
        });
    });

    it('sorts the transfers by their amount as a number, $200 before $1,000', () => {
        harness.queries.set(
            'bankroll.list',
            answer([transfer('t1', 100_000), transfer('t2', 20_000)]),
        );
        render();
        const section = sectionOf(container, '#prop-bankroll-heading');
        clickColumnHeader(section, 'Amount');
        expect(columnTexts(section, 'Amount')).toEqual(['+$200', '+$1,000']);
        clickColumnHeader(section, 'Amount');
        expect(columnTexts(section, 'Amount')).toEqual(['+$1,000', '+$200']);
    });

    describe('the payouts and fees table', () => {
        const heading = '#prop-ledger-heading';

        it('lists the newest entry first and sorts the amount as a number', () => {
            listEntries();
            render();
            const section = sectionOf(container, heading);
            expect(columnTexts(entryTable(section), 'Date')).toEqual([
                '14 Sep 2026',
                '13 Sep 2026',
                '12 Sep 2026',
            ]);
            clickColumnHeader(entryTable(section), 'Amount');
            expect(
                columnTexts(entryTable(section), 'Amount').map(
                    (text) => /^[+-]?\$[\d,]+/u.exec(text)?.[0],
                ),
            ).toEqual(['-$1,000', '-$200', '+$500']);
        });

        it.each([
            [PayoutStatus.Requested, '$450 expected'],
            [PayoutStatus.Denied, null],
            [PayoutStatus.Cancelled, null],
        ])(
            'never shows a %s payout as money received',
            (status, amountText) => {
                listEntries();
                harness.queries.set(
                    'payout.list',
                    answer([
                        {
                            ...paidPayout(),
                            netCents: 45_000,
                            paidOn: null,
                            status,
                        },
                    ]),
                );
                render();
                const table = entryTable(sectionOf(container, heading));
                const amount = columnTexts(table, 'Amount').find((text) =>
                    text.includes('$500'),
                );
                expect(amount).not.toContain('received');
                expect(amount?.includes('$450')).toBe(amountText !== null);
                if (amountText !== null) expect(amount).toContain(amountText);
                expect(amount).not.toContain('+');
            },
        );

        it('searches the rows, the totals and the export together', () => {
            listEntries(7);
            render();
            const section = sectionOf(container, heading);
            expect(section.textContent).toContain('$1,200');
            expect(section.textContent).toContain('Export 10 rows');
            typeSearch(section, ' DISCOUNT ');
            expect(columnTexts(entryTable(section), 'Note')).toEqual([
                'discount code',
            ]);
            expect(section.textContent).not.toContain('$1,200');
            expect(section.textContent).toContain('Export 1 row');
        });

        it('keeps the toolbar when nothing matches, so Reset brings every row back', () => {
            listEntries(7);
            render();
            const section = sectionOf(container, heading);
            typeSearch(section, 'nothing like this');
            expect(section.textContent).toContain(
                'No payout or fee matches these filters.',
            );
            act(() => {
                buttonLabelled(section, 'Clear filters').click();
            });
            expect(columnTexts(entryTable(section), 'Date')).toHaveLength(10);
        });
    });

    it('sorts the payout lag per firm by its days as a number', () => {
        const slowFirm = { id: 'external-slow', name: 'Slow firm' };
        const quickFirm = { id: 'external-quick', name: 'Quick firm' };
        harness.queries.set('externalFirm.list', answer([slowFirm, quickFirm]));
        harness.queries.set(
            'account.list',
            answer([
                ownFirmAccount('account-slow', slowFirm.id),
                ownFirmAccount('account-quick', quickFirm.id),
            ]),
        );
        harness.queries.set(
            'payout.list',
            answer([
                lagPayout('p1', 'account-slow', '2026-08-11', '2026-08-13'),
                lagPayout('p2', 'account-quick', '2026-08-03', '2026-08-04'),
            ]),
        );
        render();
        const table = [...container.querySelectorAll('table')].find(
            (candidate) => candidate.textContent.includes('Until paid'),
        );
        if (table === undefined) throw new Error('no payout lag table');
        clickColumnHeader(table, 'Until approved');
        expect(columnTexts(table, 'Firm')).toEqual(['Quick firm', 'Slow firm']);
        clickColumnHeader(table, 'Until approved');
        expect(columnTexts(table, 'Firm')).toEqual(['Slow firm', 'Quick firm']);
        clickColumnHeader(table, 'Until paid');
        expect(columnTexts(table, 'Firm')).toEqual(['Quick firm', 'Slow firm']);
        clickColumnHeader(table, 'Until paid');
        expect(columnTexts(table, 'Firm')).toEqual(['Slow firm', 'Quick firm']);
    });

    it('sorts the firm statements by the reported amount as a number', () => {
        harness.queries.set('account.list', answer([account()]));
        harness.queries.set(
            'firmStatement.list',
            answer([statement('s1', 100_000), statement('s2', 20_000)]),
        );
        render();
        const section = sectionOf(container, '#prop-reconciliation-heading');
        clickColumnHeader(section, 'Difference');
        expect(columnTexts(section, 'In your ledger')).toHaveLength(2);
        expect(
            columnTexts(section, 'Difference').map(
                (text) => /^\$[\d,]+/u.exec(text)?.[0],
            ),
        ).toEqual(['$200', '$1,000']);
    });

    it('deletes a transfer through bankroll.remove', async () => {
        harness.queries.set(
            'bankroll.list',
            answer([
                {
                    amountCents: 200_000,
                    id: TRANSFER_ID,
                    kind: BankrollTransferKind.Withdrawal,
                    note: null,
                    occurredOn: '2026-06-01',
                    userId: USER_ID,
                },
            ]),
        );
        render();
        chooseRowAction('the Withdrawal on 1 Jun 2026', 'Delete');
        expect(document.body.textContent).toContain(
            'Delete the withdrawal of $2,000 on 1 Jun 2026?',
        );
        expect(harness.mutateOf('bankroll.remove')).not.toHaveBeenCalled();
        confirmRowAction('Delete');
        expect(harness.mutateOf('bankroll.remove')).toHaveBeenCalledWith({
            id: TRANSFER_ID,
        });
    });

    it('shows a firm reconciliation entry with the ledger total and the difference', () => {
        harness.queries.set('account.list', answer([account()]));
        harness.queries.set(
            'payout.list',
            answer([
                {
                    accountId: ACCOUNT_ID,
                    approvedOn: null,
                    grossCents: 100_000,
                    id: 'payout-1',
                    netCents: 90_000,
                    note: null,
                    paidOn: '2026-09-01',
                    requestedOn: '2026-08-25',
                    status: 'paid',
                    userId: USER_ID,
                },
            ]),
        );
        harness.queries.set(
            'firmStatement.list',
            answer([
                {
                    asOf: '2026-09-05',
                    basis: ReportedPayoutBasis.Net,
                    externalFirmId: null,
                    firmId: FIRM.id,
                    id: STATEMENT_ID,
                    note: null,
                    reportedPayoutCents: 100_000,
                    userId: USER_ID,
                },
            ]),
        );
        render();
        const row = element(container, '#prop-reconciliation-heading').closest(
            'section',
        );
        if (row === null) throw new Error('no reconciliation section');
        expect(row.textContent).toContain(FIRM.displayName);
        expect(row.textContent).toContain('$1,000');
        expect(row.textContent).toContain('$900');
        expect(row.textContent).toContain('$100');
    });

    it('records a firm statement through firmStatement.create with the picked firm', async () => {
        render();
        const form = openRecordDialog(
            container,
            'Add firm total',
            'Add firm total',
        );
        const firmValue = `modeled:${FIRM.id}`;
        chooseSelectValue(form, firmValue);
        chooseSelectValue(form, ReportedPayoutBasis.Net);
        typeInto(input(form), '2,500');
        await submitForm('Add firm total');
        expect(harness.mutateOf('firmStatement.create')).toHaveBeenCalledWith({
            asOf: '2026-09-26',
            basis: ReportedPayoutBasis.Net,
            externalFirmId: null,
            firmId: FIRM.id,
            note: null,
            reportedPayoutCents: 250_000,
        });
    });

    it('edits a firm statement from its row menu through firmStatement.update', async () => {
        harness.queries.set('account.list', answer([account()]));
        harness.queries.set(
            'firmStatement.list',
            answer([
                {
                    asOf: '2026-09-05',
                    basis: ReportedPayoutBasis.Net,
                    externalFirmId: null,
                    firmId: FIRM.id,
                    id: STATEMENT_ID,
                    note: 'from the dashboard',
                    reportedPayoutCents: 100_000,
                    userId: USER_ID,
                },
            ]),
        );
        render();
        chooseRowAction(
            `the total of ${FIRM.displayName} on 5 Sep 2026`,
            'Edit',
        );
        expect(
            detailListEntries(dialogTitled('Edit firm total')),
        ).toStrictEqual([['Firm', FIRM.displayName]]);
        const form = element(dialogTitled('Edit firm total'), 'form');
        expect(input(form).value).toBe('1,000');
        typeInto(input(form), '1,200');
        await submitForm('Edit firm total');
        expect(harness.mutateOf('firmStatement.update')).toHaveBeenCalledWith({
            asOf: '2026-09-05',
            basis: ReportedPayoutBasis.Net,
            id: STATEMENT_ID,
            note: 'from the dashboard',
            reportedPayoutCents: 120_000,
        });
    });

    it('surfaces an accounts load failure instead of silently showing no discrepancies', () => {
        harness.queries.set('account.list', failed('accounts down'));
        harness.queries.set(
            'firmStatement.list',
            answer([
                {
                    asOf: '2026-09-05',
                    basis: ReportedPayoutBasis.Net,
                    externalFirmId: null,
                    firmId: FIRM.id,
                    id: STATEMENT_ID,
                    note: null,
                    reportedPayoutCents: 100_000,
                    userId: USER_ID,
                },
            ]),
        );
        render();
        const section = element(
            container,
            '#prop-reconciliation-heading',
        ).closest('section');
        if (section === null) throw new Error('no reconciliation section');
        expect(section.textContent).toContain(
            'The comparison appears once your payouts are loaded.',
        );
        expect(section.querySelector('table')).toBeNull();
    });

    it('surfaces a payouts load failure instead of silently showing no discrepancies', () => {
        harness.queries.set('account.list', answer([account()]));
        harness.queries.set('payout.list', failed('payouts down'));
        harness.queries.set(
            'firmStatement.list',
            answer([
                {
                    asOf: '2026-09-05',
                    basis: ReportedPayoutBasis.Net,
                    externalFirmId: null,
                    firmId: FIRM.id,
                    id: STATEMENT_ID,
                    note: null,
                    reportedPayoutCents: 100_000,
                    userId: USER_ID,
                },
            ]),
        );
        render();
        const section = element(
            container,
            '#prop-reconciliation-heading',
        ).closest('section');
        if (section === null) throw new Error('no reconciliation section');
        expect(section.textContent).toContain(
            'The comparison appears once your payouts are loaded.',
        );
        expect(section.querySelector('table')).toBeNull();
    });

    it('keeps the loaded payouts and says the ledger is not refreshed after a failed refresh', () => {
        harness.queries.set('account.list', answer([account()]));
        harness.queries.set('payout.list', {
            ...answer([paidPayout()]),
            error: { message: 'payouts down' },
            isError: true,
        });
        render();
        const section = element(container, '#prop-ledger-heading').closest(
            'section',
        );
        expect(section?.querySelector('table')).not.toBeNull();
        expect(section?.textContent).toContain(
            'The ledger could not be refreshed',
        );
        expect(section?.textContent).not.toContain(
            'The ledger could not be loaded',
        );
    });

    it.each([
        ['bankroll.list', 'Add deposit or withdrawal'],
        ['firmStatement.list', 'Add firm total'],
    ])('waits after a failed refresh of %s with %s', (list, label) => {
        harness.queries.set(list, {
            ...answer([]),
            error: { message: 'down' },
            isError: true,
        });
        render();
        const add = [...container.querySelectorAll('button')].find(
            (button) => button.textContent === label,
        );
        expect(add?.disabled).toBe(true);
    });

    it('ends the firms load error with a full stop before saying the export is paused', () => {
        harness.queries.set('account.list', answer([account()]));
        harness.queries.set('payout.list', answer([paidPayout()]));
        harness.queries.set('externalFirm.list', failed('UNAUTHORIZED'));
        render();
        expect(container.textContent).toContain(
            'UNAUTHORIZED. You can export once everything is loaded.',
        );
    });

    it('ends each deposit and withdrawal row in an icon-only actions menu that offers Edit and Delete', () => {
        harness.queries.set(
            'bankroll.list',
            answer([
                {
                    amountCents: 200_000,
                    id: TRANSFER_ID,
                    kind: BankrollTransferKind.Withdrawal,
                    note: null,
                    occurredOn: '2026-06-01',
                    userId: USER_ID,
                },
            ]),
        );
        render();
        const trigger = rowActionsTrigger('the Withdrawal on 1 Jun 2026');
        expect(trigger.querySelector('svg')).not.toBeNull();
        expect(trigger.textContent.trim()).toBe('');
        openRowActions('the Withdrawal on 1 Jun 2026');
        expect(rowActionLabels()).toEqual(['Edit', 'Delete']);
        expect(rowActionItem('Edit').querySelector('svg')).not.toBeNull();
    });

    it('starts a new statement with no basis chosen and blocks the submit with a message until one is picked', async () => {
        render();
        const form = openRecordDialog(
            container,
            'Add firm total',
            'Add firm total',
        );
        expect(selectOffering(form, ReportedPayoutBasis.Net).value).toBe('');
        chooseSelectValue(form, `modeled:${FIRM.id}`);
        typeInto(input(form), '2,500');
        await submitForm('Add firm total');
        expect(harness.mutateOf('firmStatement.create')).not.toHaveBeenCalled();
        expect(form.textContent).toContain(
            'Choose whether the reported total is gross or net',
        );
        chooseSelectValue(form, ReportedPayoutBasis.Gross);
        await submitForm('Add firm total');
        expect(harness.mutateOf('firmStatement.create')).toHaveBeenCalledWith(
            expect.objectContaining({ basis: ReportedPayoutBasis.Gross }),
        );
    });

    it('labels a difference beyond the tolerance in text and keeps the down-from-previous line', () => {
        harness.queries.set('account.list', answer([account()]));
        harness.queries.set(
            'payout.list',
            answer([
                {
                    accountId: ACCOUNT_ID,
                    approvedOn: null,
                    grossCents: 100_000,
                    id: 'payout-1',
                    netCents: 100_000,
                    note: null,
                    paidOn: '2026-09-01',
                    requestedOn: '2026-08-25',
                    status: 'paid',
                    userId: USER_ID,
                },
            ]),
        );
        const statement = (id: string, asOf: string, cents: number) => ({
            asOf,
            basis: ReportedPayoutBasis.Net,
            externalFirmId: null,
            firmId: FIRM.id,
            id,
            note: null,
            reportedPayoutCents: cents,
            userId: USER_ID,
        });
        harness.queries.set(
            'firmStatement.list',
            answer([
                statement(STATEMENT_ID, '2026-09-05', 100_000),
                statement('statement-2', '2026-09-10', 50_000),
            ]),
        );
        render();
        const section = element(
            container,
            '#prop-reconciliation-heading',
        ).closest('section');
        if (section === null) throw new Error('no reconciliation section');
        const rows = [...section.querySelectorAll(':scope tbody tr')];
        expect(rows).toHaveLength(2);
        expect(rows[1]?.textContent).not.toContain('Too far apart');
        expect(rows[1]?.textContent).not.toContain('Lower than before');
        expect(rows[0]?.textContent).toContain('Too far apart');
        expect(rows[0]?.textContent).toContain('Lower than before');
    });

    it('marks every empty or unreadable field of a firm total at once', async () => {
        render();
        const form = openRecordDialog(
            container,
            'Add firm total',
            'Add firm total',
        );
        const date = [
            ...form.querySelectorAll<HTMLInputElement>('input[name="asOf"]'),
        ][0];
        if (date === undefined) throw new Error('no date field');
        typeInto(date, '-5');
        await submitForm('Add firm total');
        expect(harness.mutateOf('firmStatement.create')).not.toHaveBeenCalled();
        expect(form.querySelectorAll('[data-slot="field-error"]')).toHaveLength(
            4,
        );
    });

    it('chooses no type for a new deposit or withdrawal and asks for it with the amount', async () => {
        render();
        const form = openRecordDialog(
            container,
            'Add deposit or withdrawal',
            'Add deposit or withdrawal',
        );
        await submitForm('Add deposit or withdrawal');
        expect(harness.mutateOf('bankroll.create')).not.toHaveBeenCalled();
        expect(form.textContent).toContain('Choose deposit or withdrawal.');
        expect(form.textContent).toContain('Enter the amount.');
    });

    it('takes withdrawals off the total of the deposits', () => {
        harness.queries.set(
            'bankroll.list',
            answer([
                transfer('t1', 500_000),
                {
                    ...transfer('t2', 200_050),
                    kind: BankrollTransferKind.Withdrawal,
                },
            ]),
        );
        render();
        expect(
            sectionOf(container, '#prop-bankroll-heading').textContent,
        ).toContain(
            'Together +$2,999.50: deposits +$5,000, withdrawals -$2,000.50',
        );
    });

    it('leaves a firm without both payout dates out of the waiting times', () => {
        harness.queries.set('account.list', answer([account()]));
        harness.queries.set(
            'payout.list',
            answer([{ ...paidPayout(), approvedOn: null, paidOn: null }]),
        );
        render();
        expect(container.textContent).not.toContain('How long payouts take');
    });
});
