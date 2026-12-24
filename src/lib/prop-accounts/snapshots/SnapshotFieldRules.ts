import { type MessageKey } from '~/lib/i18n/Translator';
import { AccountStage, type AccountsText } from '~/lib/prop-accounts/core';
import { DrawdownKind, type Plan, TradingPhase } from '~/lib/prop-calculator';

export enum SnapshotField {
    AsOf = 'asOf',
    Balance = 'balanceCents',
    BalanceAtLastPayout = 'balanceAtLastPayoutCents',
    CumulativePayout = 'cumulativePayoutCents',
    CycleBestDayProfit = 'cycleBestDayProfitCents',
    DashboardFloor = 'dashboardFloorCents',
    EvalBestDayProfit = 'evalBestDayProfitCents',
    FloorAtLastPayout = 'floorAtLastPayoutCents',
    HighestEodBalance = 'highestEodBalanceCents',
    HighestIntradayBalance = 'highestIntradayBalanceCents',
    LastPayoutOn = 'lastPayoutOn',
    LastTradedOn = 'lastTradedOn',
    PayoutsTaken = 'payoutsTaken',
    QualifyingDaysSinceLastPayout = 'qualifyingDaysSinceLastPayout',
    TradingDays = 'tradingDays',
}

export enum SnapshotFieldRequirement {
    Hidden = 'hidden',
    OneOf = 'one-of',
    Optional = 'optional',
    Required = 'required',
}

export enum SnapshotInputKind {
    Count = 'count',
    Date = 'date',
    Money = 'money',
}

export interface MissingSnapshotField {
    readonly alternative: null | SnapshotField;
    readonly field: SnapshotField;
}

export interface SnapshotFieldRule {
    readonly alternative: null | SnapshotField;
    readonly field: SnapshotField;
    readonly hint: null | SnapshotHint;
    readonly input: SnapshotInputKind;
    readonly requirement: SnapshotFieldRequirement;
}

export type SnapshotHint = MessageKey<'propAccounts.snapshotHint'>;

interface PeakRequirements {
    readonly [SnapshotField.DashboardFloor]: Requirement;
    readonly [SnapshotField.HighestEodBalance]: Requirement;
    readonly [SnapshotField.HighestIntradayBalance]: Requirement;
}

interface Requirement {
    readonly alternative: null | SnapshotField;
    readonly requirement: SnapshotFieldRequirement;
}

const FIELD_ENTRY: Readonly<
    Record<SnapshotField, Pick<SnapshotFieldRule, 'hint' | 'input'>>
> = {
    [SnapshotField.AsOf]: { hint: null, input: SnapshotInputKind.Date },
    [SnapshotField.Balance]: {
        hint: 'balanceCents',
        input: SnapshotInputKind.Money,
    },
    [SnapshotField.BalanceAtLastPayout]: {
        hint: null,
        input: SnapshotInputKind.Money,
    },
    [SnapshotField.CumulativePayout]: {
        hint: 'cumulativePayoutCents',
        input: SnapshotInputKind.Money,
    },
    [SnapshotField.CycleBestDayProfit]: {
        hint: 'cycleBestDayProfitCents',
        input: SnapshotInputKind.Money,
    },
    [SnapshotField.DashboardFloor]: {
        hint: 'dashboardFloorCents',
        input: SnapshotInputKind.Money,
    },
    [SnapshotField.EvalBestDayProfit]: {
        hint: 'evalBestDayProfitCents',
        input: SnapshotInputKind.Money,
    },
    [SnapshotField.FloorAtLastPayout]: {
        hint: 'floorAtLastPayoutCents',
        input: SnapshotInputKind.Money,
    },
    [SnapshotField.HighestEodBalance]: {
        hint: 'highestEodBalanceCents',
        input: SnapshotInputKind.Money,
    },
    [SnapshotField.HighestIntradayBalance]: {
        hint: 'highestIntradayBalanceCents',
        input: SnapshotInputKind.Money,
    },
    [SnapshotField.LastPayoutOn]: { hint: null, input: SnapshotInputKind.Date },
    [SnapshotField.LastTradedOn]: { hint: null, input: SnapshotInputKind.Date },
    [SnapshotField.PayoutsTaken]: {
        hint: null,
        input: SnapshotInputKind.Count,
    },
    [SnapshotField.QualifyingDaysSinceLastPayout]: {
        hint: null,
        input: SnapshotInputKind.Count,
    },
    [SnapshotField.TradingDays]: { hint: null, input: SnapshotInputKind.Count },
};

