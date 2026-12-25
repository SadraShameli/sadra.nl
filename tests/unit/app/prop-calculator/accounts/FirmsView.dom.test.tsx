import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { firmsModelOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/firms/firmsModel';
import { FirmsView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/firms/FirmsView';
import {
    AccountStage,
    AccountStatus,
    AccountTracking,
    DashboardBalanceConvention,
} from '~/lib/prop-accounts';
import {
    ALL_FIRMS,
    NO_PLAN_OPT_INS,
    type Plan,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';

import { dialogTitled } from '../../../components/formDialog';
import { chooseRowAction } from '../../../components/rowActionsMenu';
import { withInfoTexts } from '../infoPopover';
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
        throw new Error('no modeled plan for the firms view test');
    }
    return { firm, plan };
}

function isScaleGateBusy(scope: HTMLElement): boolean {
    const heading = [...scope.querySelectorAll('h2')].find(
        (candidate) => candidate.textContent === 'Ready for larger accounts?',
    );
    return (
        (heading
            ?.closest('[data-slot="card"]')
            ?.querySelector('[data-slot="skeleton"]') ?? null) !== null
    );
}

const { firm: FIRST_FIRM, plan: FIRST_PLAN } = firstModeledPlan();

const USER_ID = 'user-a';
const TODAY = '2026-09-26';
const ALPHA_ID = '2a4c6e8f-1b3d-4f5a-9c7e-0d2f4a6c8e1b';

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const set = vi.fn(() => Promise.resolve({}));
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    return {
        queries,
        query: (name: string) => ({
            query: () => queries.get(name) ?? pending,
        }),
        reset() {
            queries.clear();
            set.mockClear();
        },
        set,
    };
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/firms/firmsModel',
    {
        spy: true,
    },
);

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts/firms',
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
                edge: { summary: harness.query('edge.summary') },
                event: { list: harness.query('event.list') },
                externalFirm: { list: harness.query('externalFirm.list') },
                fee: { list: harness.query('fee.list') },
                firmEngagement: {
                    list: harness.query('firmEngagement.list'),
                    set: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: harness.set,
                        }),
                    },
                },
                payout: { list: harness.query('payout.list') },
                rulebook: { get: harness.query('rulebook.get') },
            },
            queryClient: () => ({
                propAccounts: { invalidate: () => Promise.resolve() },
            }),
        },
    });
});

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

