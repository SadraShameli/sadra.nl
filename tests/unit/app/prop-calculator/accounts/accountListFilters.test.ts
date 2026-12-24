import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, expectTypeOf, it } from 'vitest';

import * as accountListFilters from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/accountListFilters';
import {
    ACCOUNT_LIST_INPUT,
    type AccountListAccount,
    type AccountListBoards,
    type AccountListRow,
    type AccountListSnapshot,
    AccountSortKey,
    accountStatusLabel,
    accountTagOptions,
    alertSubjectView,
    buildAccountListRows,
    DEFAULT_ACCOUNT_LIST_FILTERS,
    DEFAULT_ACCOUNT_LIST_SORT,
    filterAccountRows,
    hasActiveAccountFilters,
    PayoutReadinessTier,
    readOnlyAccountNotice,
    sortAccountRows,
    SortDirection,
} from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/accountListFilters';
import { portfolioAlerts } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/overview/overviewModel';
import {
    type AccountReadIssue,
    AccountReadIssueKind,
    AccountStage,
    AccountStateUnavailableKind,
    AccountStatus,
    AccountTracking,
    AlertKind,
    AlertSeverity,
    AlertSubjectKind,
    compareText,
    type CushionBoardRow,
    CushionRatioBasis,
    DashboardBalanceConvention,
    describeAccountReadIssue,
    describeUnresolvedPlan,
    type FirmKey,
    FirmKeyKind,
    type LedgerOnlyAccountRow,
    type ModeledAccountRow,
    NO_ACCOUNT_STATES,
    type PayoutReadinessBlockedRow,
    type PayoutReadinessEligibleRow,
    PayoutReadinessNotApplicableKind,
    PayoutReadinessRowKind,
    PlanKeyResolutionKind,
    type StoredFirmId,
    UnresolvedPlanReason,
    type UsdCents,
    usdCents,
} from '~/lib/prop-accounts';
import { type AccountAlert, alertMessage } from '~/lib/prop-accounts/alerts';
import { accountsMessage } from '~/lib/prop-accounts/core';
import {
    ALL_FIRMS,
    FirmId,
    NO_PLAN_OPT_INS,
    PayoutGate,
    serializePlanId,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    LiveTriggerCoverage,
    PayoutBlockReasonKind,
    PayoutWaitBasis,
    ReconstructionErrorReason,
} from '~/lib/prop-calculator/advisor';

import { ACCOUNT_DETAIL_TEXT } from '../../../../stubs/accountDetailText';
import { ACCOUNTS_TEXT } from '../../../../stubs/accountsText';
import { ENGINE_TEXT } from '../../../../stubs/engineText';

const GROUP_A = '0f3e2d1c-0000-4000-8000-00000000000a';
const GROUP_B = '0f3e2d1c-0000-4000-8000-00000000000b';

function firstPlanOf(firmId: FirmId) {
    const plan = ALL_FIRMS.find((firm) => firm.id === firmId)?.plans[0];
    if (plan === undefined) throw new Error(`no plan for ${firmId}`);
    return plan;
}

const apexPlan = firstPlanOf(FirmId.Apex);
const topStepPlan = firstPlanOf(FirmId.TopStep);

function account(
    id: string,
    overrides: Partial<ModeledAccountRow<AccountListAccount>> = {},
): ModeledAccountRow<AccountListAccount> {
    return {
        accountSize: apexPlan.id.accountSize,
        archivedAt: null,
        copyGroupId: null,
        dashboardConvention: DashboardBalanceConvention.Nominal,
        externalFirmId: null,
        firmId: FirmId.Apex,
        firstFundedTradeOn: null,
        id,
        label: id,
        liveStartBalanceCents: null,
        notes: null,
        optIns: NO_PLAN_OPT_INS,
        planLabel: null,
        planSerial: serializePlanId(apexPlan.id),
        purchasedOn: '2026-09-01',
        readIssues: [],
        stage: AccountStage.Eval,
        status: AccountStatus.Active,
        tags: [],
        tracking: AccountTracking.Modeled,
        ...overrides,
    };
}

function cushionRow(
    accountId: string,
    cushionCents: null | number,
): CushionBoardRow {
    return {
        accountId,
        asOf: '2026-09-24',
        cushionCents: cushionCents === null ? null : usdCents(cushionCents),
        floorCents: usdCents(5_000_000),
        pendingPayouts: 0,
        rank: 1,
        ratio: {
            basis: CushionRatioBasis.Funded,
            basisAmount: 250,
            cushion: cushionCents === null ? null : cushionCents / 100,
            floor: 50_000,
            ratio: cushionCents === null ? null : cushionCents / 25_000,
        },
    };
}

function externalFirmKey(externalFirmId: string): FirmKey {
    return { externalFirmId, kind: FirmKeyKind.External };
}

function ids(rows: readonly AccountListRow[]): readonly string[] {
    return rows.map((row) => row.account.id);
}

function ledgerAccount(
    id: string,
    overrides: Partial<LedgerOnlyAccountRow<AccountListAccount>> = {},
): LedgerOnlyAccountRow<AccountListAccount> {
    return {
        accountSize: 150_000,
        archivedAt: null,
        copyGroupId: null,
        externalFirmId: null,
        firmId: FirmId.Apex,
        id,
        label: id,
        notes: null,
        optIns: NO_PLAN_OPT_INS,
        planLabel: 'Rapid 150K',
        planSerial: null,
        purchasedOn: '2026-09-01',
        readIssues: [],
        stage: AccountStage.Funded,
        status: AccountStatus.Active,
        tags: [],
        tracking: AccountTracking.LedgerOnly,
        ...overrides,
    } as LedgerOnlyAccountRow<AccountListAccount>;
}

function modeledFirmKey(firmId: FirmId): FirmKey {
    return { firmId, kind: FirmKeyKind.Modeled };
}

function reasonsOf(
    accounts: readonly AccountListAccount[],
    snapshots: readonly AccountListSnapshot[],
    boards: AccountListBoards | null,
): ReadonlyMap<string, null | string> {
    return new Map(
        buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            accounts,
            snapshots,
            boards,
        ).map((row) => [row.account.id, row.cushionMissingReason]),
    );
}

function searchedIds(search: string): readonly string[] {
    return ids(
        filterAccountRows(ROWS, { ...DEFAULT_ACCOUNT_LIST_FILTERS, search }),
    );
}

