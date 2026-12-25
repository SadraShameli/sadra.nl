import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { usePublishedCrumb } from '~/app/[locale]/(dashboard)/_components/pageCrumbStore';
import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { decodeState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/urlState';
import {
    type AccountFromStateFigures,
    type OverviewOutcome,
    OverviewOutcomeKind,
    type OverviewRequest,
    overviewRequestKey,
    OverviewRequestKind,
    ValueChainStepOutcomeKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { AccountDetailView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/AccountDetailView';
import {
    type EventPreviewer,
    NO_EVENT_PREVIEW,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/eventOptions';
import { EventsSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/EventsSection';
import {
    AccountEventKind,
    AccountStage,
    AccountStatus,
    AccountTracking,
    BankrollTransferKind,
    BustCause,
    DashboardBalanceConvention,
    FeeKind,
    feePrefillCents,
    FirmEngagementReason,
    FirmEngagementStatus,
    formatUsdCents,
    PayoutStatus,
    SnapshotSource,
    usdCents,
    usdCentsToText,
} from '~/lib/prop-accounts';
import {
    ALL_FIRMS,
    AlphaFuturesVariant,
    ApexVariant,
    findFirm,
    FirmId,
    FtmoFuturesVariant,
    MffuVariant,
    type Plan,
    serializePlanId,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    SizingStage,
    StartBasis,
} from '~/lib/prop-calculator/advisor';
import {
    MilestoneKind,
    ValueResultKind,
} from '~/lib/prop-calculator/advisor/value';
import {
    PropRecord,
    type PropRejection,
    PropStoredRecordRejection,
} from '~/lib/schemas/propAccountOutputs';
import { routes } from '~/lib/site/routes';

import {
    dialogTitled,
    findDialogTitled,
    typeInto,
} from '../../../components/formDialog';
import {
    chooseRowAction,
    confirmRowAction,
    openRowActions,
    rowActionItem,
    rowActionLabels,
} from '../../../components/rowActionsMenu';
import { transfer } from '../../../lib/prop-accounts/metrics/ledgerFixtures';
import { withInfoTexts } from '../infoPopover';
import { statStripValue } from '../statStripValue';
import { clickColumnHeader, columnTexts } from '../tableSorting';
import { pickOption } from './pickOption';

interface FakeQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
}

const TODAY = '2026-09-26';
const USER_ID = 'user-a';
const ALPHA_ID = '0b6f3c1e-1d2a-4c3b-9e8f-7a6b5c4d3e2f';
const BRAVO_ID = '5b0c3f7e-8a51-4c4e-9f0a-3d0f1c2b4a61';
const PAYOUT_ID = '9c1d2e3f-4a5b-4c6d-8e7f-0a1b2c3d4e5f';
const CHARLIE_ID = '7d2e4f6a-9b1c-4d3e-8f5a-6b7c8d9e0f1a';
const DELTA_ID = '2a4c6e8f-1b3d-4f5a-9c7e-0d2f4a6c8e1b';
const ECHO_ID = '3e5a7c9b-2d4f-4a6c-8e0b-1f3a5c7e9d2b';
const FEE_ID = '6f8a0c2e-4b6d-4e8f-9a1c-3d5f7b9e1a3c';
const GROUP_ID = '8b0d2f4a-6c8e-4a1b-9d3f-5e7a9c1b3d5f';

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const requested = new Set<string>();
    const mutate = new Map<string, ReturnType<typeof vi.fn>>();
    const mutateAsync = new Map<string, ReturnType<typeof vi.fn>>();
    const invalidate = vi.fn(() => Promise.resolve());
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    function mutateOf(name: string) {
        const existing = mutate.get(name);
        if (existing !== undefined) return existing;
        const created = vi.fn();
        mutate.set(name, created);
        return created;
    }
    function mutateAsyncOf(name: string) {
        const existing = mutateAsync.get(name);
        if (existing !== undefined) return existing;
        const created = vi.fn(() => Promise.resolve({}));
        mutateAsync.set(name, created);
        return created;
    }
    return {
        invalidate,
        mutateAsyncOf,
        mutateOf,
        mutation: (name: string) => ({
            mutation: () => ({
                isPending: false,
                mutate: mutateOf(name),
                mutateAsync: mutateAsyncOf(name),
            }),
        }),
        queries,
        query: (name: string) => ({
            query: () => {
                requested.add(name);
                return queries.get(name) ?? pending;
            },
        }),
        requested,
        reset() {
            queries.clear();
            requested.clear();
            mutate.clear();
            mutateAsync.clear();
            invalidate.mockClear();
        },
    };
});

vi.mock(
    '~/components/PageTabs',
    () => import('../../../../stubs/openPageTabs'),
);

vi.mock(
    '~/components/PendingPage',
    () => import('../../../../stubs/pendingPage'),
);

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('sonner', () => ({
    toast: { error: vi.fn(), success: vi.fn() },
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: {
                    archive: harness.mutation('account.archive'),
                    get: harness.query('account.get'),
                    list: harness.query('account.list'),
                    remove: harness.mutation('account.remove'),
                    unarchive: harness.mutation('account.unarchive'),
                    upgradeToModeled: harness.mutation(
                        'account.upgradeToModeled',
                    ),
                },
                bankroll: { list: harness.query('bankroll.list') },
                copyGroup: { list: harness.query('copyGroup.list') },
                decision: {
                    latestForAll: harness.query('decision.latestForAll'),
                    list: harness.query('decision.list'),
                    listForAccount: harness.query('decision.listForAccount'),
                },
                event: {
                    list: harness.query('event.list'),
                    listForAccount: harness.query('event.listForAccount'),
                    record: harness.mutation('event.record'),
                },
                externalFirm: { list: harness.query('externalFirm.list') },
                fee: {
                    create: harness.mutation('fee.create'),
                    list: harness.query('fee.list'),
                    remove: harness.mutation('fee.remove'),
                    update: harness.mutation('fee.update'),
                },
                firmEngagement: {
                    set: harness.mutation('firmEngagement.set'),
                },
                payout: {
                    create: harness.mutation('payout.create'),
                    list: harness.query('payout.list'),
                    remove: harness.mutation('payout.remove'),
                    update: harness.mutation('payout.update'),
                },
                rulebook: { get: harness.query('rulebook.get') },
                snapshot: {
                    create: harness.mutation('snapshot.create'),
                    latestForAll: harness.query('snapshot.latestForAll'),
                    latestTwoForAll: harness.query('snapshot.latestTwoForAll'),
                    listForAccount: harness.query('snapshot.listForAccount'),
                    remove: harness.mutation('snapshot.remove'),
                    update: harness.mutation('snapshot.update'),
                },
                violation: {
                    create: harness.mutation('violation.create'),
                    list: harness.query('violation.list'),
                    remove: harness.mutation('violation.remove'),
                    update: harness.mutation('violation.update'),
                },
            },
            queryClient: () => ({
                propAccounts: {
                    account: {
                        get: { cancel: harness.invalidate },
                        invalidate: harness.invalidate,
                    },
                    invalidate: harness.invalidate,
                },
            }),
        },
    });
});

const PLAN = apexEod50k();

const CONFIRMING_PREVIEW: EventPreviewer = (draft) => ({
    lines: [`Recording ${draft.kind} changes the sibling accounts.`],
    requiresConfirmation: true,
    title: 'Before you record this event',
});

const PLAIN_PREVIEW: EventPreviewer = () => ({
    lines: ['Nothing else changes.'],
    requiresConfirmation: false,
    title: 'What this records',
});

const ENDED_NOTICE =
    'A lost, closed or archived account has no value or next payout.';

const SECTION_HEADINGS = [
    'Plan rules',
    'Balances',
    'Payouts',
    'Fees',
    'Events',
    'Violations',
    'Replaced accounts',
];

const ALPHA = account(ALPHA_ID, 'Alpha', { status: AccountStatus.Busted });
const BRAVO = account(BRAVO_ID, 'Bravo', {
    purchasedOn: '2026-08-13',
    replacesAccountId: ALPHA_ID,
});

const ALL_EVENTS = [
    event('e-a1', ALPHA_ID, AccountEventKind.Purchased, '2026-08-03'),
    event('e-a2', ALPHA_ID, AccountEventKind.Busted, '2026-08-10'),
    event('e-b1', BRAVO_ID, AccountEventKind.Purchased, '2026-08-13'),
];

function account(
    id: string,
    label: string,
    overrides: Record<string, unknown> = {},
) {
    return {
        accountSize: 50_000,
        archivedAt: null,
        copyGroupId: null,
        createdAt: new Date('2026-08-01T12:00:00Z'),
        dashboardConvention: DashboardBalanceConvention.Nominal,
        externalAlias: null,
        externalFirmId: null,
        firmId: FirmId.Apex,
        firstFundedTradeOn: null,
        fundedOn: null,
        id,
        label,
        liveStartBalanceCents: null,
        notes: null,
        optIns: {},
        personalRules: {},
        planLabel: null,
        planRulesFingerprint: null,
        planSerial: serializePlanId(PLAN.id),
        purchasedOn: '2026-08-03',
        readIssues: [],
        replacesAccountId: null,
        stage: AccountStage.Eval,
        status: AccountStatus.Active,
        tags: [],
        tracking: AccountTracking.Modeled,
        updatedAt: new Date('2026-08-01T12:00:00Z'),
        userId: USER_ID,
        ...overrides,
    };
}

function alphaStandard50k(): Plan {
    const plan = findFirm(FirmId.AlphaFutures)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.AlphaFutures,
        variant: AlphaFuturesVariant.Standard,
    });
    if (plan === undefined) throw new Error('no Alpha Futures 50K plan');
    return plan;
}

function answer(data: unknown): FakeQuery {
    return { data, error: null, isError: false, isPending: false };
}