function accountEvent(
    accountId: string,
    kind: string,
    occurredOn: string,
    id: string,
) {
    return {
        accountId,
        createdAt: new Date(`${occurredOn}T12:00:00Z`),
        id,
        kind,
        occurredOn,
        userId: USER_ID,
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

function engagement(overrides: Record<string, unknown> = {}) {
    return {
        createdAt: new Date('2026-06-01T12:00:00Z'),
        externalFirmId: null,
        firmId: FIRST_FIRM.id,
        id: 'engagement-a',
        note: null,
        reason: null,
        sentLiveOn: null,
        sinceOn: '2026-06-01',
        status: 'active',
        updatedAt: new Date('2026-06-01T12:00:00Z'),
        userId: USER_ID,
        ...overrides,
    };
}

function failed(message: string): FakeQuery {
    return {
        data: undefined,
        error: { message },
        isError: true,
        isPending: false,
    };
}

function firmStatusForm(): HTMLElement {
    return element(dialogTitled(`Status of ${FIRST_FIRM.displayName}`), 'form');
}

function firmStatusSelect(): HTMLSelectElement {
    return element(firmStatusForm(), 'select') as HTMLSelectElement;
}

function loading(): FakeQuery {
    return { data: undefined, error: null, isError: false, isPending: true };
}

function openFirmForm() {
    chooseRowAction(FIRST_FIRM.displayName, 'Change status');
}

function paidPayoutRow(accountId: string, paidOn: string, id: string) {
    return {
        accountId,
        approvedOn: null,
        grossCents: 5000,
        id,
        netCents: null,
        paidOn,
        requestedOn: paidOn,
        status: 'paid',
        userId: USER_ID,
    };
}

async function submitFirmForm() {
    const form = firmStatusForm();
    await act(async () => {
        form.dispatchEvent(
            new Event('submit', { bubbles: true, cancelable: true }),
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
}

describe('FirmsView', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render() {
        act(() => {
            root.render(<FirmsView />);
        });
    }

    beforeEach(() => {
        vi.useFakeTimers({
            now: new Date(`${TODAY}T12:00:00Z`),
            toFake: ['Date'],
        });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.reset();
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        harness.queries.set(
            'edge.summary',
            answer({ summary: { sampleSize: 0 }, truncated: false }),
        );
        harness.queries.set('event.list', answer([]));
        harness.queries.set('externalFirm.list', answer([]));
        harness.queries.set('fee.list', answer([]));
        harness.queries.set('firmEngagement.list', answer([]));
        harness.queries.set('payout.list', answer([]));
        harness.queries.set('rulebook.get', answer(DEFAULT_RULEBOOK));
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

    it('lists a firm with its lifetime and active account counts', () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        render();
        expect(container.textContent).toContain(FIRST_FIRM.displayName);
        const row = element(container, 'tbody tr');
        expect(row.textContent).toContain('1');
    });

    it('sorts the firms by their account count as a number, 2 before 10', () => {
        const externalFirmId = '5d1e2f3a-4b5c-4d6e-8f70-81a2b3c4d5e6';
        harness.queries.set(
            'externalFirm.list',
            answer([{ id: externalFirmId, name: 'Hola Prime' }]),
        );
        harness.queries.set(
            'account.list',
            answer([
                ...Array.from({ length: 10 }, (_, index) =>
                    account(
                        `modeled-${String(index)}`,
                        `Alpha ${String(index)}`,
                    ),
                ),
                ...['own-1', 'own-2'].map((id) =>
                    account(id, id, {
                        externalFirmId,
                        firmId: null,
                        planLabel: 'Own 50K',
                        planSerial: null,
                        tracking: AccountTracking.LedgerOnly,
                    }),
                ),
            ]),
        );
        render();
        clickColumnHeader(container, 'Accounts');
        expect(columnTexts(container, 'Accounts')).toEqual(['2', '10']);
        clickColumnHeader(container, 'Accounts');
        expect(columnTexts(container, 'Accounts')).toEqual(['10', '2']);
    });

    it('moves to the next day in a page left open past midnight (PT-34e)', () => {
        render();
        expect(vi.mocked(firmsModelOf).mock.lastCall?.[0].asOf).toBe(TODAY);
        vi.setSystemTime(new Date('2026-09-27T00:00:01Z'));
        act(() => {
            document.dispatchEvent(new Event('visibilitychange'));
        });
        expect(vi.mocked(firmsModelOf).mock.lastCall?.[0].asOf).toBe(
            '2026-09-27',
        );
    });

    it('names the unmet scale-gate condition, or that thresholds are not set', () => {
        render();
        expect(container.textContent).toContain('Ready for larger accounts?');
        expect(container.textContent).toContain(
            'Fill in your rulebook how many results',
        );
    });

    it('sets a firm to paused with a reason through firmEngagement.set', async () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        render();
        openFirmForm();
        chooseSelectValue(document.body, 'paused');
        await submitFirmForm();
        expect(harness.set).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain('Choose a reason.');
        chooseSelectValue(document.body, 'other');
        await submitFirmForm();
        expect(harness.set).toHaveBeenCalledWith(
            expect.objectContaining({
                externalFirmId: null,
                firmId: FIRST_FIRM.id,
                reason: 'other',
                sentLiveOn: null,
                status: 'paused',
            }),
        );
    });

    it('requires a sent-live date once the reason is sent live', async () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        render();
        openFirmForm();
        chooseSelectValue(document.body, 'paused');
        chooseSelectValue(document.body, 'sent-live');
        await submitFirmForm();
        expect(harness.set).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain(
            'Choose the date on which the firm sent you live.',
        );
    });

    it('shows an error instead of an indefinite loading skeleton when a required query fails', () => {
        harness.queries.set('account.list', failed('accounts down'));
        render();
        expect(container.textContent).toContain('accounts down');
        expect(container.querySelector('.animate-pulse')).toBeNull();
    });

    it.each(['account.list', 'externalFirm.list', 'rulebook.get'])(
        'keeps the roster and says it may be out of date when refreshing %s fails',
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
                'The firms data could not be refreshed',
            );
            expect(container.textContent).toContain(FIRST_FIRM.displayName);
        },
    );

    it('does not save a status over firm statuses that could not be refreshed', async () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        harness.queries.set('firmEngagement.list', {
            ...answer([]),
            error: { message: 'refresh down' },
            isError: true,
        });
        render();
        openFirmForm();
        await submitFirmForm();
        expect(harness.set).not.toHaveBeenCalled();
    });

    it('warns when the firm status could not be loaded, without blocking the roster', () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        harness.queries.set('firmEngagement.list', failed('status down'));
        render();
        expect(container.textContent).toContain(
            'Your firms could not be loaded',
        );
        expect(container.textContent).toContain(
            'status down. Every firm counts as active until then.',
        );
        expect(container.textContent).toContain(FIRST_FIRM.displayName);
    });

    it('never saves a status change while the firm-status query has failed to load', async () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        harness.queries.set('firmEngagement.list', failed('status down'));
        render();
        openFirmForm();
        const save = element(firmStatusForm(), 'button[type="submit"]');
        expect((save as HTMLButtonElement).disabled).toBe(true);
        await submitFirmForm();
        expect(harness.set).not.toHaveBeenCalled();
    });

    it('offers no status and no status change while the firm-status query is still loading', () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        harness.queries.set('firmEngagement.list', loading());
        render();
        expect(container.textContent).toContain('Your firms');
        expect(container.textContent).not.toContain(FIRST_FIRM.displayName);
        expect(
            container.querySelectorAll(':scope tbody [data-slot="skeleton"]')
                .length,
        ).toBeGreaterThan(0);
    });

    it('shows the loaded status once a failed firm-status query resolves after the row has already rendered', async () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        harness.queries.set('firmEngagement.list', failed('status down'));
        render();
        openFirmForm();
        expect(firmStatusSelect().value).toBe('active');

        harness.queries.set(
            'firmEngagement.list',
            answer([engagement({ reason: 'other', status: 'paused' })]),
        );
        render();

        expect(firmStatusSelect().value).toBe('paused');
        await submitFirmForm();
        expect(harness.set).toHaveBeenCalledWith(
            expect.objectContaining({ status: 'paused' }),
        );
    });

    it('keeps what was chosen when a refresh of the firm statuses fails', () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        render();
        openFirmForm();
        chooseSelectValue(document.body, 'paused');
        harness.queries.set('firmEngagement.list', {
            ...answer([]),
            error: { message: 'refresh down' },
            isError: true,
        });
        render();
        expect(firmStatusSelect().value).toBe('paused');
    });

    it('disables every status-form field, not only Save, when the firm-status query failed', () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        harness.queries.set('firmEngagement.list', failed('status down'));
        render();
        openFirmForm();
        const form = firmStatusForm();

        const statusSelect = element(form, 'select') as HTMLSelectElement;
        expect(statusSelect.disabled).toBe(true);
        const sinceInput = element(
            form,
            '[data-slot="iso-date-input"]',
        ) as HTMLInputElement;
        expect(sinceInput.disabled).toBe(true);

        chooseSelectValue(form, 'paused');
        const reasonSelect = [...form.querySelectorAll('select')].find(
            (candidate) =>
                [...candidate.options].some(
                    (option) => option.value === 'sent-live',
                ),
        );
        if (reasonSelect === undefined) {
            throw new Error('the reason select never rendered');
        }
        expect(reasonSelect.disabled).toBe(true);

        chooseSelectValue(form, 'sent-live');
        const dateInputs = [
            ...form.querySelectorAll('[data-slot="iso-date-input"]'),
        ] as HTMLInputElement[];
        expect(dateInputs.length).toBe(2);
        for (const input of dateInputs) {
            expect(input.disabled).toBe(true);
        }
    });

    it('warns when the journal could not be loaded, without blocking the scale gate', () => {
        harness.queries.set('edge.summary', failed('journal down'));
        render();
        expect(container.textContent).toContain(
            'journal down. Until then your trades do not count for larger accounts.',
        );
        expect(container.textContent).toContain('Ready for larger accounts?');
    });

    it('prints why the transfer rate is unavailable instead of crashing when more accounts moved live than paid payouts exist', () => {
        const firstId = '3b5d7f9a-2c4e-4a6b-8d0f-1e3a5c7e9b2d';
        const secondId = '4c6e8a0b-3d5f-4b7c-9e1a-2f4b6d8f0c3e';
        harness.queries.set(
            'account.list',
            answer([
                account(firstId, 'First', {
                    purchasedOn: '2026-01-01',
                    stage: AccountStage.Funded,
                }),
                account(secondId, 'Second', {
                    purchasedOn: '2026-01-02',
                    stage: AccountStage.Funded,
                }),
            ]),
        );
        harness.queries.set(
            'event.list',
            answer([
                accountEvent(firstId, 'purchased', '2026-01-01', 'e1'),
                accountEvent(firstId, 'eval-passed', '2026-01-05', 'e2'),
                accountEvent(firstId, 'moved-live', '2026-03-10', 'e3'),
                accountEvent(secondId, 'purchased', '2026-01-02', 'e4'),
                accountEvent(secondId, 'eval-passed', '2026-01-06', 'e5'),
                accountEvent(secondId, 'moved-live', '2026-03-12', 'e6'),
            ]),
        );
        harness.queries.set(
            'payout.list',
            answer([paidPayoutRow(firstId, '2026-02-01', 'p1')]),
        );
        render();
        expect(withInfoTexts(container)).toContain(
            '2 accounts went live after 1 payout.',
        );
        expect(container.querySelector('.animate-pulse')).toBeNull();
    });

    it('gives a ledger-only firm a transfer-rate row stating why no rate exists', () => {
        harness.queries.set(
            'account.list',
            answer([
                account(ALPHA_ID, 'Hola', {
                    externalFirmId: '0b8c7f0e-6f3a-4f55-9a3e-8f4c1d2e3a4b',
                    firmId: null,
                    planLabel: 'Hola Prime 100K',
                    planSerial: null,
                    stage: AccountStage.Live,
                    tracking: AccountTracking.LedgerOnly,
                }),
            ]),
        );
        render();
        const row = element(container, 'tbody tr');
        expect(row.textContent).not.toContain('n/a');
        const reasons = withInfoTexts(row);
        expect(reasons).toContain('Per payout: no payouts yet.');
        expect(reasons).toContain('funded months yet.');
    });

    it('holds the scale gate back instead of an unmet condition while the rulebook is still loading', () => {
        harness.queries.set('rulebook.get', loading());
        render();
        expect(container.textContent).toContain('Ready for larger accounts?');
        expect(isScaleGateBusy(container)).toBe(true);
        expect(container.textContent).not.toContain('Fill in your rulebook');
    });

    it('holds the scale gate back instead of an unmet journal-trades condition while the journal is still loading, then the gate once it settles', () => {
        harness.queries.set(
            'rulebook.get',
            answer({
                ...DEFAULT_RULEBOOK,
                samples: {
                    ...DEFAULT_RULEBOOK.samples,
                    minEvalAttempts: 1,
                    minFundedAccounts: 1,
                    minTrades: 5,
                },
            }),
        );
        harness.queries.set('edge.summary', loading());
        render();
        expect(isScaleGateBusy(container)).toBe(true);
        expect(container.textContent).not.toContain('0, at least 5');

        harness.queries.set(
            'edge.summary',
            answer({ summary: { sampleSize: 0 }, truncated: false }),
        );
        render();
        expect(isScaleGateBusy(container)).toBe(false);
        expect(container.textContent).toContain(
            'Trades in your journal0, at least 5',
        );
    });

    it('shows the scale gate once both the rulebook and the journal have answered', () => {
        render();
        expect(isScaleGateBusy(container)).toBe(false);
        expect(container.textContent).toContain('Fill in your rulebook');
    });

    it('shows missing values through the shared MissingValue instead of its own not-applicable text', () => {
        const source = readFileSync(
            path.join(
                process.cwd(),
                'src/app/[locale]/(dashboard)/profile/prop-calculator/accounts/firms/FirmsView.tsx',
            ),
            'utf8',
        );
        expect(source).not.toMatch(/const NOT_APPLICABLE\b/);
        expect(source).not.toMatch(/'n\/a'/u);
        expect(source).toMatch(
            /import \{ MissingValue \} from '~\/components\/MissingValue'/,
        );
    });

    it('starts with adding an account while there is none', () => {
        harness.queries.set('account.list', answer([]));
        render();
        expect(container.textContent).toContain('No firms yet');
        expect(
            container.querySelector('a[href$="/accounts/new"]'),
        ).not.toBeNull();
        expect(container.textContent).not.toContain(
            'Ready for larger accounts?',
        );
    });
});