function snapshot(
    accountId: string,
    asOf: string,
    balanceCents: number,
    dashboardFloorCents: null | number,
    createdAt = new Date(`${asOf}T12:00:00Z`),
    id = `${accountId}-${asOf}`,
): AccountListSnapshot {
    return {
        accountId,
        asOf,
        balanceCents: usdCents(balanceCents),
        createdAt,
        dashboardFloorCents:
            dashboardFloorCents === null ? null : usdCents(dashboardFloorCents),
        id,
    };
}

function unresolvablePlanAlerts(accounts: readonly AccountListAccount[]) {
    return portfolioAlerts({
        accounts,
        accountStates: NO_ACCOUNT_STATES,
        copyGroups: [],
        payouts: [],
        rulebook: DEFAULT_RULEBOOK,
        snapshots: [],
        today: '2026-09-25',
    }).filter((alert) => alert.kind === AlertKind.UnresolvablePlan);
}

function writtenMessageOf(alert: AccountAlert | undefined): string {
    if (alert === undefined) throw new Error('no alert was raised');
    return alertMessage(ACCOUNTS_TEXT, ENGINE_TEXT, alert);
}

const ACCOUNTS: readonly AccountListAccount[] = [
    account('alpha', {
        copyGroupId: GROUP_A,
        label: 'Alpha',
        tags: ['core', 'nq'],
    }),
    account('bravo', {
        accountSize: topStepPlan.id.accountSize,
        firmId: FirmId.TopStep,
        label: 'bravo',
        planSerial: serializePlanId(topStepPlan.id),
        stage: AccountStage.Funded,
        tags: ['nq'],
    }),
    account('charlie', {
        copyGroupId: GROUP_B,
        label: 'Charlie',
        stage: AccountStage.Funded,
        status: AccountStatus.Busted,
    }),
    account('delta', {
        archivedAt: new Date('2026-09-01T00:00:00Z'),
        label: 'Delta',
        tags: ['old'],
    }),
];

const SNAPSHOTS: readonly AccountListSnapshot[] = [
    snapshot('alpha', '2026-09-20', 5_100_000, 4_900_000),
    snapshot('alpha', '2026-09-24', 5_150_000, 4_950_000),
    snapshot('bravo', '2026-09-24', 150_000, -50_000),
    snapshot('charlie', '2026-09-24', 5_050_000, null),
];

const ROWS = buildAccountListRows(
    ACCOUNT_DETAIL_TEXT,
    ACCOUNTS_TEXT,
    ACCOUNTS,
    SNAPSHOTS,
);

describe('buildAccountListRows', () => {
    it('attaches the latest snapshot of each account', () => {
        const alpha = ROWS.find((row) => row.account.id === 'alpha');
        expect(alpha?.latestSnapshot?.asOf).toBe('2026-09-24');
        expect(
            ROWS.find((row) => row.account.id === 'delta')?.latestSnapshot,
        ).toBeNull();
    });

    it('breaks a same-day tie by the later entry', () => {
        const rows = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [account('echo')],
            [
                snapshot(
                    'echo',
                    '2026-09-24',
                    100,
                    null,
                    new Date('2026-09-24T18:00:00Z'),
                ),
                snapshot(
                    'echo',
                    '2026-09-24',
                    200,
                    null,
                    new Date('2026-09-24T08:00:00Z'),
                ),
            ],
        );
        expect(rows[0]?.latestSnapshot?.balanceCents).toBe(100);
    });

    it('gives no cushion from the balance and floor alone, because a newer payout may have changed both', () => {
        const byId = new Map(ROWS.map((row) => [row.account.id, row]));
        for (const id of ['alpha', 'bravo', 'charlie', 'delta']) {
            expect(byId.get(id)?.cushionCents).toBeNull();
        }
        expect(byId.get('alpha')?.cushionMissingReason).toContain(
            'once your payouts',
        );
    });

    it('keeps the balance and the cushion typed as cents', () => {
        const [row] = ROWS;
        expectTypeOf(row?.cushionCents).toEqualTypeOf<
            null | undefined | UsdCents
        >();
        expectTypeOf(row?.latestSnapshot?.balanceCents).toEqualTypeOf<
            undefined | UsdCents
        >();
    });

    it('leaves readiness empty until payout gates are computed', () => {
        for (const row of ROWS) expect(row.readiness).toBeNull();
    });

    it('resolves the plan and keeps resolvable rows editable', () => {
        for (const row of ROWS) {
            expect(row.plan.kind).toBe(PlanKeyResolutionKind.Resolved);
            expect(row.isReadOnly).toBe(false);
            expect(row.planIssue).toBeNull();
            expect(row.readOnlyNotice).toBeNull();
        }
    });

    it('shows an unresolvable plan read-only with a warning and never throws', () => {
        const broken = account('foxtrot', {
            label: 'Foxtrot',
            planSerial: 'apex-50000-retired',
        });
        const wrongSize = account('golf', { accountSize: 123_456 });
        const rows = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [broken, wrongSize],
            [],
        );
        const [brokenRow, wrongSizeRow] = rows;
        expect(brokenRow?.isReadOnly).toBe(true);
        expect(brokenRow?.plan.kind).toBe(PlanKeyResolutionKind.Unresolved);
        expect(brokenRow?.planIssue).toBe(
            describeUnresolvedPlan(
                ACCOUNTS_TEXT,
                broken,
                UnresolvedPlanReason.UnknownPlanSerial,
            ),
        );
        expect(wrongSizeRow?.isReadOnly).toBe(true);
        expect(wrongSizeRow?.planIssue).toBe(
            describeUnresolvedPlan(
                ACCOUNTS_TEXT,
                wrongSize,
                UnresolvedPlanReason.AccountSizeMismatch,
            ),
        );
    });

    it('treats a corrupt opt-in value as unresolvable instead of throwing', () => {
        const corrupt = account('hotel', {
            optIns: {
                takesFundedReset: 'yes',
            } as unknown as typeof NO_PLAN_OPT_INS,
        });
        const [row] = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [corrupt],
            [],
        );
        expect(row?.isReadOnly).toBe(true);
        expect(row?.planIssue).not.toBeNull();
    });
});

