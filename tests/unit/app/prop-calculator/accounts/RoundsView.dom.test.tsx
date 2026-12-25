import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as UseToolsWorkerModule from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';

import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { RoundsView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rounds/RoundsView';
import { Locale } from '~/lib/i18n/Locale';
import {
    AccountEventKind,
    AccountStage,
    AccountStatus,
    AccountTracking,
    DashboardBalanceConvention,
    FeeKind,
    firmKeyId,
    FirmKeyKind,
    type LedgerFeeRow,
    type LedgerPayoutRow,
    PayoutStatus,
    RoundStatus,
    usdCents,
} from '~/lib/prop-accounts';
import {
    ALL_FIRMS,
    NO_PLAN_OPT_INS,
    type Plan,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import {
    PurchaseOutlookKind,
    WaitingLimitKind,
} from '~/lib/prop-calculator/portfolioTimeline';

import { withMessages } from '../../../../stubs/withMessages';
import {
    dialogField,
    dialogTitled,
    isDialogOpen,
    submitDialog,
    typeInto,
} from '../../../components/formDialog';
import {
    chooseRowAction,
    confirmRowAction,
    openRowActions,
    rowActionItem,
    rowActionLabels,
} from '../../../components/rowActionsMenu';
import {
    TEST_ASSUMPTIONS,
    TEST_ASSUMPTIONS_TEXT,
} from '../../../lib/prop-calculator/fixtures/projectionAssumptions';
import { infoText } from '../infoPopover';
import { clickColumnHeader, columnTexts } from '../tableSorting';

interface FakeQuery {
    data: unknown;
    error: null | { message: string };
    isError: boolean;
    isPending: boolean;
}

function firstModeledPlan(): {
    readonly firm: TradingFirm;
    readonly plan: Plan;
} {
    const [firm] = ALL_FIRMS;
    const [plan] = firm?.plans ?? [];
    if (firm === undefined || plan === undefined) {
        throw new Error('no modeled plan for the rounds view test');
    }
    return { firm, plan };
}

const { firm: FIRST_FIRM, plan: FIRST_PLAN } = firstModeledPlan();

const USER_ID = 'user-a';
const TODAY = '2026-09-26';
const ROUND_ID = '5b0c3f7e-8a51-4c4e-9f0a-3d0f1c2b4a61';
const ALPHA_ID = '2a4c6e8f-1b3d-4f5a-9c7e-0d2f4a6c8e1b';
const BRAVO_ID = '9c1d2e3f-4a5b-4c6d-8e7f-0a1b2c3d4e5f';
const SECOND_ROUND_ID = '3e7a9c1d-5b2f-4a8c-9d0e-6f1a2b3c4d5e';

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const create = vi.fn(() => Promise.resolve({ id: 'created-round' }));
    const close = vi.fn(() => Promise.resolve({}));
    const remove = vi.fn();
    const update = vi.fn(() => Promise.resolve({}));
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    return {
        close,
        create,
        queries,
        query: (name: string) => ({
            query: () => queries.get(name) ?? pending,
        }),
        remove,
        reset() {
            queries.clear();
            for (const call of [close, create, remove, update]) {
                call.mockClear();
            }
        },
        update,
    };
});

const toolsWorkerBox = vi.hoisted(() => ({
    instances: [] as {
        runSpy: (request: unknown) => void;
        setState: (state: unknown) => void;
    }[],
}));

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts/rounds',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({
        data: { user: { id: USER_ID } },
        error: null,
        isPending: false,
    }),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: { list: harness.query('account.list') },
                bankroll: { summary: harness.query('bankroll.summary') },
                edge: { summary: harness.query('edge.summary') },
                event: { list: harness.query('event.list') },
                externalFirm: { list: harness.query('externalFirm.list') },
                fee: { list: harness.query('fee.list') },
                payout: { list: harness.query('payout.list') },
                round: {
                    close: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: harness.close,
                        }),
                    },
                    create: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: harness.create,
                        }),
                    },
                    list: harness.query('round.list'),
                    remove: {
                        mutation: () => ({
                            isPending: false,
                            mutate: harness.remove,
                        }),
                    },
                    update: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: harness.update,
                        }),
                    },
                },
                rulebook: { get: harness.query('rulebook.get') },
            },
            queryClient: () => ({
                propAccounts: { invalidate: () => Promise.resolve() },
            }),
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker',
    async (importOriginal) => {
        const React = await import('react');
        const actual = await importOriginal<typeof UseToolsWorkerModule>();
        return {
            ToolsWorkerPhase: actual.ToolsWorkerPhase,
            useToolsWorker: () => {
                const [state, setState] = React.useState<unknown>({
                    phase: actual.ToolsWorkerPhase.Idle,
                });
                const indexReference = React.useRef<null | number>(null);
                if (indexReference.current === null) {
                    indexReference.current = toolsWorkerBox.instances.length;
                    toolsWorkerBox.instances.push({
                        runSpy: vi.fn(),
                        setState,
                    });
                }
                const instance =
                    toolsWorkerBox.instances[indexReference.current];
                return {
                    cancel: vi.fn(),
                    run: (request: unknown) => {
                        instance?.runSpy(request);
                    },
                    state,
                };
            },
        };
    },
);