function answerEverything(overrides: Record<string, FakeQuery> = {}) {
    harness.queries.set('account.get', answer(BRAVO));
    harness.queries.set('account.list', answer([ALPHA, BRAVO]));
    harness.queries.set(
        'snapshot.listForAccount',
        answer([
            snapshot('s2', '2026-09-20', 5_100_000),
            snapshot('s1', '2026-09-01', 5_000_000),
        ]),
    );
    harness.queries.set('payout.list', answer([payout()]));
    harness.queries.set('fee.list', answer([]));
    harness.queries.set('violation.list', answer([]));
    harness.queries.set('decision.listForAccount', answer([]));
    harness.queries.set(
        'event.listForAccount',
        answer(ALL_EVENTS.filter((row) => row.accountId === BRAVO_ID)),
    );
    harness.queries.set('event.list', answer(ALL_EVENTS));
    harness.queries.set('rulebook.get', answer(DEFAULT_RULEBOOK));
    harness.queries.set('copyGroup.list', answer([]));
    harness.queries.set('bankroll.list', answer([]));
    harness.queries.set('decision.latestForAll', answer([]));
    harness.queries.set('decision.list', answer([]));
    harness.queries.set(
        'snapshot.latestForAll',
        answer([snapshot('s2', '2026-09-20', 5_100_000)]),
    );
    harness.queries.set(
        'snapshot.latestTwoForAll',
        answer([snapshot('s2', '2026-09-20', 5_100_000)]),
    );
    for (const [name, query] of Object.entries(overrides)) {
        harness.queries.set(name, query);
    }
}

function apexEod50k(): Plan {
    const plan = findFirm(FirmId.Apex)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Apex,
        variant: ApexVariant.Eod,
    });
    if (plan === undefined) throw new Error('no Apex EOD 50K plan');
    return plan;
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

function CrumbProbe() {
    return usePublishedCrumb()?.name;
}

function event(
    id: string,
    accountId: string,
    kind: AccountEventKind,
    occurredOn: string,
) {
    return {
        accountId,
        createdAt: new Date(`${occurredOn}T12:00:00Z`),
        detail: { changes: [], note: null },
        id,
        kind,
        occurredOn,
        updatedAt: new Date(`${occurredOn}T12:00:00Z`),
        userId: USER_ID,
    };
}

function fee(overrides: Record<string, unknown> = {}) {
    return {
        accountId: BRAVO_ID,
        amountCents: 59_000,
        createdAt: new Date('2026-08-13T12:00:00Z'),
        id: FEE_ID,
        kind: FeeKind.EvalPurchase,
        note: null,
        paidOn: '2026-08-13',
        updatedAt: new Date('2026-08-13T12:00:00Z'),
        userId: USER_ID,
        ...overrides,
    };
}

async function flush() {
    await act(async () => {
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
    });
}

function fromStateFigures(valueNow: number): AccountFromStateFigures {
    const value = {
        creditFree: { standardError: 70, value: valueNow },
        creditInclusive: { standardError: 70, value: valueNow + 150 },
        kind: ValueResultKind.Value as const,
        seed: 42,
        trials: 2000,
    };
    return {
        milestone: {
            debited: 1000,
            kind: MilestoneKind.Funded,
            received: 400,
            unmetGates: [],
            value: { kind: ValueChainStepOutcomeKind.Value, value },
        },
        nextPayout: null,
        stage: SizingStage.Eval,
        startBasis: StartBasis.FromState,
        trials: 2000,
        valueNow: value,
    };
}

function inputLabelled(scope: ParentNode, label: string): HTMLElement {
    const labelElement = [...scope.querySelectorAll('label')].find(
        (candidate) =>
            candidate.textContent.replace('(optional)', '').trim() === label,
    );
    const control =
        labelElement === undefined
            ? null
            : document.querySelector<HTMLElement>(
                  `#${CSS.escape(labelElement.htmlFor)}`,
              );
    if (control === null) throw new Error(`no control labelled ${label}`);
    return control;
}

function mffuPro50k(): Plan {
    const plan = findFirm(FirmId.Mffu)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.Pro,
    });
    if (plan === undefined) throw new Error('no MFF Pro 50K plan');
    return plan;
}

function openRecordDialog(
    section: HTMLElement,
    trigger: string,
    title: string,
): HTMLElement {
    act(() => {
        buttonLabelled(section, trigger).click();
    });
    return dialogTitled(title);
}

function payout(overrides: Record<string, unknown> = {}) {
    return {
        accountId: BRAVO_ID,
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
        ...overrides,
    };
}

function readAmount(dialog: ParentNode): string {
    return (
        inputLabelled(dialog, 'Amount') as HTMLInputElement
    ).value.replaceAll(',', '');
}

function rebuyLagOfLink(anchor: HTMLAnchorElement | undefined): number {
    const query = anchor?.getAttribute('href')?.split('?', 2)[1];
    if (query === undefined) throw new Error('no simulator link');
    return decodeState(
        new URLSearchParams(query),
        ALL_FIRMS,
        defaultCalculatorState(),
    ).rebuyLagDays;
}

function rejectionError(message: string, rejection: PropRejection): Error {
    return Object.assign(new Error(message), {
        data: { propRejection: rejection },
    });
}

async function settle() {
    await act(async () => {
        await new Promise((resolve) => {
            setTimeout(resolve, 30);
        });
    });
}

function snapshot(
    id: string,
    asOf: string,
    balanceCents: number,
    overrides: Record<string, unknown> = {},
) {
    return {
        accountId: BRAVO_ID,
        asOf,
        balanceAtLastPayoutCents: null,
        balanceCents,
        createdAt: new Date(`${asOf}T12:00:00Z`),
        cumulativePayoutCents: null,
        cycleBestDayProfitCents: null,
        dashboardFloorCents: null,
        evalBestDayProfitCents: null,
        floorAtLastPayoutCents: null,
        highestEodBalanceCents: null,
        highestIntradayBalanceCents: null,
        id,
        lastPayoutOn: null,
        lastTradedOn: null,
        payoutsTaken: null,
        qualifyingDaysSinceLastPayout: null,
        source: SnapshotSource.Manual,
        tradingDays: null,
        updatedAt: new Date(`${asOf}T12:00:00Z`),
        userId: USER_ID,
        ...overrides,
    };
}

function storedRecordRejection(
    record: PropRecord,
    recordId: string,
): PropRejection {
    return {
        lifecycleRejection: null,
        limit: null,
        quota: null,
        reason: PropStoredRecordRejection.InvalidStoredRecord,
        record,
        recordId,
    };
}

async function submit(scope: ParentNode, label: string) {
    await act(async () => {
        const button = buttonLabelled(scope, label);
        button.focus();
        button.click();
    });
    await flush();
}