describe('buildAccountListRows with read issues', () => {
    const corruptOptIns: AccountReadIssue = {
        kind: AccountReadIssueKind.UnresolvablePlan,
        reason: UnresolvedPlanReason.CorruptOptIns,
    };
    const corruptPersonalRules: AccountReadIssue = {
        kind: AccountReadIssueKind.CorruptPersonalRules,
    };

    it('marks a row whose plan resolves but whose personal rules are unreadable read-only', () => {
        const unreadable = account('mike', {
            readIssues: [corruptPersonalRules],
        });
        const [row] = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [unreadable],
            [],
        );
        expect(row?.plan.kind).toBe(PlanKeyResolutionKind.Resolved);
        expect(row?.isReadOnly).toBe(true);
        expect(row?.planIssue).toBe(
            describeAccountReadIssue(
                ACCOUNTS_TEXT,
                unreadable,
                corruptPersonalRules,
            ),
        );
    });

    it('carries the full read-only notice of every read issue on the row, so the table can show it', () => {
        const rows = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [
                account('mike', { readIssues: [corruptPersonalRules] }),
                account('november', {
                    readIssues: [corruptOptIns, corruptPersonalRules],
                }),
                account('oscar', { planSerial: 'apex-50000-retired' }),
            ],
            [],
        );
        const [mike, november, oscar] = rows;
        expect(mike?.readOnlyNotice).toBe(
            readOnlyAccountNotice(
                ACCOUNT_DETAIL_TEXT,
                ACCOUNTS_TEXT,
                mike?.account ?? account('mike'),
                [corruptPersonalRules],
            ),
        );
        expect(november?.readOnlyNotice).toBe(
            readOnlyAccountNotice(
                ACCOUNT_DETAIL_TEXT,
                ACCOUNTS_TEXT,
                november?.account ?? account('november'),
                [corruptOptIns, corruptPersonalRules],
            ),
        );
        expect(oscar?.readOnlyNotice).toBe(
            readOnlyAccountNotice(
                ACCOUNT_DETAIL_TEXT,
                ACCOUNTS_TEXT,
                oscar?.account ?? account('oscar'),
                [
                    {
                        kind: AccountReadIssueKind.UnresolvablePlan,
                        reason: UnresolvedPlanReason.UnknownPlanSerial,
                    },
                ],
            ),
        );
    });

    it('describes every read issue of a row, in order', () => {
        const both = account('november', {
            readIssues: [corruptOptIns, corruptPersonalRules],
        });
        const [row] = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [both],
            [],
        );
        expect(row?.isReadOnly).toBe(true);
        expect(row?.plan).toEqual({
            kind: PlanKeyResolutionKind.Unresolved,
            reason: UnresolvedPlanReason.CorruptOptIns,
        });
        expect(row?.planIssue).toBe(
            [corruptOptIns, corruptPersonalRules]
                .map((issue) =>
                    describeAccountReadIssue(ACCOUNTS_TEXT, both, issue),
                )
                .join('; '),
        );
    });

    it('still flags a plan that stops resolving on the client with no read issue from the server', () => {
        const retired = account('oscar', { planSerial: 'apex-50000-retired' });
        const [row] = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [retired],
            [],
        );
        expect(row?.isReadOnly).toBe(true);
        expect(row?.planIssue).toBe(
            describeUnresolvedPlan(
                ACCOUNTS_TEXT,
                retired,
                UnresolvedPlanReason.UnknownPlanSerial,
            ),
        );
    });

    it('raises the unresolvable plan alert for a row read with placeholder opt-ins', () => {
        const flagged = account('papa', {
            label: 'Papa',
            optIns: NO_PLAN_OPT_INS,
            readIssues: [corruptOptIns],
        });
        const alerts = unresolvablePlanAlerts([flagged]);
        expect(alerts).toHaveLength(1);
        expect(writtenMessageOf(alerts[0])).toContain('opt-ins');
    });

    it('titles the alert of an account whose plan exists but whose stored data is bad without claiming the plan is missing', () => {
        const flagged = [
            account('papa', { label: 'Papa', readIssues: [corruptOptIns] }),
            account('quebec', { accountSize: 123_456, label: 'Quebec' }),
            account('romeo', {
                label: 'Romeo',
                planSerial: 'apex-50000-retired',
            }),
        ];
        const titles = unresolvablePlanAlerts(flagged).map((alert) =>
            ACCOUNT_DETAIL_TEXT.t('accounts.readOnly.title', {
                account: alertSubjectView(ACCOUNTS_TEXT, alert).label,
            }),
        );
        expect(titles.toSorted(compareText)).toEqual([
            'Read-only account: Papa',
            'Read-only account: Quebec',
            'Read-only account: Romeo',
        ]);
        for (const title of titles) {
            expect(title).not.toMatch(/plan not found/i);
        }
    });

    it('titles the row popover of a read-only account from the shared helper', () => {
        expect(
            ACCOUNT_DETAIL_TEXT.t('accounts.readOnly.title', {
                account: 'Papa',
            }),
        ).toBe('Read-only account: Papa');
        const table = readFileSync(
            path.join(
                process.cwd(),
                'src/app/[locale]/(dashboard)/prop-calculator/accounts/_components/AccountsTable.tsx',
            ),
            'utf8',
        );
        expect(table).not.toContain('Read-only account:');
        expect(table.match(/'accounts\.readOnly\.title'/g)).toHaveLength(1);
    });

    it('filters a row with a removed firm id by firm without narrowing it to a modeled firm', () => {
        const removed: StoredFirmId = 'gone-firm';
        const rows = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [account('quebec', { firmId: removed })],
            [],
        );
        expect(rows[0]?.isReadOnly).toBe(true);
        expect(
            filterAccountRows(rows, {
                ...DEFAULT_ACCOUNT_LIST_FILTERS,
                firmKey: modeledFirmKey(FirmId.Apex),
            }),
        ).toEqual([]);
        expectTypeOf<
            AccountListAccount['firmId']
        >().toEqualTypeOf<null | StoredFirmId>();
        expectTypeOf<AccountListAccount['readIssues']>().toEqualTypeOf<
            readonly AccountReadIssue[]
        >();
    });
});