const HIDDEN: Requirement = {
    alternative: null,
    requirement: SnapshotFieldRequirement.Hidden,
};
const OPTIONAL: Requirement = {
    alternative: null,
    requirement: SnapshotFieldRequirement.Optional,
};
const REQUIRED: Requirement = {
    alternative: null,
    requirement: SnapshotFieldRequirement.Required,
};

export function missingSnapshotFields(
    rules: readonly SnapshotFieldRule[],
    isFilled: (field: SnapshotField) => boolean,
): readonly MissingSnapshotField[] {
    return rules.flatMap((rule) => {
        if (isFilled(rule.field)) return [];
        const missing = missingFieldOf(rule, isFilled);
        return missing === null ? [] : [missing];
    });
}

export function snapshotFieldLabel(
    text: AccountsText,
    field: SnapshotField,
): string {
    return text.t(`snapshotField.${field}`);
}

export function snapshotFieldRules(
    plan: Plan,
    stage: AccountStage,
): readonly SnapshotFieldRule[] {
    const peaks = peakRequirements(stageDrawdownKind(plan, stage));
    return Object.values(SnapshotField).map((field) => ({
        ...FIELD_ENTRY[field],
        ...requirementFor(field, stage, peaks),
        field,
    }));
}

function missingFieldOf(
    rule: SnapshotFieldRule,
    isFilled: (field: SnapshotField) => boolean,
): MissingSnapshotField | null {
    switch (rule.requirement) {
        case SnapshotFieldRequirement.Hidden:
        case SnapshotFieldRequirement.Optional: {
            return null;
        }
        case SnapshotFieldRequirement.OneOf: {
            return rule.alternative === null || isFilled(rule.alternative)
                ? null
                : { alternative: rule.alternative, field: rule.field };
        }
        case SnapshotFieldRequirement.Required: {
            return { alternative: null, field: rule.field };
        }
    }
}

function oneOf(alternative: SnapshotField): Requirement {
    return { alternative, requirement: SnapshotFieldRequirement.OneOf };
}

function peakRequirements(kind: DrawdownKind | null): PeakRequirements {
    if (kind === null) {
        return {
            [SnapshotField.DashboardFloor]: OPTIONAL,
            [SnapshotField.HighestEodBalance]: OPTIONAL,
            [SnapshotField.HighestIntradayBalance]: OPTIONAL,
        };
    }
    switch (kind) {
        case DrawdownKind.EodTrailing:
        case DrawdownKind.Static: {
            return {
                [SnapshotField.DashboardFloor]: OPTIONAL,
                [SnapshotField.HighestEodBalance]: REQUIRED,
                [SnapshotField.HighestIntradayBalance]: HIDDEN,
            };
        }
        case DrawdownKind.IntradayTrailing: {
            return {
                [SnapshotField.DashboardFloor]: oneOf(
                    SnapshotField.HighestIntradayBalance,
                ),
                [SnapshotField.HighestEodBalance]: REQUIRED,
                [SnapshotField.HighestIntradayBalance]: oneOf(
                    SnapshotField.DashboardFloor,
                ),
            };
        }
    }
}

function requirementFor(
    field: SnapshotField,
    stage: AccountStage,
    peaks: PeakRequirements,
): Requirement {
    switch (field) {
        case SnapshotField.AsOf:
        case SnapshotField.Balance:
        case SnapshotField.TradingDays: {
            return REQUIRED;
        }
        case SnapshotField.BalanceAtLastPayout:
        case SnapshotField.CumulativePayout:
        case SnapshotField.CycleBestDayProfit:
        case SnapshotField.FloorAtLastPayout:
        case SnapshotField.LastPayoutOn:
        case SnapshotField.QualifyingDaysSinceLastPayout: {
            return stage === AccountStage.Funded ? OPTIONAL : HIDDEN;
        }
        case SnapshotField.DashboardFloor:
        case SnapshotField.HighestEodBalance:
        case SnapshotField.HighestIntradayBalance: {
            return peaks[field];
        }
        case SnapshotField.EvalBestDayProfit: {
            return stage === AccountStage.Eval ? OPTIONAL : HIDDEN;
        }
        case SnapshotField.LastTradedOn: {
            return OPTIONAL;
        }
        case SnapshotField.PayoutsTaken: {
            return stage === AccountStage.Eval ? HIDDEN : REQUIRED;
        }
    }
}

function stageDrawdownKind(
    plan: Plan,
    stage: AccountStage,
): DrawdownKind | null {
    switch (stage) {
        case AccountStage.Eval: {
            return plan.drawdownFor(TradingPhase.Eval).kind;
        }
        case AccountStage.Funded: {
            return plan.drawdownFor(TradingPhase.Funded).kind;
        }
        case AccountStage.Live: {
            return null;
        }
    }
}