function account(
    id: string,
    label: string,
    overrides: Record<string, unknown> = {},
) {
    return {
        accountSize: FIRST_PLAN.id.accountSize,
        archivedAt: null,
        copyGroupId: null,
        createdAt: new Date('2026-06-01T12:00:00Z'),
        dashboardConvention: DashboardBalanceConvention.Nominal,
        externalAlias: null,
        externalFirmId: null,
        firmId: FIRST_FIRM.id,
        firstFundedTradeOn: null,
        fundedOn: null,
        id,
        label,
        liveStartBalanceCents: null,
        notes: null,
        optIns: NO_PLAN_OPT_INS,
        personalRules: {},
        planLabel: null,
        planRulesFingerprint: null,
        planSerial: serializePlanId(FIRST_PLAN.id),
        purchasedOn: '2026-06-01',
        readIssues: [],
        replacesAccountId: null,
        roundId: null,
        stage: AccountStage.Eval,
        status: AccountStatus.Active,
        tags: [],
        tracking: AccountTracking.Modeled,
        updatedAt: new Date('2026-06-01T12:00:00Z'),
        userId: USER_ID,
        ...overrides,
    };
}

function answer(data: unknown): FakeQuery {
    return { data, error: null, isError: false, isPending: false };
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

function failed(message: string): FakeQuery {
    return {
        data: undefined,
        error: { message },
        isError: true,
        isPending: false,
    };
}

function feeFor(
    accountId: string,
    id: string,
    cents: number,
    paidOn: string,
): LedgerFeeRow {
    return {
        accountId,
        amountCents: usdCents(cents),
        id,
        kind: FeeKind.EvalPurchase,
        paidOn,
        userId: USER_ID,
    };
}

function isOverrideOffered(): boolean {
    return document.body.textContent.includes('Allow more than the budget');
}

function payoutFor(
    accountId: string,
    id: string,
    cents: number,
    paidOn: string,
): LedgerPayoutRow {
    return {
        accountId,
        approvedOn: null,
        grossCents: usdCents(cents),
        id,
        netCents: usdCents(cents),
        paidOn,
        requestedOn: paidOn,
        status: PayoutStatus.Paid,
        userId: USER_ID,
    };
}

function postedRequests(): unknown[] {
    return toolsWorkerBox.instances.flatMap(
        ({ runSpy }) => vi.mocked(runSpy).mock.calls,
    );
}

function roundListRow(
    id: string,
    label: string,
    overrides: Record<string, unknown> = {},
) {
    return {
        budgetCents: null,
        closedOn: null,
        externalFirmId: null,
        firmId: FIRST_FIRM.id,
        id,
        label,
        notes: null,
        openedOn: '2026-06-01',
        status: RoundStatus.Open,
        userId: USER_ID,
        ...overrides,
    };
}

async function save(label: string) {
    await submitDialog(
        label,
        () => new Promise((resolve) => setTimeout(resolve, 0)),
    );
}

function toggleAccount(label: string) {
    const row = [
        ...document.body.querySelectorAll<HTMLLabelElement>(
            ':scope [role="dialog"] li label',
        ),
    ].find((candidate) => candidate.textContent.startsWith(label));
    if (row === undefined) throw new Error(`no account ${label}`);
    act(() => {
        row.control?.click();
    });
}

describe('RoundsView', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render() {
        act(() => {
            root.render(<RoundsView title="Rounds" />);
        });
    }

    beforeEach(() => {
        vi.useFakeTimers({
            now: new Date(`${TODAY}T12:00:00Z`),
            toFake: ['Date'],
        });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.reset();
        toolsWorkerBox.instances = [];
        harness.queries.set('account.list', answer([]));
        harness.queries.set('event.list', answer([]));
        harness.queries.set('externalFirm.list', answer([]));
        harness.queries.set('fee.list', answer([]));
        harness.queries.set('payout.list', answer([]));
        harness.queries.set('round.list', answer([]));
        harness.queries.set('rulebook.get', answer(DEFAULT_RULEBOOK));
        harness.queries.set(
            'bankroll.summary',
            answer({ availableCents: null }),
        );
        harness.queries.set(
            'edge.summary',
            answer({ summary: { sampleSize: 0 } }),
        );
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

    it('shows a round with its firm, status, budget and member count', () => {
        harness.queries.set(
            'round.list',
            answer([
                {
                    budgetCents: 100_000,
                    closedOn: null,
                    externalFirmId: null,
                    firmId: FIRST_FIRM.id,
                    id: ROUND_ID,
                    label: 'Q1 push',
                    notes: null,
                    openedOn: '2026-06-01',
                    status: RoundStatus.Open,
                    userId: USER_ID,
                },
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID })]),
        );
        render();
        expect(container.textContent).toContain('Q1 push');
        expect(container.textContent).toContain(FIRST_FIRM.displayName);
        expect(container.textContent).toContain('Open');
        expect(container.textContent).toContain('$0 of $1,000');
    });

    it('sorts the rounds by their payouts as a number, $200 before $1,000', () => {
        harness.queries.set(
            'round.list',
            answer([
                roundListRow(ROUND_ID, 'Q1 push'),
                roundListRow(SECOND_ROUND_ID, 'Q2 push'),
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([
                account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID }),
                account(BRAVO_ID, 'Bravo', { roundId: SECOND_ROUND_ID }),
            ]),
        );
        harness.queries.set(
            'payout.list',
            answer([
                payoutFor(ALPHA_ID, 'payout-alpha', 100_000, '2026-06-20'),
                payoutFor(BRAVO_ID, 'payout-bravo', 20_000, '2026-08-20'),
            ]),
        );
        render();
        const table = element(container, 'table[aria-label="Rounds"]');
        clickColumnHeader(table, 'Payouts');
        expect(columnTexts(table, 'Payouts')).toEqual(['$200', '$1,000']);
        clickColumnHeader(table, 'Payouts');
        expect(columnTexts(table, 'Payouts')).toEqual(['$1,000', '$200']);
    });

    const SUGGESTED_ACCOUNTS = [
        account(ALPHA_ID, 'Alpha', { purchasedOn: '2026-06-01' }),
        account(BRAVO_ID, 'Bravo', { purchasedOn: '2026-06-05' }),
    ];
    const FIRM_VALUE = firmKeyId({
        firmId: FIRST_FIRM.id,
        kind: FirmKeyKind.Modeled,
    });

    function clickButton(label: string) {
        const button = [...container.querySelectorAll('button')].find(
            (candidate) => candidate.textContent === label,
        );
        if (button === undefined) throw new Error(`no ${label} button`);
        act(() => {
            button.click();
        });
    }

    function openAddDialog() {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        render();
        clickButton('Add round');
    }

    it('opens the window it fills when a suggestion is accepted, with its accounts chosen', () => {
        harness.queries.set('account.list', answer(SUGGESTED_ACCOUNTS));
        render();
        expect(container.textContent).toContain('Suggestions');
        expect(container.textContent).toContain('2 accounts');
        clickButton('Add this round');
        const dialog = dialogTitled('Add round');
        expect(dialog.querySelector('select')?.value).toBe(FIRM_VALUE);
        expect(dialogField('Start date').value).toBe('1 Jun 2026');
        expect(dialogField('Name').value).toBe(
            `${FIRST_FIRM.displayName}, Jun 2026`,
        );
        expect(
            dialog.querySelectorAll('[role="checkbox"][data-state="checked"]'),
        ).toHaveLength(2);
    });

    it('creates a suggested round together with its accounts in one call', async () => {
        harness.queries.set('account.list', answer(SUGGESTED_ACCOUNTS));
        render();
        clickButton('Add this round');
        await save('Add round');
        expect(harness.create).toHaveBeenCalledTimes(1);
        expect(harness.create).toHaveBeenCalledWith(
            expect.objectContaining({ accountIds: [ALPHA_ID, BRAVO_ID] }),
        );
        expect(isDialogOpen()).toBe(false);
    });

    it('lists the archived accounts of a suggestion, so each can be taken out', async () => {
        const archived = account(BRAVO_ID, 'Bravo', {
            archivedAt: new Date('2026-07-01T12:00:00Z'),
            purchasedOn: '2026-06-01',
        });
        harness.queries.set(
            'account.list',
            answer([
                account(ALPHA_ID, 'Alpha', { purchasedOn: '2026-06-01' }),
                archived,
            ]),
        );
        render();
        clickButton('Add this round');
        expect(
            dialogTitled('Add round').querySelectorAll('[role="checkbox"]'),
        ).toHaveLength(2);
        toggleAccount('Bravo');
        await save('Add round');
        expect(harness.create).toHaveBeenCalledWith(
            expect.objectContaining({ accountIds: [ALPHA_ID] }),
        );
    });

    it('creates a round through round.create with the picked firm', async () => {
        openAddDialog();
        chooseSelectValue(document.body, FIRM_VALUE);
        typeInto(dialogField('Name'), 'Q2 push');
        await save('Add round');
        expect(harness.create).toHaveBeenCalledWith({
            accountIds: [],
            budgetCents: null,
            externalFirmId: null,
            firmId: FIRST_FIRM.id,
            label: 'Q2 push',
            openedOn: TODAY,
            overrideRoundBudget: false,
        });
    });

    it('marks every wrong field at once', async () => {
        openAddDialog();
        typeInto(dialogField('Budget (optional)'), '-5');
        typeInto(dialogField('Start date'), 'someday');
        await save('Add round');
        expect(harness.create).not.toHaveBeenCalled();
        const errors = [
            ...document.body.querySelectorAll('[data-slot="field-error"]'),
        ].map((error) => error.textContent);
        expect(errors).toHaveLength(4);
        expect(errors).toContain('Choose a firm.');
        expect(errors).toContain('Enter a name.');
    });

    it('refuses a name that another round already has', async () => {
        harness.queries.set(
            'round.list',
            answer([roundListRow(ROUND_ID, 'Q1 push')]),
        );
        openAddDialog();
        chooseSelectValue(document.body, FIRM_VALUE);
        typeInto(dialogField('Name'), ' Q1 push ');
        await save('Add round');
        expect(harness.create).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain(
            'You already have a round with this name.',
        );
    });

    describe('the menu of a round', () => {
        beforeEach(() => {
            harness.queries.set(
                'round.list',
                answer([
                    roundListRow(ROUND_ID, 'Q1 push', {
                        budgetCents: 100_000,
                        notes: 'Keep this note',
                    }),
                ]),
            );
            harness.queries.set(
                'account.list',
                answer([
                    account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID }),
                    account(BRAVO_ID, 'Bravo'),
                ]),
            );
            harness.queries.set(
                'fee.list',
                answer([feeFor(ALPHA_ID, 'fee-alpha', 90_000, '2026-06-01')]),
            );
        });

        it('edits the name, the budget and the accounts, and keeps the note of the round', async () => {
            render();
            chooseRowAction('Q1 push', 'Edit');
            expect(dialogField('Budget (optional)').value).toBe('1,000');
            typeInto(dialogField('Name'), 'Q1 again');
            typeInto(dialogField('Budget (optional)'), '1,200');
            toggleAccount('Alpha');
            toggleAccount('Bravo');
            await save('Save');
            expect(harness.update).toHaveBeenCalledWith({
                accountIds: [BRAVO_ID],
                budgetCents: 120_000,
                externalFirmId: null,
                firmId: FIRST_FIRM.id,
                id: ROUND_ID,
                label: 'Q1 again',
                notes: 'Keep this note',
                openedOn: '2026-06-01',
                overrideRoundBudget: false,
            });
        });

        it('asks to allow more than the budget only when an account joins a round that spent it', () => {
            render();
            chooseRowAction('Q1 push', 'Edit');
            toggleAccount('Bravo');
            expect(isOverrideOffered()).toBe(false);
            typeInto(dialogField('Budget (optional)'), '900');
            expect(isOverrideOffered()).toBe(true);
            toggleAccount('Bravo');
            expect(isOverrideOffered()).toBe(false);
        });

        it('closes a round on the chosen day, but not before it started', async () => {
            render();
            chooseRowAction('Q1 push', 'Close round');
            dialogTitled('Close “Q1 push”?');
            typeInto(dialogField('End date'), '2026-05-31');
            await save('Close round');
            expect(harness.close).not.toHaveBeenCalled();
            expect(document.body.textContent).toContain(
                'Choose 1 Jun 2026 or later',
            );
            typeInto(dialogField('End date'), '2026-09-20');
            await save('Close round');
            expect(harness.close).toHaveBeenCalledWith({
                closedOn: '2026-09-20',
                id: ROUND_ID,
            });
        });

        it('deletes a round after a question that names it and says what happens to its accounts', () => {
            render();
            chooseRowAction('Q1 push', 'Delete');
            expect(harness.remove).not.toHaveBeenCalled();
            expect(document.body.textContent).toContain('Delete “Q1 push”?');
            expect(document.body.textContent).toContain(
                'Its account stays, but is no longer in a round.',
            );
            confirmRowAction('Delete');
            expect(harness.remove.mock.calls[0]?.[0]).toEqual({
                id: ROUND_ID,
            });
        });

        it('offers no Close on a closed round, and no accounts to add', () => {
            harness.queries.set(
                'round.list',
                answer([
                    roundListRow(ROUND_ID, 'Q1 push', {
                        closedOn: '2026-07-01',
                        status: RoundStatus.Closed,
                    }),
                ]),
            );
            render();
            openRowActions('Q1 push');
            expect(rowActionLabels()).toEqual(['Edit', 'Delete']);
            act(() => {
                rowActionItem('Edit').click();
            });
            const dialog = dialogTitled('Edit round');
            expect(dialog.textContent).toContain('Alpha');
            expect(dialog.textContent).not.toContain('Bravo');
            expect(dialog.textContent).toContain('This round is closed.');
        });
    });

    it('starts with adding an account while there is none', () => {
        render();
        expect(container.textContent).toContain('Add your first account.');
        expect(
            container.querySelector('a[href$="/accounts/new"]'),
        ).not.toBeNull();
        expect(
            [...container.querySelectorAll('button')].find(
                ({ textContent }) => textContent === 'Add round',
            )?.disabled,
        ).toBe(true);
    });

    describe('the budget in Dutch', () => {
        beforeEach(() => {
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha')]),
            );
            act(() => {
                root.render(
                    withMessages(Locale.Dutch, <RoundsView title="Rounds" />),
                );
            });
            clickButton('Ronde toevoegen');
            chooseSelectValue(document.body, FIRM_VALUE);
            typeInto(dialogField('Naam'), 'Q2 push');
        });

        it.each([
            ['450,50', 45_050],
            ['$ 2.500,50', 250_050],
            ['1.250', 125_000],
            ['450.50', 45_050],
        ])('saves %s as %i cents', async (typed, budgetCents) => {
            const budget = dialogField('Budget (optioneel)');
            expect(budget.placeholder).toBe('0,00');
            typeInto(budget, typed);
            await save('Ronde toevoegen');
            expect(harness.create).toHaveBeenCalledWith(
                expect.objectContaining({ budgetCents }),
            );
        });

        it.each([
            ['0', 'Vul een bedrag boven $\u{A0}0 in'],
            ['1,2,3', 'Vul een bedrag met hoogstens 2 decimalen in'],
            ['1.2.3', 'Vul een bedrag met hoogstens 2 decimalen in'],
        ])('refuses %s with a Dutch message', async (typed, message) => {
            typeInto(dialogField('Budget (optioneel)'), typed);
            await save('Ronde toevoegen');
            expect(harness.create).not.toHaveBeenCalled();
            expect(document.body.textContent).toContain(message);
            expect(document.body.textContent).not.toContain('Too small');
        });
    });

    it('shows an error instead of an indefinite loading skeleton when a required query fails', () => {
        harness.queries.set('account.list', failed('accounts down'));
        render();
        expect(container.textContent).toContain('accounts down');
        expect(container.querySelector('.animate-pulse')).toBeNull();
    });

    it.each([
        'account.list',
        'externalFirm.list',
        'round.list',
        'rulebook.get',
    ])(
        'keeps the page and says it may be out of date when refreshing %s fails',
        (name) => {
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha')]),
            );
            harness.queries.set(name, {
                ...answer([]),
                ...harness.queries.get(name),
                error: { message: 'refresh down' },
                isError: true,
            });
            render();
            expect(container.textContent).toContain(
                'The rounds data could not be refreshed',
            );
            const add = [...container.querySelectorAll('button')].find(
                (button) => button.textContent === 'Add round',
            );
            expect(add?.disabled).toBe(true);
        },
    );

    it('warns when the external firms could not be loaded, without blocking the rest of the page', () => {
        harness.queries.set('externalFirm.list', failed('firms down'));
        render();
        expect(container.textContent).toContain(
            'firms down. Until then your own firms show as “Other firm”.',
        );
        expect(container.textContent).toContain('No rounds yet');
    });

    it('warns when the rulebook could not be loaded, without blocking the rest of the page', () => {
        harness.queries.set('rulebook.get', failed('rulebook down'));
        render();
        expect(container.textContent).toContain(
            'rulebook down. The standard rules are used until then.',
        );
        expect(container.textContent).toContain('No rounds yet');
    });

    it('warns when the available bankroll could not be loaded, instead of silently leaving option B uncapped', () => {
        harness.queries.set(
            'round.list',
            answer([
                {
                    budgetCents: null,
                    closedOn: '2026-07-01',
                    externalFirmId: null,
                    firmId: FIRST_FIRM.id,
                    id: ROUND_ID,
                    label: 'Q1 push',
                    notes: null,
                    openedOn: '2026-06-01',
                    status: RoundStatus.Closed,
                    userId: USER_ID,
                },
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID })]),
        );
        harness.queries.set('bankroll.summary', failed('bankroll down'));
        render();
        expect(container.textContent).toContain(
            'bankroll down. Option B uses the budget of option A until your bankroll is loaded.',
        );
        expect(container.textContent).toContain('Your rounds');
    });

    it('shows no "Next round" card when no round is closed', () => {
        harness.queries.set(
            'round.list',
            answer([
                {
                    budgetCents: null,
                    closedOn: null,
                    externalFirmId: null,
                    firmId: FIRST_FIRM.id,
                    id: ROUND_ID,
                    label: 'Q1 push',
                    notes: null,
                    openedOn: '2026-06-01',
                    status: RoundStatus.Open,
                    userId: USER_ID,
                },
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID })]),
        );
        render();
        expect(container.textContent).not.toContain('Next round');
        const instance = toolsWorkerBox.instances[0];
        const calls = (instance?.runSpy as unknown as ReturnType<typeof vi.fn>)
            .mock.calls;
        expect(calls).toHaveLength(0);
    });

    it('runs a "Next round" request through the tools worker for a closed round, and shows the scale gate note when thresholds are not set', () => {
        harness.queries.set(
            'round.list',
            answer([
                {
                    budgetCents: null,
                    closedOn: '2026-07-01',
                    externalFirmId: null,
                    firmId: FIRST_FIRM.id,
                    id: ROUND_ID,
                    label: 'Q1 push',
                    notes: null,
                    openedOn: '2026-06-01',
                    status: RoundStatus.Closed,
                    userId: USER_ID,
                },
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID })]),
        );
        const paidFee: LedgerFeeRow = {
            accountId: ALPHA_ID,
            amountCents: usdCents(10_000),
            id: 'fee-alpha',
            kind: FeeKind.EvalPurchase,
            paidOn: '2026-06-01',
            userId: USER_ID,
        };
        harness.queries.set('fee.list', answer([paidFee]));
        const paidPayout: LedgerPayoutRow = {
            accountId: ALPHA_ID,
            approvedOn: null,
            grossCents: usdCents(30_000),
            id: 'payout-alpha',
            netCents: usdCents(30_000),
            paidOn: '2026-06-25',
            requestedOn: '2026-06-20',
            status: PayoutStatus.Paid,
            userId: USER_ID,
        };
        harness.queries.set('payout.list', answer([paidPayout]));
        render();

        expect(container.textContent).not.toContain(
            'Do not set a budget on these figures',
        );
        expect(container.textContent).toContain('Next round');
        expect(container.textContent).toContain('Q1 push');
        const instance = toolsWorkerBox.instances[0];
        expect(instance).toBeDefined();
        const calls = (instance?.runSpy as unknown as ReturnType<typeof vi.fn>)
            .mock.calls;
        expect(calls).toHaveLength(1);
        const [request] = calls.at(-1) as [{ kind: string; runId: number }];
        expect(request.kind).toBe('next-round');

        act(() => {
            instance?.setState({
                phase: 'succeeded',
                result: {
                    kind: ToolsResponseKind.NextRound,
                    optionA: fakeTimelineResult(150),
                    optionB: fakeTimelineResult(900),
                    runId: request.runId,
                },
            });
        });

        expect(container.textContent).toContain('Not filled in');
        expect(container.textContent).toContain('Recommended');
        expect(container.textContent).not.toContain('No recommendation');
        expect(container.textContent).toContain(
            'You hold at most 3 at once, the most this plan allows, and buy a new one when you can also pay for its activation.',
        );
        expect(container.textContent).toContain(TEST_ASSUMPTIONS_TEXT);
    });

    it.each(['rulebook.get', 'bankroll.summary', 'edge.summary'])(
        'calculates no "Next round" from standard values while %s is loading',
        (name) => {
            harness.queries.set(
                'round.list',
                answer([
                    {
                        budgetCents: null,
                        closedOn: '2026-07-01',
                        externalFirmId: null,
                        firmId: FIRST_FIRM.id,
                        id: ROUND_ID,
                        label: 'Q1 push',
                        notes: null,
                        openedOn: '2026-06-01',
                        status: RoundStatus.Closed,
                        userId: USER_ID,
                    },
                ]),
            );
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID })]),
            );
            const settled = harness.queries.get(name);
            harness.queries.delete(name);
            render();
            expect(postedRequests()).toHaveLength(0);
            if (settled === undefined) throw new Error(`no answer for ${name}`);
            harness.queries.set(name, settled);
            render();
            expect(postedRequests()).toHaveLength(1);
        },
    );

    it('says that the journal is missing instead of calculating "Next round" without trades', () => {
        harness.queries.set(
            'round.list',
            answer([
                roundListRow(ROUND_ID, 'Q1 push', {
                    closedOn: '2026-07-01',
                    status: RoundStatus.Closed,
                }),
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID })]),
        );
        harness.queries.set('edge.summary', {
            data: undefined,
            error: new Error('journal down'),
            isError: true,
            isPending: false,
        });
        render();
        expect(container.textContent).toContain(
            'Your journal could not be loaded',
        );
        expect(container.textContent).not.toContain('Next round');
        expect(postedRequests()).toHaveLength(0);

        harness.queries.set('edge.summary', {
            data: { summary: { sampleSize: 0 } },
            error: new Error('refresh down'),
            isError: true,
            isPending: false,
        });
        render();
        expect(container.textContent).toContain('Next round');
        expect(container.textContent).toContain('refresh down');
    });

    it('prices the "Next round" request at the measured rebuy lag and states it on the card (PT-111, F-76)', () => {
        harness.queries.set(
            'round.list',
            answer([
                roundListRow(ROUND_ID, 'Q1 push', {
                    closedOn: '2026-07-01',
                    status: RoundStatus.Closed,
                }),
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([
                account(ALPHA_ID, 'Alpha', {
                    purchasedOn: '2026-05-04',
                    status: AccountStatus.Busted,
                }),
                account(BRAVO_ID, 'Bravo', {
                    purchasedOn: '2026-06-05',
                    replacesAccountId: ALPHA_ID,
                    roundId: ROUND_ID,
                }),
            ]),
        );
        const eventRow = (
            id: string,
            accountId: string,
            kind: AccountEventKind,
            occurredOn: string,
        ) => ({
            accountId,
            createdAt: new Date(`${occurredOn}T12:00:00Z`),
            id,
            kind,
            occurredOn,
            userId: USER_ID,
        });
        harness.queries.set(
            'event.list',
            answer([
                eventRow(
                    'e1',
                    ALPHA_ID,
                    AccountEventKind.Purchased,
                    '2026-05-04',
                ),
                eventRow('e2', ALPHA_ID, AccountEventKind.Busted, '2026-06-01'),
                eventRow(
                    'e3',
                    BRAVO_ID,
                    AccountEventKind.Purchased,
                    '2026-06-05',
                ),
            ]),
        );
        render();
        const instance = toolsWorkerBox.instances[0];
        const calls = (instance?.runSpy as unknown as ReturnType<typeof vi.fn>)
            .mock.calls;
        const [request] = calls.at(-1) as [
            { variant: { policy: { rebuyLagDays: number } } },
        ];
        expect(request.variant.policy.rebuyLagDays).toBe(3);
        expect(container.textContent).toContain(
            'Days until a new account: 3, from 1 of your own.',
        );
    });

    it('says the "Next round" card assumes a zero rebuy lag when none was measured (PT-111, F-76)', () => {
        harness.queries.set(
            'round.list',
            answer([
                roundListRow(ROUND_ID, 'Q1 push', {
                    closedOn: '2026-07-01',
                    status: RoundStatus.Closed,
                }),
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID })]),
        );
        render();
        expect(container.textContent).toContain(
            'A lost account is replaced the same day, because you have not replaced one on this plan yet.',
        );
    });

    it(
        'does not double-fire the next-round worker request when a query refetch returns ' +
            'a referentially new but content-identical array (PT-62e CRITICAL runId-in-key fix)',
        () => {
            harness.queries.set(
                'round.list',
                answer([
                    {
                        budgetCents: null,
                        closedOn: '2026-07-01',
                        externalFirmId: null,
                        firmId: FIRST_FIRM.id,
                        id: ROUND_ID,
                        label: 'Q1 push',
                        notes: null,
                        openedOn: '2026-06-01',
                        status: RoundStatus.Closed,
                        userId: USER_ID,
                    },
                ]),
            );
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID })]),
            );
            const paidFee: LedgerFeeRow = {
                accountId: ALPHA_ID,
                amountCents: usdCents(10_000),
                id: 'fee-alpha',
                kind: FeeKind.EvalPurchase,
                paidOn: '2026-06-01',
                userId: USER_ID,
            };
            harness.queries.set('fee.list', answer([paidFee]));
            const paidPayout: LedgerPayoutRow = {
                accountId: ALPHA_ID,
                approvedOn: null,
                grossCents: usdCents(30_000),
                id: 'payout-alpha',
                netCents: usdCents(30_000),
                paidOn: '2026-06-25',
                requestedOn: '2026-06-20',
                status: PayoutStatus.Paid,
                userId: USER_ID,
            };
            harness.queries.set('payout.list', answer([paidPayout]));
            render();

            const instance = toolsWorkerBox.instances[0];
            expect(instance).toBeDefined();
            const calls = (
                instance?.runSpy as unknown as ReturnType<typeof vi.fn>
            ).mock.calls;
            expect(calls).toHaveLength(1);

            harness.queries.set('fee.list', answer([{ ...paidFee }]));
            harness.queries.set('payout.list', answer([{ ...paidPayout }]));
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID })]),
            );
            render();

            expect(calls).toHaveLength(1);
        },
    );

    it('names a ledger-only member of the closed round as left out of the next-round pricing', () => {
        harness.queries.set(
            'round.list',
            answer([
                {
                    budgetCents: null,
                    closedOn: '2026-07-01',
                    externalFirmId: null,
                    firmId: FIRST_FIRM.id,
                    id: ROUND_ID,
                    label: 'Q1 push',
                    notes: null,
                    openedOn: '2026-06-01',
                    status: RoundStatus.Closed,
                    userId: USER_ID,
                },
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([
                account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID }),
                account(BRAVO_ID, 'My own tracked-account', {
                    planLabel: 'My own tracked plan',
                    planSerial: null,
                    roundId: ROUND_ID,
                    tracking: AccountTracking.LedgerOnly,
                }),
            ]),
        );
        const paidFee: LedgerFeeRow = {
            accountId: ALPHA_ID,
            amountCents: usdCents(10_000),
            id: 'fee-alpha',
            kind: FeeKind.EvalPurchase,
            paidOn: '2026-06-01',
            userId: USER_ID,
        };
        harness.queries.set('fee.list', answer([paidFee]));
        render();

        expect(container.textContent).toContain('Next round');
        expect(container.textContent).toContain('My own tracked-account');
    });

    it('draws the per-firm spread, share positive and interval for two rounds at one firm', () => {
        harness.queries.set(
            'rulebook.get',
            answer({
                ...DEFAULT_RULEBOOK,
                samples: { ...DEFAULT_RULEBOOK.samples, minClosedRounds: 5 },
            }),
        );
        harness.queries.set(
            'round.list',
            answer([
                roundListRow(ROUND_ID, 'Q1 push', {
                    closedOn: '2026-07-01',
                    status: RoundStatus.Closed,
                }),
                roundListRow(SECOND_ROUND_ID, 'Q2 push', {
                    closedOn: '2026-09-01',
                    openedOn: '2026-08-01',
                    status: RoundStatus.Closed,
                }),
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([
                account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID }),
                account(BRAVO_ID, 'Bravo', { roundId: SECOND_ROUND_ID }),
            ]),
        );
        harness.queries.set(
            'fee.list',
            answer([
                feeFor(ALPHA_ID, 'fee-alpha', 50_000, '2026-06-01'),
                feeFor(BRAVO_ID, 'fee-bravo', 50_000, '2026-08-01'),
            ]),
        );
        harness.queries.set(
            'payout.list',
            answer([
                payoutFor(ALPHA_ID, 'payout-alpha', 100_000, '2026-06-20'),
                payoutFor(BRAVO_ID, 'payout-bravo', 25_000, '2026-08-20'),
            ]),
        );
        render();
        const table = element(container, 'table[aria-label="Rounds by firm"]');
        expect(table.textContent).toContain(FIRST_FIRM.displayName);
        expect(table.textContent).toContain('0.5×');
        expect(table.textContent).toContain('2×');
        expect(table.textContent).toContain('only 2 results');
        expect(table.textContent).not.toContain('Few results');
    });

    it('draws the per-firm spread from closed rounds only and says so beside the open round it leaves out', () => {
        harness.queries.set(
            'round.list',
            answer([
                roundListRow(ROUND_ID, 'Q1 push', {
                    closedOn: '2026-07-01',
                    status: RoundStatus.Closed,
                }),
                roundListRow(SECOND_ROUND_ID, 'Q2 push', {
                    openedOn: '2026-08-01',
                }),
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([
                account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID }),
                account(BRAVO_ID, 'Bravo', { roundId: SECOND_ROUND_ID }),
            ]),
        );
        harness.queries.set(
            'fee.list',
            answer([
                feeFor(ALPHA_ID, 'fee-alpha', 50_000, '2026-06-01'),
                feeFor(BRAVO_ID, 'fee-bravo', 50_000, '2026-08-01'),
            ]),
        );
        harness.queries.set(
            'payout.list',
            answer([
                payoutFor(ALPHA_ID, 'payout-alpha', 100_000, '2026-06-20'),
            ]),
        );
        render();
        const table = element(container, 'table[aria-label="Rounds by firm"]');
        const headers = Array.from(
            table.querySelectorAll('th'),
            (header) => header.textContent,
        );
        expect(headers).toContain('Closed');
        const cells = Array.from(
            table.querySelectorAll(':scope tbody tr > :is(th, td)'),
            (cell) => cell.textContent,
        );
        expect(cells.slice(0, 3)).toEqual([FIRST_FIRM.displayName, '2', '1']);
        expect(cells).toContain('2×');
        expect(cells).not.toContain('0×');
        expect(table.textContent).toContain('only 1 result');
        expect(infoText(container, 'Rounds by firm')).toContain(
            'Only closed rounds count, each with its return so far. Accounts in a closed round can still be active and pay out later.',
        );
    });

    it('names how many rounds have no firm and are left out of the per-firm spread', () => {
        harness.queries.set(
            'round.list',
            answer([
                roundListRow(ROUND_ID, 'Loose round', {
                    externalFirmId: null,
                    firmId: null,
                }),
            ]),
        );
        render();
        expect(container.textContent).toContain(
            '1 round without a firm, not in this table',
        );
    });

    it('shows no per-firm spread card when there are no rounds', () => {
        render();
        expect(
            container.querySelector('table[aria-label="Rounds by firm"]'),
        ).toBeNull();
        expect(container.textContent).not.toContain('Rounds without a firm');
    });

    it("shows each round's payouts, cycle length and in-progress members under their columns", () => {
        harness.queries.set(
            'round.list',
            answer([
                roundListRow(ROUND_ID, 'Q1 push', {
                    closedOn: '2026-07-20',
                    status: RoundStatus.Closed,
                }),
            ]),
        );
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha', { roundId: ROUND_ID })]),
        );
        harness.queries.set(
            'fee.list',
            answer([feeFor(ALPHA_ID, 'fee-alpha', 10_000, '2026-06-01')]),
        );
        harness.queries.set(
            'payout.list',
            answer([payoutFor(ALPHA_ID, 'payout-alpha', 30_000, '2026-07-12')]),
        );
        render();
        const table = element(container, 'table[aria-label="Rounds"]');
        const headers = [...table.querySelectorAll('th')].map(
            (cell) => cell.textContent,
        );
        expect(headers).toEqual(
            expect.arrayContaining(['Payouts', 'Return so far', 'Active']),
        );
        const cells = [...table.querySelectorAll(':scope tbody td')].map(
            (cell) => cell.textContent,
        );
        expect(cells).toContain('$300');
        expect(cells).toContain('3×in 41 days');
        expect(cells).toContain('1');
    });
});

function fakeTimelineResult(cashEnd: number) {
    return {
        assumptions: TEST_ASSUMPTIONS,
        buyingPolicy: {
            accountLimit: 3,
            isDefaultLimit: true,
            liveTransferHazard: null,
            purchase: { kind: PurchaseOutlookKind.Covered },
            waitingLimit: { kind: WaitingLimitKind.Idle, sessions: 5 },
        },
        cardsBoughtP50: 1,
        cashP10: [100, cashEnd],
        cashP50: [100, cashEnd],
        cashP90: [100, cashEnd],
        cumulativeSpendP10: [0, 0],
        cumulativeSpendP50: [0, 0],
        cumulativeSpendP90: [0, 0],
        days: [0, 1],
        finalNetP50: cashEnd - 100,
        measuredCycleDays: null,
        pathRuin: 0.1,
        payoutP10: [0, 0],
        payoutP50: [0, 0],
        payoutP90: [0, 0],
        pFinalNetNegative: 0.2,
        withdrawnP10: [0, 0],
        withdrawnP50: [0, 0],
        withdrawnP90: [0, 0],
    };
}