describe('readOnlyAccountNotice', () => {
    const NOT_MODELED = /no longer modeled/i;

    it('says the plan or firm is no longer modeled only for an unknown firm or plan serial', () => {
        for (const reason of [
            UnresolvedPlanReason.UnknownFirm,
            UnresolvedPlanReason.UnknownPlanSerial,
        ]) {
            const notice = readOnlyAccountNotice(
                ACCOUNT_DETAIL_TEXT,
                ACCOUNTS_TEXT,
                account('romeo'),
                [{ kind: AccountReadIssueKind.UnresolvablePlan, reason }],
            );
            expect(notice, reason).toMatch(NOT_MODELED);
        }
    });

    it('says what is wrong and what the user can do for every other issue', () => {
        const key = account('sierra', { accountSize: 123_456 });
        const cases: readonly (readonly [AccountReadIssue, RegExp])[] = [
            [
                {
                    kind: AccountReadIssueKind.UnresolvablePlan,
                    reason: UnresolvedPlanReason.CorruptOptIns,
                },
                /opt-ins/i,
            ],
            [
                {
                    kind: AccountReadIssueKind.UnresolvablePlan,
                    reason: UnresolvedPlanReason.AccountSizeMismatch,
                },
                /123456/,
            ],
            [
                {
                    kind: AccountReadIssueKind.UnresolvablePlan,
                    reason: UnresolvedPlanReason.OptInNotOffered,
                },
                /opt-in/i,
            ],
            [
                { kind: AccountReadIssueKind.CorruptPersonalRules },
                /personal rules/i,
            ],
        ];
        const notices = cases.map(([issue, what]) => {
            const notice = readOnlyAccountNotice(
                ACCOUNT_DETAIL_TEXT,
                ACCOUNTS_TEXT,
                key,
                [issue],
            );
            expect(notice, issue.kind).not.toMatch(NOT_MODELED);
            expect(notice, issue.kind).toMatch(what);
            expect(notice, issue.kind).toMatch(/site owner to repair/i);
            if (issue.kind === AccountReadIssueKind.UnresolvablePlan) {
                expect(notice, issue.kind).toMatch(
                    /archive it and add it again as a new account/i,
                );
                expect(notice.search(/site owner/i), issue.kind).toBeLessThan(
                    notice.search(/archive it/i),
                );
            }
            expect(notice, issue.kind).not.toContain('\u{2014}');
            return notice;
        });
        expect(new Set(notices).size).toBe(cases.length);
    });

    it('never advises adding again an account whose plan still resolves, since the ledger would count it twice', () => {
        const notice = readOnlyAccountNotice(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            account('whiskey'),
            [{ kind: AccountReadIssueKind.CorruptPersonalRules }],
        );
        expect(notice).toMatch(/site owner to repair the stored data/i);
        expect(notice).not.toMatch(/add it again|new account|re-?add/i);
    });

    it('never advises deleting an account without saying its payouts and fees go with it', () => {
        const issues: readonly AccountReadIssue[] = [
            { kind: AccountReadIssueKind.CorruptPersonalRules },
            ...Object.values(UnresolvedPlanReason).map(
                (reason): AccountReadIssue => ({
                    kind: AccountReadIssueKind.UnresolvablePlan,
                    reason,
                }),
            ),
        ];
        for (const issue of issues) {
            const notice = readOnlyAccountNotice(
                ACCOUNT_DETAIL_TEXT,
                ACCOUNTS_TEXT,
                account('uniform'),
                [issue],
            );
            const sentences = notice.split(/(?<=\.)\s+/);
            const archiveAt = sentences.findIndex((sentence) =>
                /archiv/i.test(sentence),
            );
            const deletionSentences = sentences.filter((sentence) =>
                /delet/i.test(sentence),
            );
            expect(archiveAt, issue.kind).toBeGreaterThanOrEqual(0);
            expect(
                sentences.findIndex((sentence) => /delet/i.test(sentence)),
                issue.kind,
            ).toBeGreaterThanOrEqual(archiveAt);
            expect(deletionSentences, issue.kind).not.toEqual([]);
            for (const sentence of deletionSentences) {
                expect(sentence, issue.kind).toMatch(/payouts/i);
                expect(sentence, issue.kind).toMatch(/fees/i);
                expect(sentence, issue.kind).toMatch(/for good|permanently/i);
            }
            expect(notice, issue.kind).toMatch(
                /archiving keeps its payouts and fees in your totals/i,
            );
        }
    });

    it('closes with a sentence that reads on its own after every reason', () => {
        const issues: readonly AccountReadIssue[] = [
            { kind: AccountReadIssueKind.CorruptPersonalRules },
            ...Object.values(UnresolvedPlanReason).map(
                (reason): AccountReadIssue => ({
                    kind: AccountReadIssueKind.UnresolvablePlan,
                    reason,
                }),
            ),
        ];
        for (const issue of issues) {
            const notice = readOnlyAccountNotice(
                ACCOUNT_DETAIL_TEXT,
                ACCOUNTS_TEXT,
                account('victor'),
                [issue],
            );
            expect(notice, JSON.stringify(issue)).not.toMatch(
                /\b(until then|after that|then)\b/i,
            );
            expect(notice, JSON.stringify(issue)).toMatch(
                /While it is read-only, the account cannot be edited here and gets no sizing advice\./,
            );
        }
    });

    it('covers every issue of a row with more than one', () => {
        const key = account('tango');
        const notice = readOnlyAccountNotice(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            key,
            [
                {
                    kind: AccountReadIssueKind.UnresolvablePlan,
                    reason: UnresolvedPlanReason.CorruptOptIns,
                },
                { kind: AccountReadIssueKind.CorruptPersonalRules },
            ],
        );
        expect(notice).toMatch(/opt-ins/i);
        expect(notice).toMatch(/personal rules/i);
    });
});

