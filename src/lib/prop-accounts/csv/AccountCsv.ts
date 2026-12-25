import { type z } from 'zod';

import type { PropAccountRow, PropRoundRow } from '~/server/db/schemas/prop';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    AccountStage,
    AccountTracking,
    DashboardBalanceConvention,
    type ExternalFirmName,
    liveStartEntryIssues,
    type PersonalRules,
    PlanKeyResolutionKind,
    PlanOptIn,
    planOptInField,
    resolvePlanKey,
    type UsdCents,
    writtenPlanNames,
} from '~/lib/prop-accounts/core';
import {
    findFirm,
    type FirmId,
    LISTED_FIRM_IDS,
    type Plan,
    type PlanOptIns,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';
import {
    ACCOUNT_CREATE_CROSS_FIELD_SCHEMAS,
    accountCreateSchema,
    MAX_IMPORT_ROWS,
} from '~/lib/schemas/propAccounts';

import {
    appendCsvIssues,
    buildCsvPreview,
    comparableName,
    type CsvChoiceNames,
    type CsvIssue,
    CsvIssueKind,
    type CsvPreview,
    type CsvRowReader,
    CsvTableKind,
    parseCsvTable,
    type SchemaPathColumns,
} from './CsvParse';

export enum AccountCsvColumn {
    AccountSize = 'accountSize',
    DailyLossLimit = 'dailyLossLimit',
    DailyProfitCap = 'dailyProfitCap',
    DashboardConvention = 'dashboardConvention',
    ExternalAlias = 'externalAlias',
    Firm = 'firm',
    FirstFundedTradeOn = 'firstFundedTradeOn',
    FundedOn = 'fundedOn',
    FundedReset = 'fundedReset',
    Label = 'label',
    LiveStartBalance = 'liveStartBalance',
    MaxRiskPerTrade = 'maxRiskPerTrade',
    MaxTradesPerDay = 'maxTradesPerDay',
    Notes = 'notes',
    OneTimeEarlyWithdrawal = 'oneTimeEarlyWithdrawal',
    PayoutRequestOverride = 'payoutRequestOverride',
    Plan = 'plan',
    PurchasedOn = 'purchasedOn',
    RetainedCushion = 'retainedCushion',
    Round = 'round',
    Stage = 'stage',
    Tags = 'tags',
    Tracking = 'tracking',
}

export type AccountCsvPreview = CsvPreview<AccountCsvColumn, AccountImportRow>;

export type AccountImportRow = z.output<typeof accountCreateSchema>;

export type ExistingAccountLabel = Pick<PropAccountRow, 'archivedAt' | 'label'>;

export type ExistingRoundLabel = Pick<PropRoundRow, 'id' | 'label'>;

type PersonalMoneyRule = Exclude<keyof PersonalRules, 'maxTradesPerDay'>;

export const REQUIRED_ACCOUNT_CSV_COLUMNS: readonly AccountCsvColumn[] = [
    AccountCsvColumn.Label,
    AccountCsvColumn.Firm,
    AccountCsvColumn.Plan,
    AccountCsvColumn.AccountSize,
    AccountCsvColumn.Stage,
    AccountCsvColumn.PurchasedOn,
];

const FIRM_NAMES: CsvChoiceNames<FirmId> = Object.fromEntries(
    LISTED_FIRM_IDS.map((firmId) => [
        firmId,
        [findFirm(firmId)?.displayName ?? firmId],
    ]),
);

const STAGE_NAMES: CsvChoiceNames<AccountStage> = {
    [AccountStage.Eval]: ['Eval', 'Evaluation', 'Evaluatie'],
    [AccountStage.Funded]: ['Funded'],
    [AccountStage.Live]: ['Live'],
};

const OPT_IN_COLUMNS: Readonly<Record<PlanOptIn, AccountCsvColumn>> = {
    [PlanOptIn.FundedReset]: AccountCsvColumn.FundedReset,
    [PlanOptIn.OneTimeEarlyWithdrawal]: AccountCsvColumn.OneTimeEarlyWithdrawal,
};

const PERSONAL_MONEY_COLUMNS: Readonly<
    Record<PersonalMoneyRule, AccountCsvColumn>
> = {
    dailyLossLimitCents: AccountCsvColumn.DailyLossLimit,
    dailyProfitCapCents: AccountCsvColumn.DailyProfitCap,
    maxRiskPerTradeCents: AccountCsvColumn.MaxRiskPerTrade,
    payoutRequestOverrideCents: AccountCsvColumn.PayoutRequestOverride,
    retainedCushionCents: AccountCsvColumn.RetainedCushion,
};

const PERSONAL_MONEY_RULES = Object.keys(
    PERSONAL_MONEY_COLUMNS,
) as PersonalMoneyRule[];

export const ACCOUNT_CSV_COLUMNS: readonly AccountCsvColumn[] = [
    ...REQUIRED_ACCOUNT_CSV_COLUMNS,
    AccountCsvColumn.Tracking,
    AccountCsvColumn.FundedOn,
    AccountCsvColumn.FirstFundedTradeOn,
    ...Object.values(PlanOptIn).map((optIn) => OPT_IN_COLUMNS[optIn]),
    AccountCsvColumn.DashboardConvention,
    AccountCsvColumn.LiveStartBalance,
    AccountCsvColumn.ExternalAlias,
    AccountCsvColumn.Tags,
    AccountCsvColumn.Notes,
    AccountCsvColumn.MaxTradesPerDay,
    ...PERSONAL_MONEY_RULES.map((rule) => PERSONAL_MONEY_COLUMNS[rule]),
    AccountCsvColumn.Round,
];

const SCHEMA_PATH_COLUMNS: SchemaPathColumns<AccountCsvColumn> = [
    [AccountCsvColumn.AccountSize, ['accountSize']],
    [AccountCsvColumn.DashboardConvention, ['dashboardConvention']],
    [AccountCsvColumn.ExternalAlias, ['externalAlias']],
    [AccountCsvColumn.Firm, ['firmId']],
    [AccountCsvColumn.Firm, ['externalFirmId']],
    [AccountCsvColumn.FirstFundedTradeOn, ['firstFundedTradeOn']],
    [AccountCsvColumn.FundedOn, ['fundedOn']],
    [AccountCsvColumn.Label, ['label']],
    [AccountCsvColumn.LiveStartBalance, ['liveStartBalanceCents']],
    [AccountCsvColumn.MaxTradesPerDay, ['personalRules', 'maxTradesPerDay']],
    [AccountCsvColumn.Notes, ['notes']],
    [AccountCsvColumn.Plan, ['planSerial']],
    [AccountCsvColumn.Plan, ['planLabel']],
    [AccountCsvColumn.PurchasedOn, ['purchasedOn']],
    [AccountCsvColumn.Round, ['roundId']],
    [AccountCsvColumn.Stage, ['stage']],
    [AccountCsvColumn.Tags, ['tags']],
    [AccountCsvColumn.Tracking, ['tracking']],
    ...Object.values(PlanOptIn).map(
        (optIn) =>
            [OPT_IN_COLUMNS[optIn], ['optIns', planOptInField(optIn)]] as const,
    ),
    ...PERSONAL_MONEY_RULES.map(
        (rule) =>
            [PERSONAL_MONEY_COLUMNS[rule], ['personalRules', rule]] as const,
    ),
];

export function previewAccountCsv(
    text: string,
    existing: readonly ExistingAccountLabel[],
    externalFirms: readonly ExternalFirmName[] = [],
    rounds: readonly ExistingRoundLabel[] = [],
): AccountCsvPreview {
    const preview = buildCsvPreview(
        parseCsvTable(
            text,
            {
                all: ACCOUNT_CSV_COLUMNS,
                required: REQUIRED_ACCOUNT_CSV_COLUMNS,
            },
            MAX_IMPORT_ROWS,
        ),
        (reader) => readAccountRow(reader, externalFirms, rounds),
        REQUIRED_ACCOUNT_CSV_COLUMNS,
    );
    return appendCsvIssues(preview, [
        ...labelIssues(preview, existing),
        ...liveStartIssues(preview),
    ]);
}

function flagLedgerOnlyOptIns(reader: CsvRowReader<AccountCsvColumn>): void {
    for (const optIn of Object.values(PlanOptIn)) {
        if (reader.flag(OPT_IN_COLUMNS[optIn]) === true) {
            reader.addIssue(
                OPT_IN_COLUMNS[optIn],
                CsvIssueKind.Cell,
                errorText('propAccounts.csv.ledgerOnlyOptIn'),
            );
        }
    }
}

function labelIssues(
    preview: AccountCsvPreview,
    existing: readonly ExistingAccountLabel[],
): readonly CsvIssue[] {
    if (preview.kind === CsvTableKind.Failed) return [];
    const activeLabels = new Set(
        existing
            .filter((account) => account.archivedAt === null)
            .map((account) => account.label),
    );
    const firstRowOfLabel = new Map<string, number>();
    const issues: CsvIssue[] = [];
    for (const row of preview.rows) {
        const label = row.cells.get(AccountCsvColumn.Label)?.trim() ?? '';
        if (label === '') continue;
        const firstRow = firstRowOfLabel.get(label);
        const message = activeLabels.has(label)
            ? errorText('propAccounts.csv.accountLabelTaken', { label })
            : firstRow === undefined
              ? null
              : errorText('propAccounts.csv.labelRepeated', {
                    label,
                    row: String(firstRow),
                });
        if (firstRow === undefined) firstRowOfLabel.set(label, row.rowNumber);
        if (message === null) continue;
        issues.push({
            column: AccountCsvColumn.Label,
            kind: CsvIssueKind.Batch,
            message,
            rowNumber: row.rowNumber,
        });
    }
    return issues;
}

function liveStartIssues(preview: AccountCsvPreview): readonly CsvIssue[] {
    if (preview.kind === CsvTableKind.Failed) return [];
    return preview.rows.flatMap(({ rowNumber, value }) => {
        if (value?.tracking !== AccountTracking.Modeled) return [];
        const resolution = resolvePlanKey({ ...value, readIssues: [] });
        if (resolution.kind === PlanKeyResolutionKind.Unresolved) return [];
        return liveStartEntryIssues(
            resolution.plan,
            AccountStage.Live,
            value,
        ).map((issue) => ({
            column: AccountCsvColumn.LiveStartBalance,
            kind: CsvIssueKind.Plausibility,
            message: issue.message,
            rowNumber,
        }));
    });
}

function planWrittenAs(
    firm: TradingFirm,
    written: string,
    accountSize: number | undefined,
): Plan | undefined {
    const wanted = comparableName(written);
    return (
        firm.plans.find(
            (plan) => comparableName(serializePlanId(plan.id)) === wanted,
        ) ??
        firm.plans.find(
            (plan) =>
                (accountSize === undefined ||
                    plan.id.accountSize === accountSize) &&
                writtenPlanNames(plan.label).some(
                    (name) => comparableName(name) === wanted,
                ),
        )
    );
}

function readAccountRow(
    reader: CsvRowReader<AccountCsvColumn>,
    externalFirms: readonly ExternalFirmName[],
    rounds: readonly ExistingRoundLabel[],
): AccountImportRow | undefined {
    const tracking =
        reader.choice(
            AccountCsvColumn.Tracking,
            Object.values(AccountTracking),
        ) ?? AccountTracking.Modeled;
    const label = reader.text(AccountCsvColumn.Label);
    const accountSize = reader.count(AccountCsvColumn.AccountSize);
    const plan =
        tracking === AccountTracking.Modeled
            ? readModeledPlan(reader, accountSize)
            : {
                  ...readLedgerOnlyFirm(reader, externalFirms),
                  planLabel: reader.text(AccountCsvColumn.Plan),
              };
    const stage = reader.choice(
        AccountCsvColumn.Stage,
        Object.values(AccountStage),
        STAGE_NAMES,
    );
    const purchasedOn = reader.date(AccountCsvColumn.PurchasedOn);
    const fundedOn = reader.date(AccountCsvColumn.FundedOn);
    const firstFundedTradeOn = reader.date(AccountCsvColumn.FirstFundedTradeOn);
    if (tracking === AccountTracking.LedgerOnly) flagLedgerOnlyOptIns(reader);
    const dashboardConvention =
        reader.choice(
            AccountCsvColumn.DashboardConvention,
            Object.values(DashboardBalanceConvention),
        ) ?? DashboardBalanceConvention.Nominal;
    const liveStartBalanceCents = reader.money(
        AccountCsvColumn.LiveStartBalance,
    );
    const externalAlias = reader.text(AccountCsvColumn.ExternalAlias);
    const tags = reader.list(AccountCsvColumn.Tags);
    const notes = reader.text(AccountCsvColumn.Notes);
    const personalRules = readPersonalRules(reader);
    const roundId = readRound(reader, rounds);
    const candidate = {
        ...plan,
        accountSize,
        dashboardConvention,
        externalAlias,
        firstFundedTradeOn,
        fundedOn,
        label,
        liveStartBalanceCents,
        notes,
        personalRules,
        purchasedOn,
        roundId,
        stage,
        tags,
        tracking,
    };
    const parsed = accountCreateSchema.safeParse(candidate);
    if (parsed.success) return parsed.data;
    reader.addSchemaIssues(parsed.error.issues, SCHEMA_PATH_COLUMNS);
    const crossFieldSchemas = ACCOUNT_CREATE_CROSS_FIELD_SCHEMAS[tracking];
    for (const schema of crossFieldSchemas) {
        const part = schema.safeParse(candidate);
        if (!part.success) {
            reader.addSchemaIssues(part.error.issues, SCHEMA_PATH_COLUMNS);
        }
    }
    return undefined;
}

function readLedgerOnlyFirm(
    reader: CsvRowReader<AccountCsvColumn>,
    externalFirms: readonly ExternalFirmName[],
): { readonly externalFirmId?: string; readonly firmId?: FirmId } {
    const name = reader.text(AccountCsvColumn.Firm);
    if (name === undefined) return {};
    const lowered = name.toLowerCase();
    const wanted = comparableName(name);
    const listed = LISTED_FIRM_IDS.find((firmId) =>
        [firmId, ...(FIRM_NAMES[firmId] ?? [])].some(
            (known) => comparableName(known) === wanted,
        ),
    );
    if (listed !== undefined) return { firmId: listed };
    const own = externalFirms.find(
        (firm) => firm.name.toLowerCase() === lowered,
    );
    if (own !== undefined) return { externalFirmId: own.id };
    reader.addIssue(
        AccountCsvColumn.Firm,
        CsvIssueKind.Cell,
        errorText('propAccounts.csv.firmUnknown', { name }),
    );
    return {};
}

function readModeledPlan(
    reader: CsvRowReader<AccountCsvColumn>,
    accountSize: number | undefined,
) {
    const firmId = reader.choice(
        AccountCsvColumn.Firm,
        LISTED_FIRM_IDS,
        FIRM_NAMES,
    );
    const written = reader.text(AccountCsvColumn.Plan);
    const firm = firmId === undefined ? undefined : findFirm(firmId);
    const plan =
        firm === undefined || written === undefined
            ? undefined
            : planWrittenAs(firm, written, accountSize);
    if (firm !== undefined && written !== undefined && plan === undefined) {
        reader.addIssue(
            AccountCsvColumn.Plan,
            CsvIssueKind.Cell,
            errorText('propAccounts.csv.planUnknown', {
                firm: firm.displayName,
                plan: written,
            }),
        );
    }
    return {
        firmId,
        optIns: readOptIns(reader),
        planSerial: plan === undefined ? written : serializePlanId(plan.id),
    };
}

function readOptIns(reader: CsvRowReader<AccountCsvColumn>): PlanOptIns {
    const optIns: Record<keyof PlanOptIns, boolean> = {
        takesFundedReset: false,
        takesOneTimeEarlyWithdrawal: false,
    };
    for (const optIn of Object.values(PlanOptIn)) {
        optIns[planOptInField(optIn)] =
            reader.flag(OPT_IN_COLUMNS[optIn]) ?? false;
    }
    return optIns;
}

function readPersonalRules(
    reader: CsvRowReader<AccountCsvColumn>,
): Partial<Record<keyof PersonalRules, number | UsdCents>> {
    const rules: Partial<Record<keyof PersonalRules, number | UsdCents>> = {};
    const maxTradesPerDay = reader.count(AccountCsvColumn.MaxTradesPerDay);
    if (maxTradesPerDay !== undefined) rules.maxTradesPerDay = maxTradesPerDay;
    for (const rule of PERSONAL_MONEY_RULES) {
        const cents = reader.money(PERSONAL_MONEY_COLUMNS[rule]);
        if (cents !== undefined) rules[rule] = cents;
    }
    return rules;
}

function readRound(
    reader: CsvRowReader<AccountCsvColumn>,
    rounds: readonly ExistingRoundLabel[],
): string | undefined {
    const label = reader.text(AccountCsvColumn.Round);
    if (label === undefined) return undefined;
    const lowered = label.toLowerCase();
    const matches = rounds.filter(
        (round) => round.label.toLowerCase() === lowered,
    );
    if (matches.length > 1) {
        reader.addIssue(
            AccountCsvColumn.Round,
            CsvIssueKind.Cell,
            errorText('propAccounts.csv.roundAmbiguous', { label }),
        );
        return undefined;
    }
    const [match] = matches;
    if (match !== undefined) return match.id;
    reader.addIssue(
        AccountCsvColumn.Round,
        CsvIssueKind.Cell,
        errorText('propAccounts.csv.roundUnknown', { label }),
    );
    return undefined;
}