describe('AccountDetailView', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(id = BRAVO_ID) {
        act(() => {
            root.render(<AccountDetailView id={id} userId={USER_ID} />);
        });
    }

    function sectionTitled(title: string): HTMLElement {
        const section = [
            ...container.querySelectorAll<HTMLElement>(
                'section[aria-labelledby]',
            ),
        ].find(
            (candidate) =>
                container.querySelector(
                    `#${CSS.escape(candidate.getAttribute('aria-labelledby') ?? '')}`,
                )?.textContent === title,
        );
        if (section === undefined) throw new Error(`no section ${title}`);
        return section;
    }

    beforeEach(() => {
        vi.useFakeTimers({
            now: new Date(`${TODAY}T12:00:00Z`),
            toFake: ['Date'],
        });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.reset();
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

    it('renders one h1 with the account label and an h2 per section, each section labelled by its heading', () => {
        answerEverything();
        render();
        const headings = container.querySelectorAll('h1');
        expect(headings).toHaveLength(1);
        expect(headings[0]?.textContent).toBe('Bravo');
        const sections = [
            ...container.querySelectorAll<HTMLElement>(
                'section[aria-labelledby]',
            ),
        ];
        const titles = sections.map((section) => {
            const heading = container
                .querySelector(
                    `#${CSS.escape(section.getAttribute('aria-labelledby') ?? '')}`,
                )
                ?.closest('h2');
            expect(heading?.tagName).toBe('H2');
            return heading?.textContent;
        });
        expect(titles).toEqual(SECTION_HEADINGS);
    });

    it('mounts the value and next action figures above the plan rules of an active account (PT-68)', () => {
        answerEverything();
        render();
        const figures = container.querySelector(
            '[aria-label="Computing the value and next action"], [role="group"][aria-label="Your account now"], [role="alert"]',
        );
        expect(figures).not.toBeNull();
        expect(
            figures?.compareDocumentPosition(sectionTitled('Plan rules')) ===
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBe(true);
    });

    it('shows no value and next action figures for an archived account (PT-68)', () => {
        answerEverything({
            'account.get': answer({
                ...BRAVO,
                archivedAt: new Date('2026-09-01T00:00:00Z'),
            }),
        });
        render();
        expect(
            container.querySelector(
                '[aria-label="Computing the value and next action"], [role="group"][aria-label="Your account now"]',
            ),
        ).toBeNull();
    });

    it('shows its own sections with no value and no empty state while the account is pending', () => {
        render();
        expect(
            [...container.querySelectorAll('h2')].map(
                ({ textContent }) => textContent,
            ),
        ).toEqual([
            'Value and next payout',
            'Keep it or start again',
            'Plan rules',
            'Balances',
            'Payouts',
            'Fees',
            'Events',
            'Violations',
        ]);
        expect(
            container.querySelector(':scope h1 [data-slot="skeleton"]'),
        ).not.toBeNull();
        expect(container.querySelector('[data-slot="empty"]')).toBeNull();
    });

    it('warns instead of silently naming the firm of your own unlisted when the firm list fails to load', () => {
        answerEverything({
            'account.get': answer(
                account(BRAVO_ID, 'Bravo', {
                    externalFirmId: 'e1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
                    firmId: null,
                    planLabel: 'Hola 100K',
                    planSerial: null,
                    tracking: AccountTracking.LedgerOnly,
                }),
            ),
            'externalFirm.list': {
                data: undefined,
                error: new Error('Failed to fetch'),
                isError: true,
                isPending: false,
            },
        });
        render();
        expect(container.textContent).toContain(
            'Your firms could not be loaded',
        );
        expect(container.textContent).toContain(
            'Failed to fetch. Until your own firms are loaded, this one shows as “Other firm”.',
        );
    });

    it('says the firm list is out of date, not missing, when only its refresh failed', () => {
        answerEverything({
            'account.get': answer(
                account(BRAVO_ID, 'Bravo', {
                    externalFirmId: 'e1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
                    firmId: null,
                    planLabel: 'Hola 100K',
                    planSerial: null,
                    tracking: AccountTracking.LedgerOnly,
                }),
            ),
            'externalFirm.list': {
                data: [],
                error: new Error('Failed to fetch'),
                isError: true,
                isPending: false,
            },
        });
        render();
        expect(container.textContent).toContain(
            'The firm list could not be refreshed',
        );
        expect(container.textContent).not.toContain(
            'Your firms could not be loaded',
        );
    });

    it('asks through an AlertDialog before deleting a payout from its row menu, returns focus to the menu on cancel and deletes on confirm', async () => {
        answerEverything();
        render();
        const trigger = openRowActions('the payout requested on 10 Sep 2026');
        act(() => {
            rowActionItem('Delete').click();
        });
        const dialog = document.querySelector('[role="alertdialog"]');
        expect(dialog?.textContent).toContain(
            'Delete the payout of $500 on 10 Sep 2026?',
        );
        act(() => {
            buttonLabelled(document, 'Cancel').click();
        });
        await flush();
        expect(document.querySelector('[role="alertdialog"]')).toBeNull();
        expect(document.activeElement).toBe(trigger);
        expect(harness.mutateOf('payout.remove')).not.toHaveBeenCalled();

        chooseRowAction('the payout requested on 10 Sep 2026', 'Delete');
        confirmRowAction('Delete');
        expect(harness.mutateOf('payout.remove')).toHaveBeenCalledWith({
            id: PAYOUT_ID,
        });
    });

    it('asks through an AlertDialog before deleting a snapshot from its row menu', () => {
        answerEverything();
        render();
        chooseRowAction('the balance of 20 Sep 2026', 'Delete');
        expect(
            document.querySelector('[role="alertdialog"]')?.textContent,
        ).toContain('Delete the balance of $51,000 on 20 Sep 2026?');
        confirmRowAction('Delete');
        expect(harness.mutateOf('snapshot.remove')).toHaveBeenCalledWith({
            id: 's2',
        });
    });

    it('prefills the fee amount from the plan list price and again when the fee kind changes', async () => {
        answerEverything();
        render();
        const fees = openRecordDialog(
            sectionTitled('Fees'),
            'Add fee',
            'Add fee',
        );
        const amount = inputLabelled(fees, 'Amount');
        const evalPrice = feePrefillCents(PLAN, FeeKind.EvalPurchase);
        const activation = feePrefillCents(PLAN, FeeKind.Activation);
        if (evalPrice === null || activation === null) {
            throw new Error('the plan has no eval or activation price');
        }
        expect(evalPrice).not.toBe(activation);
        expect(amount).toBeInstanceOf(HTMLInputElement);
        expect((amount as HTMLInputElement).value).toBe('');

        await pickOption(inputLabelled(fees, 'Kind'), 'Eval bought');
        expect(readAmount(fees)).toBe(usdCentsToText(evalPrice));

        await pickOption(inputLabelled(fees, 'Kind'), 'Activation');
        expect(readAmount(fees)).toBe(usdCentsToText(activation));

        await pickOption(inputLabelled(fees, 'Kind'), 'Other');
        expect(readAmount(fees)).toBe('');
    });

    it('takes the message away once a kind is chosen after a refused save', async () => {
        answerEverything();
        render();
        const fees = openRecordDialog(
            sectionTitled('Fees'),
            'Add fee',
            'Add fee',
        );
        await submit(fees, 'Add fee');
        expect(fees.textContent).toContain('Choose what you paid for.');
        await pickOption(inputLabelled(fees, 'Kind'), 'Eval bought');
        await vi.waitFor(() => {
            expect(fees.textContent).not.toContain('Choose what you paid for.');
            expect(fees.textContent).not.toContain('Enter the amount you paid');
        });
    });

    it('keeps an amount the user typed when the fee kind changes', async () => {
        answerEverything();
        render();
        const fees = openRecordDialog(
            sectionTitled('Fees'),
            'Add fee',
            'Add fee',
        );
        typeInto(inputLabelled(fees, 'Amount'), '123.45');
        await pickOption(inputLabelled(fees, 'Kind'), 'Activation');
        expect(readAmount(fees)).toBe('123.45');
    });

    it('shows the list price and the difference on each fee row', () => {
        answerEverything({
            'fee.list': answer([fee({ amountCents: 47_000 })]),
        });
        render();
        const fees = sectionTitled('Fees');
        const listPrice = feePrefillCents(PLAN, FeeKind.EvalPurchase);
        if (listPrice === null) throw new Error('the plan has no eval price');
        expect(fees.textContent).toContain(formatUsdCents(usdCents(listPrice)));
        expect(fees.textContent).toContain(
            formatUsdCents(usdCents(47_000 - listPrice)),
        );
    });

    it('links the account it replaces with the measured rebuy lag of the plan', () => {
        answerEverything();
        render();
        const chain = sectionTitled('Replaced accounts');
        const link = chain.querySelector<HTMLAnchorElement>(
            `a[href="${CSS.escape(routes.propCalculator.accounts.detail(ALPHA_ID))}"]`,
        );
        expect(link?.textContent).toContain('Alpha');
        expect(chain.textContent).toContain('Replaces');
        expect(chain.textContent).toContain(
            'until a new account on this plan: 2 (from 1)',
        );
    });

    it('links the replacing account from the replaced one', () => {
        answerEverything({
            'account.get': answer(ALPHA),
            'event.listForAccount': answer(
                ALL_EVENTS.filter((row) => row.accountId === ALPHA_ID),
            ),
        });
        render(ALPHA_ID);
        const chain = sectionTitled('Replaced accounts');
        const link = chain.querySelector<HTMLAnchorElement>(
            `a[href="${CSS.escape(routes.propCalculator.accounts.detail(BRAVO_ID))}"]`,
        );
        expect(link?.textContent).toContain('Bravo');
        expect(chain.textContent).toContain('Replaced by');
    });

    it('leaves the replaced accounts out when this account replaces no other', () => {
        answerEverything({
            'account.get': answer({ ...BRAVO, replacesAccountId: null }),
            'account.list': answer([
                ALPHA,
                { ...BRAVO, replacesAccountId: null },
            ]),
        });
        render();
        expect(container.textContent).not.toContain('Replaced accounts');
        expect(container.textContent).not.toContain(
            'Days until a new account on this plan:',
        );
    });

    it('notes paid payouts that have no net amount', () => {
        answerEverything();
        render();
        expect(sectionTitled('Payouts').textContent).toContain(
            '1 payout is counted gross.',
        );
    });

    it('shows no gross-only note when every paid payout has its net', () => {
        answerEverything({
            'payout.list': answer([payout({ netCents: 45_000 })]),
        });
        render();
        expect(sectionTitled('Payouts').textContent).not.toContain(
            'no net amount',
        );
    });

    it('shows a readable message and delete or archive actions when a save finds the stored account invalid', async () => {
        answerEverything();
        const message =
            'Your stored account "Bravo" is not valid: bad rules. Ask the site owner to repair the stored data, which loses nothing';
        harness
            .mutateAsyncOf('payout.create')
            .mockRejectedValue(
                rejectionError(
                    message,
                    storedRecordRejection(PropRecord.Account, BRAVO_ID),
                ),
            );
        render();
        const payouts = openRecordDialog(
            sectionTitled('Payouts'),
            'Add payout',
            'Add payout',
        );
        typeInto(inputLabelled(payouts, 'Gross amount'), '500');
        await act(async () => {
            buttonLabelled(payouts, 'Add payout').click();
        });
        await flush();
        expect(harness.mutateAsyncOf('payout.create')).toHaveBeenCalled();
        const notice = [...container.querySelectorAll('[role="alert"]')].find(
            (element) => element.textContent.includes(message),
        );
        expect(notice).toBeDefined();
        if (notice === undefined) return;
        const menu = notice.querySelector('button[aria-haspopup="menu"]');
        expect(menu?.getAttribute('aria-label')).toContain('Bravo');
    });

    it('offers to remove the stored payout a save found invalid', async () => {
        answerEverything();
        const message =
            'Your stored payout is not valid: x. Remove the payout and enter it again, or contact the site owner';
        harness
            .mutateAsyncOf('payout.create')
            .mockRejectedValue(
                rejectionError(
                    message,
                    storedRecordRejection(PropRecord.Payout, PAYOUT_ID),
                ),
            );
        render();
        const payouts = openRecordDialog(
            sectionTitled('Payouts'),
            'Add payout',
            'Add payout',
        );
        typeInto(inputLabelled(payouts, 'Gross amount'), '500');
        await act(async () => {
            buttonLabelled(payouts, 'Add payout').click();
        });
        await flush();
        const notice = [...container.querySelectorAll('[role="alert"]')].find(
            (element) => element.textContent.includes(message),
        );
        if (notice === undefined) throw new Error('no stored record notice');
        act(() => {
            buttonLabelled(notice, 'Delete payout').click();
        });
        act(() => {
            buttonLabelled(document, 'Delete').click();
        });
        expect(harness.mutateOf('payout.remove')).toHaveBeenCalledWith({
            id: PAYOUT_ID,
        });
    });

    it('records a payout through the create mutation with exact cents', async () => {
        answerEverything();
        render();
        const payouts = openRecordDialog(
            sectionTitled('Payouts'),
            'Add payout',
            'Add payout',
        );
        typeInto(inputLabelled(payouts, 'Gross amount'), '1,234.56');
        await act(async () => {
            buttonLabelled(payouts, 'Add payout').click();
        });
        await flush();
        expect(harness.mutateAsyncOf('payout.create')).toHaveBeenCalledWith({
            accountId: BRAVO_ID,
            approvedOn: null,
            grossCents: 123_456,
            netCents: null,
            note: null,
            paidOn: null,
            requestedOn: TODAY,
            status: PayoutStatus.Requested,
        });
        expect(harness.invalidate).toHaveBeenCalled();
    });

    it('shows the approval date column and records a payout approval date', async () => {
        answerEverything({
            'payout.list': answer([payout({ approvedOn: '2026-09-11' })]),
        });
        render();
        const payouts = sectionTitled('Payouts');
        expect(payouts.textContent).toContain('11 Sep 2026');
        const dialog = openRecordDialog(payouts, 'Add payout', 'Add payout');
        typeInto(inputLabelled(dialog, 'Gross amount'), '500');
        await pickOption(inputLabelled(dialog, 'Status'), 'Payout paid');
        typeInto(inputLabelled(dialog, 'Requested on'), '2026-09-20');
        typeInto(inputLabelled(dialog, 'Approved on'), '2026-09-22');
        typeInto(inputLabelled(dialog, 'Paid on'), '2026-09-24');
        await act(async () => {
            buttonLabelled(dialog, 'Add payout').click();
        });
        await flush();
        expect(harness.mutateAsyncOf('payout.create')).toHaveBeenCalledWith(
            expect.objectContaining({ approvedOn: '2026-09-22' }),
        );
    });

    it('records when a payout was approved before it is paid, and drops the date when it is denied', async () => {
        answerEverything();
        render();
        const dialog = openRecordDialog(
            sectionTitled('Payouts'),
            'Add payout',
            'Add payout',
        );
        typeInto(inputLabelled(dialog, 'Gross amount'), '2000');
        typeInto(inputLabelled(dialog, 'Requested on'), '2026-09-20');
        typeInto(inputLabelled(dialog, 'Approved on'), '2026-09-22');
        await pickOption(inputLabelled(dialog, 'Status'), 'Payout paid');
        await pickOption(inputLabelled(dialog, 'Status'), 'Payout requested');
        await act(async () => {
            buttonLabelled(dialog, 'Add payout').click();
        });
        await flush();
        expect(harness.mutateAsyncOf('payout.create')).toHaveBeenCalledWith(
            expect.objectContaining({
                approvedOn: '2026-09-22',
                paidOn: null,
                status: PayoutStatus.Requested,
            }),
        );

        const denied = openRecordDialog(
            sectionTitled('Payouts'),
            'Add payout',
            'Add payout',
        );
        typeInto(inputLabelled(denied, 'Approved on'), '2026-09-22');
        await pickOption(inputLabelled(denied, 'Status'), 'Payout denied');
        expect(denied.textContent).not.toContain('Approved on');
    });

    it('offers only the lifecycle events the stored account accepts', async () => {
        answerEverything();
        render();
        const events = openRecordDialog(
            sectionTitled('Events'),
            'Add event',
            'Add event',
        );
        await act(async () => {
            const trigger = inputLabelled(events, 'Event');
            trigger.focus();
            trigger.dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
            );
        });
        const offered = [
            ...document.querySelectorAll<HTMLElement>('[role="option"]'),
        ].map((option) => option.textContent.trim());
        expect(offered).toContain('Eval passed');
        expect(offered).toContain('Lost');
        expect(offered).not.toContain('Purchased');
        expect(offered).not.toContain('Edited');
        expect(offered).not.toContain('Restored by the firm');
    });

    it('shows a bust cause select only once Busted is the chosen event, and sends it on submit', async () => {
        answerEverything();
        render();
        const events = openRecordDialog(
            sectionTitled('Events'),
            'Add event',
            'Add event',
        );
        expect(events.textContent).not.toContain('Why the account was lost');
        expect(inputLabelled(events, 'Event').textContent).toContain(
            'Choose an event',
        );

        await pickOption(inputLabelled(events, 'Event'), 'Eval passed');
        expect(events.textContent).not.toContain('Why the account was lost');

        await pickOption(inputLabelled(events, 'Event'), 'Lost');
        expect(events.textContent).toContain('Why the account was lost');

        await pickOption(
            inputLabelled(events, 'Why the account was lost'),
            'Daily loss limit',
        );
        await submit(events, 'Add event');
        expect(harness.mutateAsyncOf('event.record')).toHaveBeenCalledWith({
            accountId: BRAVO_ID,
            bustCause: BustCause.DailyLossLimit,
            kind: AccountEventKind.Busted,
            note: null,
            occurredOn: TODAY,
        });

        expect(findDialogTitled('Add event')).toBeNull();
    });

    it('shows a Violations section where a violation can be added', async () => {
        answerEverything();
        render();
        const violations = sectionTitled('Violations');
        expect(violations.textContent).toContain('No violations yet');
        const dialog = openRecordDialog(
            violations,
            'Add violation',
            'Add violation',
        );
        typeInto(inputLabelled(dialog, 'Date'), '2026-09-15');
        await pickOption(
            inputLabelled(dialog, 'Kind'),
            'Kept trading after the stop for the day',
        );
        await submit(dialog, 'Add violation');
        expect(harness.mutateAsyncOf('violation.create')).toHaveBeenCalledWith(
            expect.objectContaining({ accountId: BRAVO_ID }),
        );
    });

    it('shows a bust diagnosis card for a busted account, from its recorded bust cause', () => {
        harness.queries.set('account.get', answer(ALPHA));
        harness.queries.set('violation.list', answer([]));
        harness.queries.set(
            'event.listForAccount',
            answer([
                event(
                    'e-a1',
                    ALPHA_ID,
                    AccountEventKind.Purchased,
                    '2026-08-03',
                ),
                {
                    ...event(
                        'e-a2',
                        ALPHA_ID,
                        AccountEventKind.Busted,
                        '2026-08-10',
                    ),
                    detail: {
                        bustCause: BustCause.DailyLossLimit,
                        changes: [],
                        note: null,
                    },
                },
            ]),
        );
        render(ALPHA_ID);
        expect(container.textContent).toContain('A rule was broken');
        expect(container.textContent).toContain('Daily loss limit');
    });

    it('says at the top that the reason of a loss is not known when nothing is recorded', () => {
        harness.queries.set('account.get', answer(ALPHA));
        harness.queries.set('violation.list', answer([]));
        harness.queries.set(
            'event.listForAccount',
            answer([
                event('e-a2', ALPHA_ID, AccountEventKind.Busted, '2026-08-10'),
            ]),
        );
        render(ALPHA_ID);
        expect(container.textContent).toContain('Not known');
        expect(container.textContent).toContain('Nothing recorded about this.');
    });

    it('says at the top that you followed the plan and still lost, with the evidence', () => {
        harness.queries.set('account.get', answer(ALPHA));
        harness.queries.set('violation.list', answer([]));
        harness.queries.set(
            'decision.listForAccount',
            answer([
                {
                    acceptedRiskCents: 25_000,
                    acceptedRungsCents: [25_000],
                    accountId: ALPHA_ID,
                    actualRiskCents: 25_000,
                    createdAt: new Date('2026-08-05T12:00:00Z'),
                    decidedOn: '2026-08-05',
                    headlineRiskCents: 25_000,
                    id: 'decision-1',
                    note: null,
                    snapshotId: null,
                    source: 'documented',
                    stage: AccountStage.Eval,
                    updatedAt: new Date('2026-08-05T12:00:00Z'),
                    userId: USER_ID,
                },
            ]),
        );
        harness.queries.set(
            'event.listForAccount',
            answer([
                {
                    ...event(
                        'e-a2',
                        ALPHA_ID,
                        AccountEventKind.Busted,
                        '2026-08-10',
                    ),
                    detail: {
                        bustCause: BustCause.MaxDrawdown,
                        changes: [],
                        note: null,
                    },
                },
            ]),
        );
        render(ALPHA_ID);
        expect(container.textContent).toContain(
            'You followed the plan and still lost',
        );
    });

    it('shows the alerts of an account without a Today tab above its tabs', () => {
        const broken = { ...BRAVO, planSerial: 'no-such-plan' };
        answerEverything({
            'account.get': answer(broken),
            'account.list': answer([ALPHA, broken]),
        });
        render();
        expect(container.querySelector('[data-tab="today"]')).toBeNull();
        const alerts = sectionTitled('Alerts');
        expect(alerts.closest('[role="tabpanel"]')).toBeNull();
        expect(alerts.textContent).not.toBe('Alerts');
    });

    it('says why two balances cannot be compared', () => {
        answerEverything({
            'account.get': answer({
                ...BRAVO,
                fundedOn: '2026-09-10',
                stage: AccountStage.Funded,
            }),
            'snapshot.listForAccount': answer([
                snapshot('s2', '2026-09-20', 5_100_000, {
                    highestEodBalanceCents: 5_200_000,
                    payoutsTaken: 0,
                }),
                snapshot('s1', '2026-09-01', 5_000_000, {
                    highestEodBalanceCents: 5_050_000,
                }),
            ]),
        });
        render();
        expect(sectionTitled('Balances').textContent).toContain(
            'The stage changed after the previous balance, so they cannot be compared.',
        );
    });

    it('explains behind the info icon what the cushion rests on', () => {
        const stored = snapshot('s2', '2026-09-20', 5_100_000, {
            highestEodBalanceCents: 5_200_000,
        });
        answerEverything({
            'snapshot.latestTwoForAll': answer([stored]),
            'snapshot.listForAccount': answer([stored]),
        });
        render();
        const strip = container.querySelector(
            '[role="group"][aria-label="Your account now"]',
        );
        if (strip === null) throw new Error('no figures at the top');
        expect(strip.textContent).toContain('Cushion');
        expect(withInfoTexts(strip).length).toBeGreaterThan(
            strip.textContent.length,
        );
    });

    it('gives the path at the top of the page the name of the account', () => {
        const probe = document.createElement('div');
        const probeRoot = createRoot(probe);
        act(() => {
            probeRoot.render(<CrumbProbe />);
        });
        expect(probe.textContent).toBe('');
        answerEverything();
        render();
        expect(probe.textContent).toBe('Bravo');
        act(() => {
            probeRoot.unmount();
        });
    });

    it('lists the plan rules of a resolved plan', () => {
        answerEverything();
        render();
        const rules = sectionTitled('Plan rules');
        expect(rules.textContent).toContain('Eval, counts now');
        expect(rules.textContent).toContain('Funded');
        expect(rules.textContent).toContain('Profit target');
        expect(rules.textContent).toContain('drawdown');
    });

    it('sorts the balance history and the payouts by their amounts as numbers', () => {
        answerEverything({
            'payout.list': answer([
                payout({ grossCents: 100_000, id: 'p1' }),
                payout({ grossCents: 20_000, id: 'p2' }),
            ]),
            'snapshot.listForAccount': answer([
                snapshot('s2', '2026-09-20', 10_000_000),
                snapshot('s1', '2026-09-01', 5_000_000),
            ]),
        });
        render();
        const history = sectionTitled('Balances');
        clickColumnHeader(history, 'Balance');
        expect(columnTexts(history, 'Balance')).toEqual([
            '$50,000',
            '$100,000',
        ]);
        const payouts = sectionTitled('Payouts');
        clickColumnHeader(payouts, 'Gross');
        expect(columnTexts(payouts, 'Gross')).toEqual(['$200', '$1,000']);
    });

    it('shows the peak-required message in the account state when no EOD peak was entered on an EOD-trailing plan', () => {
        answerEverything();
        render();
        const state = container;
        expect(state.textContent).toContain(
            'The highest balance at the end of a day is missing.',
        );
    });

    it('reconstructs the floor, lock and cushion once the highest EOD balance is entered', () => {
        answerEverything({
            'snapshot.listForAccount': answer([
                snapshot('s2', '2026-09-20', 5_100_000, {
                    highestEodBalanceCents: 5_200_000,
                }),
                snapshot('s1', '2026-09-01', 5_000_000, {
                    highestEodBalanceCents: 5_050_000,
                }),
            ]),
        });
        render();
        const state = container;
        expect(state.textContent).toContain('Drawdown limit');
        expect(state.textContent).toContain('Cushion');
        expect(state.textContent).not.toContain('unavailable');
        expect(statStripValue(state, 'Drawdown limit')?.textContent).toMatch(
            /^\$\d{1,3}(?:,\d{3})*$/u,
        );
        expect(state.textContent).toContain('Still moves up with your balance');
        expect(statStripValue(state, 'Cushion')?.textContent).toMatch(
            /^-?\$\d{1,3}(?:,\d{3})*$/u,
        );
    });

    it('offers to simulate the plan once the state reconstructs, without a live card when nothing is known of the live start (PT-37)', () => {
        answerEverything({
            'snapshot.listForAccount': answer([
                snapshot('s2', '2026-09-20', 5_100_000, {
                    highestEodBalanceCents: 5_200_000,
                }),
            ]),
        });
        render();
        const state = container;
        const headings = [...state.querySelectorAll('h2')].map(
            (heading) => heading.textContent,
        );
        expect(headings).toEqual(
            expect.arrayContaining(['Start this plan from day one']),
        );
        expect(headings).not.toContain('When you go live');
        const link = [...state.querySelectorAll('a')].find(
            (anchor) => anchor.textContent === 'Open in simulator',
        );
        expect(
            link
                ?.getAttribute('href')
                ?.startsWith(`${routes.propCalculator.simulator}?`),
        ).toBe(true);
        expect(state.textContent.toLowerCase()).toContain('with a new account');
    });

    it("offers to open the simulator with this plan's measured rebuy lag, next to the fresh-start link (PT-111, F-76)", () => {
        answerEverything({
            'snapshot.listForAccount': answer([
                snapshot('s2', '2026-09-20', 5_100_000, {
                    highestEodBalanceCents: 5_200_000,
                }),
            ]),
        });
        render();
        const state = container;
        const anchors = [...state.querySelectorAll('a')];
        const measured = anchors.find(
            (anchor) =>
                anchor.textContent === 'Open with your own waiting days',
        );
        const fresh = anchors.find(
            (anchor) => anchor.textContent === 'Open in simulator',
        );
        expect(rebuyLagOfLink(measured)).toBe(2);
        expect(rebuyLagOfLink(fresh)).toBe(0);
    });

    it('offers no measured-lag link when no replacement on the plan could be measured (PT-111, F-76)', () => {
        const alone = { ...BRAVO, replacesAccountId: null };
        answerEverything({
            'account.get': answer(alone),
            'account.list': answer([ALPHA, alone]),
            'snapshot.listForAccount': answer([
                snapshot('s2', '2026-09-20', 5_100_000, {
                    highestEodBalanceCents: 5_200_000,
                }),
            ]),
        });
        render();
        const state = container;
        expect(
            [...state.querySelectorAll('a')].some((anchor) =>
                anchor.textContent.includes('your own waiting days'),
            ),
        ).toBe(false);
        expect(
            [...state.querySelectorAll('a')].some(
                (anchor) => anchor.textContent === 'Open in simulator',
            ),
        ).toBe(true);
    });

    it('shows no simulator link for a live-stage account (PT-37)', () => {
        const live = account(CHARLIE_ID, 'Charlie', {
            stage: AccountStage.Live,
        });
        answerEverything({
            'account.get': answer(live),
            'account.list': answer([ALPHA, BRAVO, live]),
            'event.listForAccount': answer([]),
            'fee.list': answer([]),
            'payout.list': answer([]),
            'snapshot.listForAccount': answer([
                snapshot('s1', '2026-09-20', 200_000, {
                    highestEodBalanceCents: 200_000,
                }),
            ]),
        });
        render(CHARLIE_ID);
        const state = container;
        expect(
            [...state.querySelectorAll('a')].some(
                (anchor) => anchor.textContent === 'Open in simulator',
            ),
        ).toBe(false);
    });

    it('shows no live stage modeled for a live-stage account on a plan with no live program', () => {
        const noLiveFirmPlan = findFirm(FirmId.FtmoFutures)?.findPlan({
            accountSize: 50_000,
            firm: FirmId.FtmoFutures,
            variant: FtmoFuturesVariant.Growth,
        });
        if (noLiveFirmPlan === undefined) throw new Error('no FTMO plan');
        const live = account(CHARLIE_ID, 'Charlie', {
            firmId: FirmId.FtmoFutures,
            planSerial: serializePlanId(noLiveFirmPlan.id),
            stage: AccountStage.Live,
        });
        answerEverything({
            'account.get': answer(live),
            'account.list': answer([ALPHA, BRAVO, live]),
            'event.listForAccount': answer([]),
            'fee.list': answer([]),
            'payout.list': answer([]),
            'snapshot.listForAccount': answer([]),
        });
        render(CHARLIE_ID);
        const state = container;
        expect(state.textContent).toContain(
            'The live rules of this plan are not known',
        );
    });

    it('shows the live contract limit on a modeled live-stage account', () => {
        const live = account(CHARLIE_ID, 'Charlie', {
            stage: AccountStage.Live,
        });
        answerEverything({
            'account.get': answer(live),
            'account.list': answer([ALPHA, BRAVO, live]),
            'event.listForAccount': answer([]),
            'fee.list': answer([]),
            'payout.list': answer([]),
            'snapshot.listForAccount': answer([
                snapshot('s1', '2026-09-20', 200_000, {
                    highestEodBalanceCents: 200_000,
                }),
            ]),
        });
        render(CHARLIE_ID);
        const state = container;
        expect(state.textContent).toContain('Contract limit');
        expect(state.textContent).toContain('10 minis / 100 micros');
    });

    it('shows a destructive alert in the account state when the balances query fails, instead of an indefinite loading skeleton', () => {
        answerEverything({
            'snapshot.listForAccount': {
                data: undefined,
                error: new Error('Failed to fetch'),
                isError: true,
                isPending: false,
            },
        });
        render();
        const state = container;
        expect(state.textContent).toContain('The balances could not be loaded');
        expect(state.textContent).toContain('Failed to fetch');
        expect(
            state.querySelector('[aria-label="Loading the account state"]'),
        ).toBeNull();
    });

    it('announces the account state loading skeleton through a status role (PT-37)', () => {
        answerEverything({
            'snapshot.listForAccount': {
                data: undefined,
                error: null,
                isError: false,
                isPending: true,
            },
        });
        render();
        expect(
            [...container.querySelectorAll('[role="status"]')].map(
                ({ textContent }) => textContent,
            ),
        ).toContain('Loading');
    });

    it('says the rulebook could not be loaded, with the error, in the value section and the simulator link (PT-37)', () => {
        answerEverything({
            'rulebook.get': {
                data: undefined,
                error: new Error('rulebook fetch failed'),
                isError: true,
                isPending: false,
            },
            'snapshot.listForAccount': answer([
                snapshot('s2', '2026-09-20', 5_100_000, {
                    highestEodBalanceCents: 5_200_000,
                }),
            ]),
        });
        render();
        const state = container;
        expect(state.textContent).toContain('rulebook could not be loaded');
        expect(state.textContent).toContain(
            'rulebook fetch failed. Your cushion is not shown until your rulebook is loaded.',
        );
        expect(state.textContent).not.toContain('rulebook has not loaded');
    });

    it('shows the read-only notice and no event form for an account whose plan cannot be resolved', () => {
        const broken = { ...BRAVO, planSerial: 'no-such-plan' };
        answerEverything({
            'account.get': answer(broken),
            'account.list': answer([ALPHA, broken]),
        });
        render();
        expect(container.textContent).toContain(
            'You can only look at this account',
        );
        expect(sectionTitled('Events').querySelector('form')).toBeNull();
    });

    it('shows the mixed-stage warning of a copy group this account belongs to', () => {
        const grouped = { ...BRAVO, copyGroupId: GROUP_ID };
        const charlie = account(CHARLIE_ID, 'Charlie', {
            copyGroupId: GROUP_ID,
            stage: AccountStage.Funded,
        });
        answerEverything({
            'account.get': answer(grouped),
            'account.list': answer([ALPHA, grouped, charlie]),
            'copyGroup.list': answer([
                {
                    createdAt: new Date('2026-08-01T12:00:00Z'),
                    id: GROUP_ID,
                    name: 'Mirror',
                    updatedAt: new Date('2026-08-01T12:00:00Z'),
                    userId: USER_ID,
                },
            ]),
        });
        render();
        const alerts = container;
        expect(alerts.textContent).toContain(
            '“Mirror” has accounts in different stages (1 eval, 1 funded).',
        );
        expect(alerts.textContent).not.toContain('No alerts.');
    });

    it('checks alerts against the whole portfolio and keeps only those that name this account', () => {
        const charlie = account(CHARLIE_ID, 'Charlie');
        answerEverything({
            'account.list': answer([ALPHA, BRAVO, charlie]),
        });
        render();
        const alerts = container;
        expect(alerts.textContent).toContain('Few eval days left');
        expect(alerts.textContent).not.toContain('active accounts');
        expect(alerts.textContent).not.toContain('Charlie');
    });

    it('checks the snapshot against the new day after the page stays open past midnight, without a remount', () => {
        const fridaySnapshot = snapshot('s3', '2026-09-25', 5_100_000, {
            highestEodBalanceCents: 5_100_000,
        });
        answerEverything({
            'snapshot.latestTwoForAll': answer([fridaySnapshot]),
            'snapshot.listForAccount': answer([fridaySnapshot]),
        });
        render();
        expect(container.textContent).not.toContain(
            'Your last balance is from',
        );

        vi.setSystemTime(new Date('2026-09-29T12:00:00Z'));
        act(() => {
            window.dispatchEvent(new Event('focus'));
        });

        expect(container.textContent).toContain(
            'Your last balance is from 25 Sep 2026. For an eval you need the balance of the last trading day.',
        );
    });

    it("uses a moved-live sibling account's recorded move-live date when checking the lifetime dollar cap", () => {
        const proPlanSerial = serializePlanId(mffuPro50k().id);
        const bravoOnPro = account(BRAVO_ID, 'Bravo', {
            accountSize: 50_000,
            firmId: FirmId.Mffu,
            planSerial: proPlanSerial,
            stage: AccountStage.Funded,
        });
        const movedLive = account(CHARLIE_ID, 'Charlie', {
            accountSize: 50_000,
            firmId: FirmId.Mffu,
            planSerial: proPlanSerial,
            stage: AccountStage.Live,
        });
        answerEverything({
            'account.get': answer(bravoOnPro),
            'account.list': answer([bravoOnPro, movedLive]),
            'event.list': answer([
                {
                    accountId: CHARLIE_ID,
                    createdAt: new Date('2026-09-15T12:00:00Z'),
                    detail: { changes: [], note: null },
                    id: 'e-charlie-moved-live',
                    kind: AccountEventKind.MovedLive,
                    occurredOn: '2026-09-15',
                    updatedAt: new Date('2026-09-15T12:00:00Z'),
                    userId: USER_ID,
                },
            ]),
            'event.listForAccount': answer([]),
            'payout.list': answer([
                payout({
                    accountId: BRAVO_ID,
                    grossCents: 4_000_000,
                    id: 'payout-bravo',
                    netCents: 4_000_000,
                    paidOn: '2026-09-05',
                    requestedOn: '2026-09-03',
                }),
                payout({
                    accountId: CHARLIE_ID,
                    grossCents: 6_000_000,
                    id: 'payout-charlie-pre-live',
                    netCents: 6_000_000,
                    paidOn: '2026-09-10',
                    requestedOn: '2026-09-08',
                }),
                payout({
                    accountId: CHARLIE_ID,
                    grossCents: 3_000_000,
                    id: 'payout-charlie-post-live',
                    netCents: 3_000_000,
                    paidOn: '2026-09-20',
                    requestedOn: '2026-09-18',
                }),
            ]),
        });
        render(BRAVO_ID);
        const alerts = container;
        expect(alerts.textContent).toContain('no other payout fits');
        expect(alerts.textContent).toContain(
            'not counted: $30,000 from 1 live account',
        );
    });

    it('says the rebuy lag could not be measured when a stored date of another replacement on the plan is not a calendar date', () => {
        const delta = account(DELTA_ID, 'Delta', {
            purchasedOn: '2026-02-30',
            replacesAccountId: ALPHA_ID,
        });
        answerEverything({
            'account.list': answer([ALPHA, BRAVO, delta]),
        });
        render();
        const chain = sectionTitled('Replaced accounts');
        expect(chain.textContent).toContain(
            'Not a calendar date: "2026-02-30". Correct the date',
        );
        expect(chain.textContent).not.toContain(
            'Days until a new account on this plan:',
        );
        expect(chain.textContent).toContain('Replaces');
    });

    it('fills in the monthly fee of a subscription plan once that kind is chosen', async () => {
        const echo = account(ECHO_ID, 'Echo', {
            firmId: FirmId.AlphaFutures,
            planSerial: serializePlanId(alphaStandard50k().id),
        });
        answerEverything({
            'account.get': answer(echo),
            'account.list': answer([ALPHA, BRAVO, echo]),
            'event.listForAccount': answer([]),
            'payout.list': answer([]),
            'snapshot.listForAccount': answer([]),
        });
        render(ECHO_ID);
        const fees = openRecordDialog(
            sectionTitled('Fees'),
            'Add fee',
            'Add fee',
        );
        expect(readAmount(fees)).toBe('');
        await pickOption(inputLabelled(fees, 'Kind'), 'Subscription');
        expect(readAmount(fees)).toBe(usdCentsToText(usdCents(14_900)));
        expect(withInfoTexts(fees)).toContain(
            'Filled in with the list price. Change it to what you really paid.',
        );
    });

    it('leaves the amount blank for a fee kind the plan has no price for', async () => {
        answerEverything();
        render();
        const fees = openRecordDialog(
            sectionTitled('Fees'),
            'Add fee',
            'Add fee',
        );
        await pickOption(inputLabelled(fees, 'Kind'), 'Subscription');
        expect(readAmount(fees)).toBe('');
        await pickOption(inputLabelled(fees, 'Kind'), 'Reset');
        expect(readAmount(fees)).toBe('');
        await submit(fees, 'Add fee');
        expect(harness.mutateAsyncOf('fee.create')).not.toHaveBeenCalled();
        expect(fees.textContent).toContain('Enter the amount you paid');
    });

    it('records a fee through the create mutation with exact cents and closes the dialog', async () => {
        answerEverything();
        render();
        const fees = openRecordDialog(
            sectionTitled('Fees'),
            'Add fee',
            'Add fee',
        );
        await pickOption(inputLabelled(fees, 'Kind'), 'Eval bought');
        typeInto(inputLabelled(fees, 'Amount'), '1,234.56');
        typeInto(inputLabelled(fees, 'Note'), 'coupon SAVE80');
        await submit(fees, 'Add fee');
        expect(harness.mutateAsyncOf('fee.create')).toHaveBeenCalledWith({
            accountId: BRAVO_ID,
            amountCents: 123_456,
            kind: FeeKind.EvalPurchase,
            note: 'coupon SAVE80',
            paidOn: TODAY,
        });
        expect(harness.invalidate).toHaveBeenCalled();
        expect(findDialogTitled('Add fee')).toBeNull();
    });

    it('edits a fee from its row menu through the update mutation with its id and every field, moving focus into the dialog and back', async () => {
        answerEverything({ 'fee.list': answer([fee()]) });
        render();
        const trigger = openRowActions('the Eval bought paid on 13 Aug 2026');
        act(() => {
            rowActionItem('Edit').click();
        });
        await flush();
        const dialog = dialogTitled('Edit fee');
        expect(document.activeElement).toBe(inputLabelled(dialog, 'Kind'));
        typeInto(inputLabelled(dialog, 'Amount'), '470.40');
        await submit(dialog, 'Save');
        expect(harness.mutateAsyncOf('fee.update')).toHaveBeenCalledWith({
            amountCents: 47_040,
            id: FEE_ID,
            kind: FeeKind.EvalPurchase,
            note: null,
            paidOn: '2026-08-13',
        });
        expect(findDialogTitled('Edit fee')).toBeNull();
        expect(document.activeElement).toBe(trigger);
    });

    it('returns focus to the row menu when a fee edit is cancelled', async () => {
        answerEverything({ 'fee.list': answer([fee()]) });
        render();
        const trigger = openRowActions('the Eval bought paid on 13 Aug 2026');
        act(() => {
            rowActionItem('Edit').click();
        });
        await flush();
        act(() => {
            const cancel = buttonLabelled(dialogTitled('Edit fee'), 'Cancel');
            cancel.focus();
            cancel.click();
        });
        await flush();
        expect(findDialogTitled('Edit fee')).toBeNull();
        expect(document.activeElement).toBe(trigger);
        expect(harness.mutateAsyncOf('fee.update')).not.toHaveBeenCalled();
    });

    it('edits a payout from its row menu through the update mutation with its id and every field, moving focus into the dialog and back', async () => {
        answerEverything();
        render();
        const trigger = openRowActions('the payout requested on 10 Sep 2026');
        act(() => {
            rowActionItem('Edit').click();
        });
        await flush();
        const dialog = dialogTitled('Edit payout');
        expect(document.activeElement).toBe(
            inputLabelled(dialog, 'Requested on'),
        );
        typeInto(inputLabelled(dialog, 'Net received'), '450');
        await submit(dialog, 'Save');
        expect(harness.mutateAsyncOf('payout.update')).toHaveBeenCalledWith({
            approvedOn: null,
            grossCents: 50_000,
            id: PAYOUT_ID,
            netCents: 45_000,
            note: null,
            paidOn: '2026-09-12',
            requestedOn: '2026-09-10',
            status: PayoutStatus.Paid,
        });
        expect(findDialogTitled('Edit payout')).toBeNull();
        expect(document.activeElement).toBe(trigger);
    });

    it('corrects a stored balance from its row menu through the update mutation', async () => {
        answerEverything({
            'snapshot.listForAccount': answer([
                snapshot('s2', '2026-09-20', 5_100_000, {
                    highestEodBalanceCents: 5_200_000,
                    tradingDays: 5,
                }),
            ]),
        });
        render();
        openRowActions('the balance of 20 Sep 2026');
        act(() => {
            rowActionItem('Edit').click();
        });
        await flush();
        const dialog = dialogTitled('Edit balance');
        const balance = dialog.querySelector<HTMLInputElement>(
            '#snapshot-balanceCents',
        );
        if (balance === null) throw new Error('no balance field');
        expect(balance.value).toBe('51,000');
        typeInto(balance, '50,900');
        await submit(dialog, 'Save');
        expect(harness.mutateAsyncOf('snapshot.update')).toHaveBeenCalledWith(
            expect.objectContaining({
                asOf: '2026-09-20',
                balanceCents: 5_090_000,
                highestEodBalanceCents: 5_200_000,
                id: 's2',
                tradingDays: 5,
            }),
        );
        expect(harness.mutateAsyncOf('snapshot.create')).not.toHaveBeenCalled();
    });

    it('says why nothing is advised for a suspended account and keeps its cushion in view', () => {
        const suspended = { ...BRAVO, status: AccountStatus.Suspended };
        const stored = snapshot('s2', '2026-09-20', 5_100_000, {
            highestEodBalanceCents: 5_200_000,
        });
        answerEverything({
            'account.get': answer(suspended),
            'account.list': answer([ALPHA, suspended]),
            'snapshot.latestTwoForAll': answer([stored]),
            'snapshot.listForAccount': answer([stored]),
        });
        render();
        expect(container.textContent).toContain('No advice while suspended');
        expect(container.textContent).toContain('Cushion$1,000');
        expect(container.querySelector('[data-tab="outlook"]')).toBeNull();
    });

    it('returns focus to the row menu when a payout edit is cancelled', async () => {
        answerEverything();
        render();
        const trigger = openRowActions('the payout requested on 10 Sep 2026');
        act(() => {
            rowActionItem('Edit').click();
        });
        await flush();
        act(() => {
            const cancel = buttonLabelled(
                dialogTitled('Edit payout'),
                'Cancel',
            );
            cancel.focus();
            cancel.click();
        });
        await flush();
        expect(findDialogTitled('Edit payout')).toBeNull();
        expect(document.activeElement).toBe(trigger);
    });

    it('offers no Edit, only Delete, on the rows of a read-only account', () => {
        const broken = { ...BRAVO, planSerial: 'no-such-plan' };
        answerEverything({
            'account.get': answer(broken),
            'account.list': answer([ALPHA, broken]),
            'fee.list': answer([fee()]),
        });
        render();
        expect(container.textContent).toContain(
            'You can only look at this account',
        );
        openRowActions('the payout requested on 10 Sep 2026');
        expect(rowActionLabels()).toEqual(['Delete']);
        expect(container.textContent).not.toContain('Add payout');
        expect(container.textContent).not.toContain('Add fee');
    });

    it('records a lifecycle event through the record mutation', async () => {
        answerEverything();
        render();
        const events = openRecordDialog(
            sectionTitled('Events'),
            'Add event',
            'Add event',
        );
        await pickOption(inputLabelled(events, 'Event'), 'Eval passed');
        await submit(events, 'Add event');
        expect(harness.mutateAsyncOf('event.record')).toHaveBeenCalledWith({
            accountId: BRAVO_ID,
            kind: AccountEventKind.EvalPassed,
            note: null,
            occurredOn: TODAY,
        });
        expect(harness.invalidate).toHaveBeenCalled();
    });

    it('blocks a bust reversal without a note and records it once a note is given', async () => {
        answerEverything({
            'account.get': answer(ALPHA),
            'event.listForAccount': answer(
                ALL_EVENTS.filter((row) => row.accountId === ALPHA_ID),
            ),
        });
        render(ALPHA_ID);
        const events = openRecordDialog(
            sectionTitled('Events'),
            'Add event',
            'Add event',
        );
        await pickOption(
            inputLabelled(events, 'Event'),
            'Restored by the firm',
        );
        await submit(events, 'Add event');
        expect(harness.mutateAsyncOf('event.record')).not.toHaveBeenCalled();
        expect(events.querySelector('[aria-invalid="true"]')?.tagName).toBe(
            'TEXTAREA',
        );

        typeInto(inputLabelled(events, 'Note'), 'Firm reversed after review');
        await submit(events, 'Add event');
        expect(harness.mutateAsyncOf('event.record')).toHaveBeenCalledWith({
            accountId: ALPHA_ID,
            kind: AccountEventKind.BustReversed,
            note: 'Firm reversed after review',
            occurredOn: TODAY,
        });
    });

    it('holds an event whose preview asks for confirmation until the user confirms it', async () => {
        act(() => {
            root.render(
                <EventsSection
                    accountId={BRAVO_ID}
                    onFailure={vi.fn()}
                    plan={PLAN}
                    preview={CONFIRMING_PREVIEW}
                    query={{ data: [], error: null }}
                    state={{
                        stage: AccountStage.Eval,
                        status: AccountStatus.Active,
                    }}
                />,
            );
        });
        const dialog = openRecordDialog(container, 'Add event', 'Add event');
        await pickOption(inputLabelled(dialog, 'Event'), 'Eval passed');
        expect(dialog.textContent).toContain(
            'Recording eval-passed changes the sibling accounts.',
        );
        await submit(dialog, 'Add event');
        expect(harness.mutateAsyncOf('event.record')).not.toHaveBeenCalled();

        const confirm = dialog.querySelector<HTMLElement>('[role="checkbox"]');
        if (confirm === null) throw new Error('no confirmation checkbox');
        act(() => {
            confirm.click();
        });
        await submit(dialog, 'Add event');
        expect(harness.mutateAsyncOf('event.record')).toHaveBeenCalledWith({
            accountId: BRAVO_ID,
            kind: AccountEventKind.EvalPassed,
            note: null,
            occurredOn: TODAY,
        });
    });

    it('records an event at once when its preview needs no confirmation', async () => {
        act(() => {
            root.render(
                <EventsSection
                    accountId={BRAVO_ID}
                    onFailure={vi.fn()}
                    plan={PLAN}
                    preview={PLAIN_PREVIEW}
                    query={{ data: [], error: null }}
                    state={{
                        stage: AccountStage.Eval,
                        status: AccountStatus.Active,
                    }}
                />,
            );
        });
        const dialog = openRecordDialog(container, 'Add event', 'Add event');
        await pickOption(inputLabelled(dialog, 'Event'), 'Eval passed');
        expect(dialog.querySelector('[role="checkbox"]')).toBeNull();
        await submit(dialog, 'Add event');
        expect(harness.mutateAsyncOf('event.record')).toHaveBeenCalledTimes(1);
    });

    it('suggests marking the firm sent live after a MovedLive event, and applies it through firmEngagement.set', async () => {
        harness.queries.set('account.get', answer(BRAVO));
        harness.queries.set('account.list', answer([ALPHA, BRAVO]));
        act(() => {
            root.render(
                <EventsSection
                    accountId={BRAVO_ID}
                    onFailure={vi.fn()}
                    plan={PLAN}
                    preview={NO_EVENT_PREVIEW}
                    query={{ data: [], error: null }}
                    state={{
                        stage: AccountStage.Funded,
                        status: AccountStatus.Active,
                    }}
                />,
            );
        });
        const dialog = openRecordDialog(container, 'Add event', 'Add event');
        await pickOption(inputLabelled(dialog, 'Event'), 'Moved to live');
        await submit(dialog, 'Add event');
        expect(harness.mutateAsyncOf('event.record')).toHaveBeenCalledWith({
            accountId: BRAVO_ID,
            kind: AccountEventKind.MovedLive,
            note: null,
            occurredOn: TODAY,
        });
        expect(container.textContent).toContain(
            'Mark Apex Trader Funding as stopped?',
        );

        await submit(container, 'Mark Apex Trader Funding as stopped');
        expect(harness.mutateOf('firmEngagement.set')).toHaveBeenCalledWith({
            externalFirmId: null,
            firmId: FirmId.Apex,
            note: null,
            reason: FirmEngagementReason.SentLive,
            sentLiveOn: TODAY,
            sinceOn: TODAY,
            status: FirmEngagementStatus.Retired,
        });
    });

    it('dismisses the MovedLive suggestion without calling firmEngagement.set', async () => {
        harness.queries.set('account.get', answer(BRAVO));
        harness.queries.set('account.list', answer([ALPHA, BRAVO]));
        act(() => {
            root.render(
                <EventsSection
                    accountId={BRAVO_ID}
                    onFailure={vi.fn()}
                    plan={PLAN}
                    preview={NO_EVENT_PREVIEW}
                    query={{ data: [], error: null }}
                    state={{
                        stage: AccountStage.Funded,
                        status: AccountStatus.Active,
                    }}
                />,
            );
        });
        const dialog = openRecordDialog(container, 'Add event', 'Add event');
        await pickOption(inputLabelled(dialog, 'Event'), 'Moved to live');
        await submit(dialog, 'Add event');
        await submit(container, 'Not now');
        expect(harness.mutateOf('firmEngagement.set')).not.toHaveBeenCalled();
        expect(container.textContent).not.toContain(
            'Mark Apex Trader Funding as stopped?',
        );
    });

    it('keeps the MovedLive suggestion visible after the account state changes and remounts the event form', async () => {
        harness.queries.set('account.get', answer(BRAVO));
        harness.queries.set('account.list', answer([ALPHA, BRAVO]));
        act(() => {
            root.render(
                <EventsSection
                    accountId={BRAVO_ID}
                    onFailure={vi.fn()}
                    plan={PLAN}
                    preview={NO_EVENT_PREVIEW}
                    query={{ data: [], error: null }}
                    state={{
                        stage: AccountStage.Funded,
                        status: AccountStatus.Active,
                    }}
                />,
            );
        });
        const dialog = openRecordDialog(container, 'Add event', 'Add event');
        await pickOption(inputLabelled(dialog, 'Event'), 'Moved to live');
        await submit(dialog, 'Add event');
        expect(container.textContent).toContain(
            'Mark Apex Trader Funding as stopped?',
        );

        act(() => {
            root.render(
                <EventsSection
                    accountId={BRAVO_ID}
                    onFailure={vi.fn()}
                    plan={PLAN}
                    preview={NO_EVENT_PREVIEW}
                    query={{ data: [], error: null }}
                    state={{
                        stage: AccountStage.Live,
                        status: AccountStatus.Active,
                    }}
                />,
            );
        });
        expect(container.textContent).toContain(
            'Mark Apex Trader Funding as stopped?',
        );
    });
    describe('one account-from-state run per page and the personal rules (PT-68c, F-V16)', () => {
        const posted: { requests: OverviewRequest[] }[] = [];

        class FakeWorker {
            private listener: ((event: { data: unknown }) => void) | null =
                null;

            addEventListener(
                type: string,
                listener: (event: { data: unknown }) => void,
            ) {
                if (type === 'message') this.listener = listener;
            }

            postMessage(message: {
                request: { requests: OverviewRequest[] };
                runId: number;
            }) {
                posted.push(message.request);
                const outcomes: OverviewOutcome[] =
                    message.request.requests.map((request) =>
                        request.kind === OverviewRequestKind.AccountFromState
                            ? {
                                  key: overviewRequestKey(request),
                                  kind: OverviewOutcomeKind.Succeeded,
                                  result: {
                                      figures: fromStateFigures(1777),
                                      kind: OverviewRequestKind.AccountFromState,
                                  },
                              }
                            : {
                                  key: overviewRequestKey(request),
                                  kind: OverviewOutcomeKind.Failed,
                                  reason: 'not run in this test',
                              },
                    );
                queueMicrotask(() => {
                    this.listener?.({
                        data: {
                            kind: 'done',
                            result: { outcomes },
                            runId: 1,
                        },
                    });
                });
            }

            terminate() {
                this.listener = null;
            }
        }

        const READY_SNAPSHOTS = [
            snapshot('s2', '2026-09-20', 5_100_000, {
                highestEodBalanceCents: 5_200_000,
            }),
        ];

        function postedAccountRequests(): OverviewRequest[] {
            return posted
                .flatMap((message) => message.requests)
                .filter(
                    (request) =>
                        request.kind === OverviewRequestKind.AccountFromState,
                );
        }

        function answerReadyState(personalRules: Record<string, unknown> = {}) {
            const bravo = { ...BRAVO, personalRules };
            answerEverything({
                'account.get': answer(bravo),
                'account.list': answer([ALPHA, bravo]),
                'snapshot.latestTwoForAll': answer(READY_SNAPSHOTS),
                'snapshot.listForAccount': answer(READY_SNAPSHOTS),
            });
        }

        beforeEach(() => {
            posted.length = 0;
            vi.stubGlobal('Worker', FakeWorker);
        });

        it('runs one account-from-state request for the page, the header and the value section sharing it', async () => {
            answerReadyState();
            render();
            await settle();
            expect(postedAccountRequests()).toHaveLength(1);
        });

        it('shows the same value in the header and in the value section', async () => {
            answerReadyState();
            render();
            await settle();
            const header = container.querySelector(
                '[role="group"][aria-label="Your account now"]',
            );
            expect(header?.textContent).toContain('$1,777');
            expect(container.textContent).toContain('$1,777');
        });

        it('carries the personal payout override and retained cushion into the one request, so the header and the section value the account with its personal payout request and cushion', async () => {
            answerReadyState({
                payoutRequestOverrideCents: usdCents(40_000),
                retainedCushionCents: usdCents(900_000),
            });
            render();
            await settle();
            const requests = postedAccountRequests();
            expect(requests).toHaveLength(1);
            expect(requests[0]?.spec.enginePolicy.payoutRequestOverride).toBe(
                400,
            );
            expect(
                requests[0]?.spec.enginePolicy.retainedCushionRequest,
            ).toBeGreaterThanOrEqual(9000);
            const header = container.querySelector(
                '[role="group"][aria-label="Your account now"]',
            );
            expect(header?.textContent).toContain('$1,777');
            expect(container.textContent).toContain('$1,777');
        });

        it('opens the simulator at the personal max risk per trade, not the rulebook funded risk (PT-42c follow-up)', async () => {
            answerReadyState({ maxRiskPerTradeCents: usdCents(5000) });
            render();
            await settle();
            const link = [...container.querySelectorAll('a')].find(
                (anchor) => anchor.textContent === 'Open in simulator',
            );
            const query = link?.getAttribute('href')?.split('?', 2)[1];
            if (query === undefined) throw new Error('no simulator link');
            const state = decodeState(
                new URLSearchParams(query),
                ALL_FIRMS,
                defaultCalculatorState(),
            );
            expect(state.riskDollars).toBe(50);
        });

        it('says on the header and the section which personal rules the one run simulates', async () => {
            answerReadyState({ maxRiskPerTradeCents: usdCents(5000) });
            render();
            await settle();
            const header = container.querySelector(
                '[role="group"][aria-label="Your account now"]',
            );
            const note = 'Your own limits for this account are counted.';
            expect(header).not.toBeNull();
            expect(withInfoTexts(container)).toContain(note);
        });

        it.each([
            ['lost', { status: AccountStatus.Busted }, ENDED_NOTICE],
            ['closed', { status: AccountStatus.Closed }, ENDED_NOTICE],
            [
                'archived',
                { archivedAt: new Date('2026-09-22T10:00:00Z') },
                ENDED_NOTICE,
            ],
        ])(
            'gives a %s account no value, advice to keep it or payout plan, and asks the engine for none',
            async (_name, change, notice) => {
                const ended = { ...BRAVO, ...change };
                answerEverything({
                    'account.get': answer(ended),
                    'account.list': answer([ALPHA, ended]),
                    'snapshot.latestTwoForAll': answer(READY_SNAPSHOTS),
                    'snapshot.listForAccount': answer(READY_SNAPSHOTS),
                });
                render();
                await settle();
                expect(container.textContent).toContain('Cushion');
                expect(container.textContent).not.toContain('Next payout');
                expect(container.textContent).not.toContain('Expected payouts');
                expect(container.textContent).toContain('Open in simulator');
                const state = container.textContent;
                expect(state).toContain(notice);
                expect(state).not.toContain('$1,777');
                expect(state).not.toContain('Plan a payout');
                expect(posted).toEqual([]);
            },
        );

        it('posts no value request for a suspended account and says it is neither sized nor valued (PT-19i, F-118)', async () => {
            const suspended = { ...BRAVO, status: AccountStatus.Suspended };
            answerEverything({
                'account.get': answer(suspended),
                'account.list': answer([ALPHA, suspended]),
                'snapshot.latestTwoForAll': answer(READY_SNAPSHOTS),
                'snapshot.listForAccount': answer(READY_SNAPSHOTS),
            });
            render();
            await settle();
            const kinds = posted.flatMap((message) =>
                message.requests.map((request) => request.kind),
            );
            expect(kinds).toEqual([]);
            expect(container.textContent).toContain(
                'Not calculated for suspended accounts.',
            );
        });

        it('still posts the retire and value chain requests of the section, once each', async () => {
            answerReadyState();
            render();
            await settle();
            const kinds = posted.flatMap((message) =>
                message.requests.map((request) => request.kind),
            );
            expect(
                kinds.filter((kind) => kind === OverviewRequestKind.ValueChain),
            ).toHaveLength(1);
            expect(
                kinds.filter(
                    (kind) => kind === OverviewRequestKind.RetireComparison,
                ),
            ).toHaveLength(1);
        });
    });

    describe('the alerts of the detail page read the two-snapshot ledger (PT-68c, PT-69b leftover)', () => {
        const DAY_LOSS_RULEBOOK = {
            ...DEFAULT_RULEBOOK,
            alerts: {
                ...DEFAULT_RULEBOOK.alerts,
                dayLossBankrollFraction: 0.0001,
            },
        };
        const NOT_LOADED =
            'is not checked here because your fees and deposits and withdrawals are not loaded on this page';
        const LOSING_DAYS = [
            snapshot('s-prev', '2026-09-25', 5_060_000, {
                highestEodBalanceCents: 5_060_000,
                tradingDays: 3,
            }),
            snapshot('s-last', '2026-09-26', 4_910_000, {
                highestEodBalanceCents: 5_060_000,
                tradingDays: 4,
            }),
        ];

        function answerDayLoss() {
            answerEverything({
                'bankroll.list': answer([
                    transfer(
                        BankrollTransferKind.Deposit,
                        1_000_000,
                        '2026-08-01',
                    ),
                ]),
                'rulebook.get': answer(DAY_LOSS_RULEBOOK),
                'snapshot.latestForAll': answer([LOSING_DAYS[1]]),
                'snapshot.latestTwoForAll': answer(LOSING_DAYS),
                'snapshot.listForAccount': answer([LOSING_DAYS[1]]),
            });
        }

        it('requests the latest two snapshots, the decision ledger list, the fees and the bankroll transfers, and not the single-snapshot list or the latest-decisions list (PT-68e, one decision query)', () => {
            answerEverything();
            render();
            expect(harness.requested).toContain('snapshot.latestTwoForAll');
            expect(harness.requested).toContain('decision.list');
            expect(harness.requested).not.toContain('decision.latestForAll');
            expect(harness.requested).toContain('fee.list');
            expect(harness.requested).toContain('bankroll.list');
            expect(harness.requested).not.toContain('snapshot.latestForAll');
        });

        it('reads the decisions of its alerts from the decision ledger list, so a failing list says the risk-above-rung alert could not be checked (PT-68e)', () => {
            answerEverything({
                'decision.list': {
                    data: undefined,
                    error: new Error('decisions down'),
                    isError: true,
                    isPending: false,
                },
                'rulebook.get': answer({
                    ...DEFAULT_RULEBOOK,
                    alerts: {
                        ...DEFAULT_RULEBOOK.alerts,
                        payoutReadyRiskAboveRungCents: 10_000,
                    },
                }),
            });
            render();
            expect(container.textContent).toContain(
                'decisions could not be loaded',
            );
        });

        it('shows the large day loss alert when its threshold is set and the ledger is loaded, instead of the not-loaded disclosure', () => {
            answerDayLoss();
            render();
            const alerts = container.textContent;
            expect(alerts).toContain(
                'of your bankroll, more than your limit of',
            );
            expect(alerts).not.toContain(NOT_LOADED);
        });

        it('says so when the bankroll transfers failed to load, instead of staying silent about the day loss alert', () => {
            answerDayLoss();
            harness.queries.set('bankroll.list', {
                data: undefined,
                error: new Error('transfers down'),
                isError: true,
                isPending: false,
            });
            render();
            const alerts = container.textContent;
            expect(alerts).not.toContain(
                'of your bankroll, more than your limit of',
            );
            expect(alerts).toContain('could not be loaded');
        });
    });
});