describe('filterAccountRows', () => {
    it('hides archived accounts unless asked', () => {
        expect(
            ids(filterAccountRows(ROWS, DEFAULT_ACCOUNT_LIST_FILTERS)),
        ).toEqual(['alpha', 'bravo', 'charlie']);
        expect(
            ids(
                filterAccountRows(ROWS, {
                    ...DEFAULT_ACCOUNT_LIST_FILTERS,
                    includeArchived: true,
                }),
            ),
        ).toEqual(['alpha', 'bravo', 'charlie', 'delta']);
    });

    it('filters by firm, stage, status, copy group and tag', () => {
        const base = DEFAULT_ACCOUNT_LIST_FILTERS;
        const topStepKey = modeledFirmKey(FirmId.TopStep);
        expect(
            ids(
                filterAccountRows(ROWS, {
                    ...base,
                    firmKey: topStepKey,
                }),
            ),
        ).toEqual(['bravo']);
        expect(
            ids(
                filterAccountRows(ROWS, {
                    ...base,
                    stage: AccountStage.Funded,
                }),
            ),
        ).toEqual(['bravo', 'charlie']);
        expect(
            ids(
                filterAccountRows(ROWS, {
                    ...base,
                    status: AccountStatus.Busted,
                }),
            ),
        ).toEqual(['charlie']);
        expect(
            ids(filterAccountRows(ROWS, { ...base, copyGroupId: GROUP_A })),
        ).toEqual(['alpha']);
        expect(ids(filterAccountRows(ROWS, { ...base, tag: 'nq' }))).toEqual([
            'alpha',
            'bravo',
        ]);
    });

    it('filters a ledger-only account at one of your firms the same as a listed firm', () => {
        const externalFirmId = '5d1e2f3a-4b5c-4d6e-8f70-81a2b3c4d5e6';
        const rows = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [
                ledgerAccount('hola-account', {
                    externalFirmId,
                    firmId: null,
                }),
                ledgerAccount('apex-ledger', {
                    externalFirmId: null,
                    firmId: FirmId.Apex,
                }),
            ],
            [],
        );
        const holaKey = externalFirmKey(externalFirmId);
        const apexKey = modeledFirmKey(FirmId.Apex);
        expect(
            ids(
                filterAccountRows(rows, {
                    ...DEFAULT_ACCOUNT_LIST_FILTERS,
                    firmKey: holaKey,
                }),
            ),
        ).toEqual(['hola-account']);
        expect(
            ids(
                filterAccountRows(rows, {
                    ...DEFAULT_ACCOUNT_LIST_FILTERS,
                    firmKey: apexKey,
                }),
            ),
        ).toEqual(['apex-ledger']);
    });

    it('combines filters with AND', () => {
        const apexKey = modeledFirmKey(FirmId.Apex);
        expect(
            ids(
                filterAccountRows(ROWS, {
                    ...DEFAULT_ACCOUNT_LIST_FILTERS,
                    firmKey: apexKey,
                    tag: 'nq',
                }),
            ),
        ).toEqual(['alpha']);
    });

    it('keeps only the accounts whose label contains the search, ignoring case and outer spaces', () => {
        expect(searchedIds('CHAR')).toEqual(['charlie']);
        expect(searchedIds('  ravo ')).toEqual(['bravo']);
        expect(searchedIds(' '.repeat(3))).toEqual([
            'alpha',
            'bravo',
            'charlie',
        ]);
        expect(searchedIds('zulu')).toEqual([]);
    });

    it('counts a search as an active filter so Clear filters shows', () => {
        expect(hasActiveAccountFilters(DEFAULT_ACCOUNT_LIST_FILTERS)).toBe(
            false,
        );
        expect(
            hasActiveAccountFilters({
                ...DEFAULT_ACCOUNT_LIST_FILTERS,
                search: 'alpha',
            }),
        ).toBe(true);
        expect(
            hasActiveAccountFilters({
                ...DEFAULT_ACCOUNT_LIST_FILTERS,
                includeArchived: true,
            }),
        ).toBe(true);
    });

    it('returns nothing when no row matches, without throwing', () => {
        expect(
            filterAccountRows(ROWS, {
                ...DEFAULT_ACCOUNT_LIST_FILTERS,
                tag: 'missing',
            }),
        ).toEqual([]);
        expect(filterAccountRows([], DEFAULT_ACCOUNT_LIST_FILTERS)).toEqual([]);
    });
});

describe('sortAccountRows', () => {
    const active = filterAccountRows(ROWS, {
        ...DEFAULT_ACCOUNT_LIST_FILTERS,
        includeArchived: true,
    });

    it('sorts by label, case-insensitively', () => {
        expect(
            ids(
                sortAccountRows(ACCOUNT_DETAIL_TEXT.format, active, {
                    direction: SortDirection.Ascending,
                    key: AccountSortKey.Label,
                }),
            ),
        ).toEqual(['alpha', 'bravo', 'charlie', 'delta']);
        expect(
            ids(
                sortAccountRows(ACCOUNT_DETAIL_TEXT.format, active, {
                    direction: SortDirection.Descending,
                    key: AccountSortKey.Label,
                }),
            ),
        ).toEqual(['delta', 'charlie', 'bravo', 'alpha']);
    });

    it('sorts by cushion with unknown cushions last in both directions', () => {
        const rows = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [account('a1'), account('a2'), account('a3'), account('a4')],
            [
                snapshot('a1', '2026-09-24', 5_000_000, 4_900_000),
                snapshot('a2', '2026-09-24', 5_000_000, 4_700_000),
                snapshot('a3', '2026-09-24', 5_000_000, null),
            ],
            {
                cushion: {
                    rows: [
                        cushionRow('a1', 100_000),
                        cushionRow('a2', 300_000),
                        cushionRow('a3', null),
                    ],
                    unavailable: [],
                },
                readiness: { notApplicable: [], rows: [] },
            },
        );
        expect(
            ids(
                sortAccountRows(ACCOUNT_DETAIL_TEXT.format, rows, {
                    direction: SortDirection.Ascending,
                    key: AccountSortKey.Cushion,
                }),
            ),
        ).toEqual(['a1', 'a2', 'a3', 'a4']);
        expect(
            ids(
                sortAccountRows(ACCOUNT_DETAIL_TEXT.format, rows, {
                    direction: SortDirection.Descending,
                    key: AccountSortKey.Cushion,
                }),
            ),
        ).toEqual(['a2', 'a1', 'a3', 'a4']);
    });

    it('falls back to the label when readiness is unknown', () => {
        expect(
            ids(
                sortAccountRows(ACCOUNT_DETAIL_TEXT.format, active, {
                    direction: SortDirection.Descending,
                    key: AccountSortKey.Readiness,
                }),
            ),
        ).toEqual(['alpha', 'bravo', 'charlie', 'delta']);
    });

    it('does not mutate its input', () => {
        const before = ids(active);
        sortAccountRows(ACCOUNT_DETAIL_TEXT.format, active, {
            direction: SortDirection.Descending,
            key: AccountSortKey.Label,
        });
        expect(ids(active)).toEqual(before);
    });

    it('handles a large list', () => {
        const many = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            Array.from({ length: 10_000 }, (_, index) =>
                account(`acct-${String(index).padStart(5, '0')}`),
            ),
            [],
        );
        const sorted = sortAccountRows(ACCOUNT_DETAIL_TEXT.format, many, {
            direction: SortDirection.Descending,
            key: AccountSortKey.Label,
        });
        expect(sorted[0]?.account.id).toBe('acct-09999');
        expect(sorted).toHaveLength(10_000);
    });
});

describe('accountTagOptions', () => {
    it('lists each tag once, sorted', () => {
        expect(accountTagOptions(ACCOUNTS)).toEqual(['core', 'nq', 'old']);
        expect(accountTagOptions([])).toEqual([]);
    });
});

describe('ACCOUNT_LIST_INPUT', () => {
    it('loads archived accounts too, so the archive toggle never refetches', () => {
        expect(ACCOUNT_LIST_INPUT).toEqual({ includeArchived: true });
    });
});

describe('accountStatusLabel', () => {
    it('labels every status', () => {
        expect(
            Object.values(AccountStatus).map((status) =>
                accountStatusLabel(ACCOUNT_DETAIL_TEXT, status),
            ),
        ).toEqual(['Active', 'Busted', 'Closed', 'Concluded', 'Suspended']);
    });
});

describe('unresolvable plan alerts through the portfolio evaluator', () => {
    it('raises one warning per unarchived account whose plan no longer resolves', () => {
        const broken = account('india', {
            label: 'India',
            planSerial: 'apex-50000-retired',
        });
        const alerts = unresolvablePlanAlerts([...ACCOUNTS, broken]);
        expect(alerts).toHaveLength(1);
        const [alert] = alerts;
        expect(alert?.kind).toBe(AlertKind.UnresolvablePlan);
        expect(alert?.severity).toBe(AlertSeverity.Warning);
        expect(alert?.subject).toEqual({
            accountId: 'india',
            kind: AlertSubjectKind.Account,
            label: 'India',
        });
        expect(writtenMessageOf(alert)).toContain('read-only');
    });

    it('raises nothing when every plan resolves', () => {
        expect(unresolvablePlanAlerts(ACCOUNTS)).toEqual([]);
    });

    it('skips archived accounts', () => {
        const archived = account('juliet', {
            archivedAt: new Date('2026-09-02T00:00:00Z'),
            planSerial: 'apex-50000-retired',
        });
        expect(unresolvablePlanAlerts([archived])).toEqual([]);
    });

    it('gives two accounts on the same removed plan distinct keys and names each account', () => {
        const broken = ['kilo', 'lima'].map((id) =>
            account(id, {
                label: id.toUpperCase(),
                planSerial: 'apex-50000-retired',
            }),
        );
        const alerts = unresolvablePlanAlerts(broken);
        expect(alerts).toHaveLength(2);
        expect(
            new Set(alerts.map((alert) => writtenMessageOf(alert))).size,
        ).toBe(1);
        const views = alerts.map((alert) =>
            alertSubjectView(ACCOUNTS_TEXT, alert),
        );
        expect(new Set(views.map((view) => view.key)).size).toBe(2);
        expect(views.map((view) => view.label).toSorted(compareText)).toEqual([
            'KILO',
            'LIMA',
        ]);
    });
});

describe('the unused unresolvable-plan helper', () => {
    it('is gone from the module: the overview runs the full alert evaluator instead', () => {
        expect(accountListFilters).not.toHaveProperty('unresolvablePlanAlerts');
    });
});

describe('buildAccountListRows snapshot order', () => {
    it('breaks a tie on the same day and the same creation time by the larger snapshot id', () => {
        const createdAt = new Date('2026-09-24T12:00:00Z');
        const rows = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [account('echo')],
            [
                snapshot('echo', '2026-09-24', 100, null, createdAt, 'snap-b'),
                snapshot('echo', '2026-09-24', 200, null, createdAt, 'snap-a'),
                snapshot('echo', '2026-09-24', 300, null, createdAt, 'snap-c'),
            ],
        );
        expect(rows[0]?.latestSnapshot?.id).toBe('snap-c');
        expect(rows[0]?.latestSnapshot?.balanceCents).toBe(300);
    });

    it('gives the same latest snapshot whatever order the rows arrive in', () => {
        const createdAt = new Date('2026-09-24T12:00:00Z');
        const entries = [
            snapshot('echo', '2026-09-24', 100, null, createdAt, 'snap-b'),
            snapshot('echo', '2026-09-24', 200, null, createdAt, 'snap-a'),
        ];
        const forward = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [account('echo')],
            entries,
        );
        const reversed = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [account('echo')],
            entries.toReversed(),
        );
        expect(forward[0]?.latestSnapshot?.id).toBe(
            reversed[0]?.latestSnapshot?.id,
        );
    });
});

describe('buildAccountListRows with the cushion and payout readiness boards (F-80, F-81)', () => {
    const asOf = '2026-09-24';

    function eligibleRow(accountId: string): PayoutReadinessEligibleRow {
        return {
            accountId,
            asOf,
            firmMinimumNotice: null,
            kind: PayoutReadinessRowKind.Eligible,
            liveTriggerCoverage: LiveTriggerCoverage.NotChecked,
            requestedAmountCents: usdCents(50_000),
            traderReceivesCents: usdCents(40_000),
        };
    }

    function blockedRow(
        accountId: string,
        overrides: Partial<PayoutReadinessBlockedRow>,
    ): PayoutReadinessBlockedRow {
        return {
            accountId,
            asOf,
            kind: PayoutReadinessRowKind.Blocked,
            pendingAmountCents: null,
            reason: {
                gate: PayoutGate.DayGateNotMet,
                kind: PayoutBlockReasonKind.Gate,
            },
            wait: null,
            ...overrides,
        };
    }

    const boards: AccountListBoards = {
        cushion: {
            rows: [cushionRow('alpha', 12_345), cushionRow('bravo', null)],
            unavailable: [],
        },
        readiness: {
            notApplicable: [
                {
                    accountId: 'delta',
                    notApplicable: {
                        kind: PayoutReadinessNotApplicableKind.NotFunded,
                    },
                },
            ],
            rows: [
                eligibleRow('alpha'),
                blockedRow('bravo', {
                    wait: {
                        basis: PayoutWaitBasis.QualifyingDays,
                        daysStillNeeded: 3,
                    },
                }),
                blockedRow('charlie', {
                    wait: { basis: PayoutWaitBasis.NoClosedForm },
                }),
            ],
        },
    };

    const rows = buildAccountListRows(
        ACCOUNT_DETAIL_TEXT,
        ACCOUNTS_TEXT,
        ACCOUNTS,
        SNAPSHOTS,
        boards,
    );
    const byId = new Map(rows.map((row) => [row.account.id, row]));

    it('takes the cushion from the board, not from the dashboard floor on the latest snapshot', () => {
        expect(byId.get('alpha')?.cushionCents).toBe(12_345);
        expect(byId.get('bravo')?.cushionCents).toBeNull();
        expect(byId.get('charlie')?.cushionCents).toBeNull();
        expect(byId.get('delta')?.cushionCents).toBeNull();
    });

    it('ranks readiness in tiers: eligible, waiting with an estimate, then blocked with none', () => {
        expect(byId.get('alpha')?.readiness).toBe(PayoutReadinessTier.Eligible);
        expect(byId.get('bravo')?.readiness).toBe(PayoutReadinessTier.Waiting);
        expect(byId.get('charlie')?.readiness).toBe(
            PayoutReadinessTier.Blocked,
        );
        expect(byId.get('delta')?.readiness).toBeNull();
    });

    it('identifies the readiness tiers by name, so reordering them cannot change a sort', () => {
        expect(
            Object.values(PayoutReadinessTier).toSorted((a, b) =>
                a.localeCompare(b),
            ),
        ).toEqual(['blocked', 'eligible', 'waiting']);
    });

    it('counts a pending payout request as waiting, since it resolves without more profit', () => {
        const pending: AccountListBoards = {
            ...boards,
            readiness: {
                notApplicable: [],
                rows: [
                    blockedRow('alpha', {
                        pendingAmountCents: usdCents(50_000),
                        reason: { kind: PayoutBlockReasonKind.PayoutPending },
                    }),
                ],
            },
        };
        const [first] = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            ACCOUNTS,
            SNAPSHOTS,
            pending,
        );
        expect(first?.readiness).toBe(PayoutReadinessTier.Waiting);
    });

    it('sorts by readiness with the most ready first and unranked rows last', () => {
        expect(
            ids(
                sortAccountRows(ACCOUNT_DETAIL_TEXT.format, rows, {
                    direction: SortDirection.Ascending,
                    key: AccountSortKey.Readiness,
                }),
            ),
        ).toEqual(['alpha', 'bravo', 'charlie', 'delta']);
        expect(
            ids(
                sortAccountRows(ACCOUNT_DETAIL_TEXT.format, rows, {
                    direction: SortDirection.Descending,
                    key: AccountSortKey.Readiness,
                }),
            ),
        ).toEqual(['charlie', 'bravo', 'alpha', 'delta']);
    });

    it('sorts by the board cushion, unknown cushions last', () => {
        expect(
            ids(
                sortAccountRows(ACCOUNT_DETAIL_TEXT.format, rows, {
                    direction: SortDirection.Ascending,
                    key: AccountSortKey.Cushion,
                }),
            ),
        ).toEqual(['alpha', 'bravo', 'charlie', 'delta']);
    });

    it('has no readiness while no boards are given', () => {
        const without = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            ACCOUNTS,
            SNAPSHOTS,
        );
        expect(
            without.find((row) => row.account.id === 'alpha')?.readiness,
        ).toBeNull();
    });
});

describe('expected value ordering (F-V18, PT-68)', () => {
    const accounts = [
        account('low', { label: 'Low' }),
        account('high', { label: 'High' }),
        account('unvalued', { label: 'Unvalued' }),
        account('mid-eligible', { label: 'Mid eligible' }),
        account('mid-waiting', { label: 'Mid waiting' }),
        account('mid-blocked', { label: 'Mid blocked' }),
        account('mid-unranked', { label: 'Mid unranked' }),
    ];
    const values = new Map<string, null | number>([
        ['high', 4000],
        ['low', 100],
        ['mid-blocked', 900],
        ['mid-eligible', 900],
        ['mid-unranked', 900],
        ['mid-waiting', 900],
        ['unvalued', null],
    ]);
    const tiers: Readonly<Record<string, PayoutReadinessTier>> = {
        'mid-blocked': PayoutReadinessTier.Blocked,
        'mid-eligible': PayoutReadinessTier.Eligible,
        'mid-waiting': PayoutReadinessTier.Waiting,
    };
    const rows = buildAccountListRows(
        ACCOUNT_DETAIL_TEXT,
        ACCOUNTS_TEXT,
        accounts,
        [],
        null,
        values,
    ).map((row) => ({ ...row, readiness: tiers[row.account.id] ?? null }));

    it('carries the credit-free expected value on each row, null when none is known', () => {
        const byId = new Map(rows.map((row) => [row.account.id, row]));
        expect(byId.get('high')?.expectedValueDollars).toBe(4000);
        expect(byId.get('unvalued')?.expectedValueDollars).toBeNull();
        const without = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            accounts,
            [],
        );
        expect(without.every((row) => row.expectedValueDollars === null)).toBe(
            true,
        );
    });

    it('orders by expected value, highest first, with unvalued accounts last', () => {
        expect(
            ids(
                sortAccountRows(ACCOUNT_DETAIL_TEXT.format, rows, {
                    direction: SortDirection.Descending,
                    key: AccountSortKey.ExpectedValue,
                }),
            ),
        ).toEqual([
            'high',
            'mid-eligible',
            'mid-waiting',
            'mid-blocked',
            'mid-unranked',
            'low',
            'unvalued',
        ]);
    });

    it('breaks a tie on expected value by readiness, most ready first, in both directions', () => {
        const ascending = ids(
            sortAccountRows(ACCOUNT_DETAIL_TEXT.format, rows, {
                direction: SortDirection.Ascending,
                key: AccountSortKey.ExpectedValue,
            }),
        );
        expect(ascending).toEqual([
            'low',
            'mid-eligible',
            'mid-waiting',
            'mid-blocked',
            'mid-unranked',
            'high',
            'unvalued',
        ]);
    });

    it('breaks a remaining tie by label', () => {
        const tied = buildAccountListRows(
            ACCOUNT_DETAIL_TEXT,
            ACCOUNTS_TEXT,
            [
                account('b', { label: 'Bravo' }),
                account('a', { label: 'alpha' }),
            ],
            [],
            null,
            new Map([
                ['a', 50],
                ['b', 50],
            ]),
        );
        expect(
            ids(
                sortAccountRows(ACCOUNT_DETAIL_TEXT.format, tied, {
                    direction: SortDirection.Descending,
                    key: AccountSortKey.ExpectedValue,
                }),
            ),
        ).toEqual(['a', 'b']);
    });

    it('lists accounts by expected value, highest first, by default', () => {
        expect(DEFAULT_ACCOUNT_LIST_SORT).toEqual({
            direction: SortDirection.Descending,
            key: AccountSortKey.ExpectedValue,
        });
        expect(
            ids(
                sortAccountRows(
                    ACCOUNT_DETAIL_TEXT.format,
                    rows,
                    DEFAULT_ACCOUNT_LIST_SORT,
                ),
            )[0],
        ).toBe('high');
    });

    it('does not mutate its input', () => {
        const before = ids(rows);
        sortAccountRows(ACCOUNT_DETAIL_TEXT.format, rows, {
            direction: SortDirection.Descending,
            key: AccountSortKey.ExpectedValue,
        });
        expect(ids(rows)).toEqual(before);
    });
});

function portfolioAlert(
    accountIds: readonly string[],
    message: string,
    kind = AlertKind.LargeDayLoss,
) {
    return {
        disclosures: [],
        kind,
        message: accountsMessage('alerts.planRulesChanged', {
            account: message,
        }),
        severity: AlertSeverity.Warning,
        subject: { accountIds, kind: AlertSubjectKind.Portfolio },
    } as const;
}

describe('alertSubjectView keys for portfolio alerts (PT-69b)', () => {
    it('gives two same-kind portfolio alerts over different accounts distinct keys', () => {
        const first = portfolioAlert(['alpha', 'bravo'], 'one');
        const second = portfolioAlert(['charlie'], 'one');
        expect(alertSubjectView(ACCOUNTS_TEXT, first).key).not.toBe(
            alertSubjectView(ACCOUNTS_TEXT, second).key,
        );
    });

    it('gives two same-kind portfolio alerts over the same accounts distinct keys when their messages differ', () => {
        const first = portfolioAlert(['alpha', 'bravo'], 'by count');
        const second = portfolioAlert(['alpha', 'bravo'], 'by share');
        expect(alertSubjectView(ACCOUNTS_TEXT, first).key).not.toBe(
            alertSubjectView(ACCOUNTS_TEXT, second).key,
        );
    });

    it('keeps a portfolio key stable when the same accounts are listed in another order', () => {
        const first = portfolioAlert(['alpha', 'bravo'], 'same');
        const second = portfolioAlert(['bravo', 'alpha'], 'same');
        expect(alertSubjectView(ACCOUNTS_TEXT, first).key).toBe(
            alertSubjectView(ACCOUNTS_TEXT, second).key,
        );
    });

    it('gives portfolio alerts of different kinds distinct keys and keeps the Portfolio label', () => {
        const first = portfolioAlert(['alpha'], 'same');
        const second = portfolioAlert(
            ['alpha'],
            'same',
            AlertKind.ConcentratedFirmProfit,
        );
        expect(alertSubjectView(ACCOUNTS_TEXT, first).key).not.toBe(
            alertSubjectView(ACCOUNTS_TEXT, second).key,
        );
        expect(alertSubjectView(ACCOUNTS_TEXT, first).label).toBe('Portfolio');
    });
});

describe('buildAccountListRows explains each missing cushion', () => {
    const asOf = '2026-09-24';
    const NO_FLOOR =
        'The latest snapshot has no drawdown floor from the firm dashboard, so the cushion cannot be computed.';

    it('gives the account state reason from the cushion board, not a missing dashboard floor, once the boards are in', () => {
        const reasons = reasonsOf(
            [
                account('peak'),
                account('ledger'),
                account('archived', { archivedAt: new Date('2026-09-20') }),
                account('ranked'),
                account('unfloored'),
                account('paid-out'),
            ],
            [
                'peak',
                'ledger',
                'archived',
                'ranked',
                'unfloored',
                'paid-out',
            ].map((id) => snapshot(id, asOf, 5_200_000, 5_000_000)),
            {
                cushion: {
                    rows: [
                        {
                            accountId: 'ranked',
                            asOf,
                            cushionCents: usdCents(200_000),
                            floorCents: usdCents(5_000_000),
                            pendingPayouts: 0,
                            rank: 1,
                            ratio: {
                                basis: CushionRatioBasis.Funded,
                                basisAmount: 250,
                                cushion: 2000,
                                floor: 50_000,
                                ratio: 8,
                            },
                        },
                        {
                            accountId: 'unfloored',
                            asOf,
                            cushionCents: null,
                            floorCents: null,
                            pendingPayouts: 0,
                            rank: 1,
                            ratio: {
                                basis: CushionRatioBasis.Live,
                                basisAmount: null,
                                cushion: null,
                                floor: null,
                                ratio: null,
                            },
                        },
                        {
                            accountId: 'paid-out',
                            asOf,
                            cushionCents: null,
                            floorCents: null,
                            pendingPayouts: 600,
                            rank: 2,
                            ratio: {
                                basis: CushionRatioBasis.Live,
                                basisAmount: null,
                                cushion: null,
                                floor: null,
                                ratio: null,
                            },
                        },
                    ],
                    unavailable: [
                        {
                            accountId: 'peak',
                            reason: {
                                kind: AccountStateUnavailableKind.ReconstructionError,
                                reason: ReconstructionErrorReason.EodPeakRequired,
                            },
                        },
                        {
                            accountId: 'ledger',
                            reason: {
                                kind: AccountStateUnavailableKind.LedgerOnly,
                            },
                        },
                    ],
                },
                readiness: { notApplicable: [], rows: [] },
            },
        );
        expect(reasons.get('paid-out')).toContain(
            'Enter a new snapshot to see the cushion',
        );
        expect(reasons.get('peak')).toBe(
            'Its EOD-trailing drawdown needs the highest EOD balance on the snapshot.',
        );
        expect(reasons.get('ledger')).toBe(
            'It is a ledger-only account with no state to reconstruct.',
        );
        expect(reasons.get('archived')).toBe(
            'An archived account is not reconstructed, so its cushion is not computed.',
        );
        expect(reasons.get('ranked')).toBeNull();
        expect(reasons.get('unfloored')).toBe(NO_FLOOR);
    });

    it('says the cushion is still loading for every snapshot while no boards are given', () => {
        const reasons = reasonsOf(
            [account('floored'), account('unfloored'), account('empty')],
            [
                snapshot('floored', asOf, 5_200_000, 5_000_000),
                snapshot('unfloored', asOf, 5_200_000, null),
            ],
            null,
        );
        for (const id of ['floored', 'unfloored']) {
            expect(reasons.get(id)).toContain('once your payouts');
        }
        expect(reasons.get('empty')).toBeNull();
    });
});
