import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import { type TextContext } from '~/lib/i18n/Translator';
import { TypedNumberShape, TypedNumberUnit } from '~/lib/i18n/typedNumber';
import {
    EntryTextKind,
    type FirmKey,
    firmKeyId,
    FirmKeyKind,
    parseMoneyText,
    type PortfolioLedger,
    usdCents,
    usdCentsText,
    usdCentsToText,
} from '~/lib/prop-accounts';
import { firmRosterOf, type LiveTransferRate } from '~/lib/prop-accounts/firms';
import {
    DayStopRuleKind,
    findFirm,
    FirmId,
    LISTED_FIRM_IDS,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    EvalSizingMode,
    type FundedStopRule,
    HARD_RULE_2_MIN_RETAINED_CUSHION_CENTS,
    LadderFractionSource,
    ReviewWeekday,
    RiskDisplayUnit,
    RULEBOOK_SCHEMA_VERSION,
    type RulebookParameters,
    rulebookSchema,
    RuleSource,
} from '~/lib/prop-calculator/advisor';

export enum FieldKind {
    Count = 'count',
    Decimal = 'decimal',
    Fractions = 'fractions',
    Money = 'money',
    Percent = 'percent',
    Ratio = 'ratio',
}

export type ChoiceFieldName =
    | 'display.riskUnit'
    | 'eval.ladderFractionSource'
    | 'eval.mode'
    | 'funded.stopRule.kind'
    | 'review.weekday';

export interface FormIssue {
    readonly message: string;
    readonly path: readonly string[];
}

export type HazardFieldName =
    `liveTransfer.hazardPerPaidPayoutByFirm.${FirmId}`;

export interface MeasuredHazard {
    readonly movedLiveCount: number;
    readonly paidPayouts: number;
    readonly rate: number;
    readonly recordedAtLiveCount: number;
    readonly suggestedText: null | string;
}

export interface ModeledFirmRow<Row> {
    readonly firmId: FirmId;
    readonly row: Row;
}

export interface RulebookDraft {
    readonly candidate: unknown;
    readonly issues: readonly FormIssue[];
}

export type RulebookFieldName =
    | 'payout.allowBelowHardRule2'
    | ChoiceFieldName
    | HazardFieldName
    | TextFieldName;

export type RulebookFormValues = z.infer<typeof rulebookFormTextSchema>;

export type RulebookText = TextContext<'propAccountPages.rulebook'>;

export interface TextFieldCopy {
    readonly hint: string;
    readonly label: string;
}

export type TextFieldName =
    | 'alerts.dayLossBankrollFraction'
    | 'alerts.evalDaysRemainingWarning'
    | 'alerts.evalNearFloorDrawdownFraction'
    | 'alerts.firmProfitConcentrationCount'
    | 'alerts.firmProfitConcentrationShare'
    | 'alerts.fundedNearFloorRiskMultiple'
    | 'alerts.payoutReadyLossFraction'
    | 'alerts.payoutReadyRiskAboveRungCents'
    | 'bankroll.accountsPerSession'
    | 'bankroll.dailyAccountCapacity'
    | 'bankroll.defaultRoundBudgetCents'
    | 'bankroll.lossRiskThreshold'
    | 'bankroll.objectiveSwitchCents'
    | 'bankroll.roundGapDays'
    | 'bankroll.sessionHoursPerDay'
    | 'display.nextPayoutHighlightDays'
    | 'eval.generalDerivation.escalation'
    | 'eval.generalDerivation.firstRungFraction'
    | 'eval.maxRiskDailyCapMultiple'
    | 'eval.mffSearchFractions'
    | 'eval.roundingStepCents'
    | 'execution.maxTradesPerWindow'
    | 'funded.riskCents'
    | 'funded.stopRule.k'
    | 'funded.stopRule.targetCents'
    | 'funded.takeProfitCents'
    | 'funded.tradesPerDayMax'
    | 'live.cushionPercent.postLock'
    | 'live.cushionPercent.preLock'
    | 'payout.requestCents'
    | 'payout.retainedCushionCents'
    | 'plausibility.strongMaxExpectancyR'
    | 'plausibility.typicalMaxExpectancyR'
    | 'review.fundedStaleDays'
    | 'review.monthlyPayoutTargetCents'
    | 'review.targetMonthlyMultiple'
    | 'samples.minClosedRounds'
    | 'samples.minEndedAccounts'
    | 'samples.minEvalAttempts'
    | 'samples.minFundedAccounts'
    | 'samples.minTrades'
    | 'strategy.rr'
    | 'strategy.tradesPerDayMax'
    | 'strategy.winrate';

export interface TextFieldSpec {
    readonly isOptional: boolean;
    readonly kind: FieldKind;
    readonly read: (values: RulebookFormValues) => string;
    readonly source: null | RuleSource;
}

export type TextParse =
    | { readonly message: string; readonly ok: false }
    | { readonly ok: true; readonly value: number | readonly number[] };

const PERCENT = 100;
const PERCENT_PRECISION = 12;

const evalFormTextSchema = z.object({
    generalDerivation: z.object({
        escalation: z.string(),
        firstRungFraction: z.string(),
    }),
    ladderFractionSource: z.enum(LadderFractionSource),
    maxRiskDailyCapMultiple: z.string(),
    mffSearchFractions: z.string(),
    mode: z.enum(EvalSizingMode),
    roundingStepCents: z.string(),
});

const fundedFormTextSchema = z.object({
    riskCents: z.string(),
    stopRule: z.object({
        k: z.string(),
        kind: z.enum(DayStopRuleKind),
        targetCents: z.string(),
    }),
    takeProfitCents: z.string(),
    tradesPerDayMax: z.string(),
});

const liveFormTextSchema = z.object({
    cushionPercent: z.object({ postLock: z.string(), preLock: z.string() }),
});

const bankrollFormTextSchema = z.object({
    accountsPerSession: z.string(),
    dailyAccountCapacity: z.string(),
    defaultRoundBudgetCents: z.string(),
    lossRiskThreshold: z.string(),
    objectiveSwitchCents: z.string(),
    roundGapDays: z.string(),
    sessionHoursPerDay: z.string(),
});

const FIRM_ID_TEXTS: readonly `${FirmId}`[] = LISTED_FIRM_IDS;

const hazardFormTextSchema = z.record(z.enum(FIRM_ID_TEXTS), z.string());

const rulebookFormTextSchema = z.object({
    alerts: z.object({
        dayLossBankrollFraction: z.string(),
        evalDaysRemainingWarning: z.string(),
        evalNearFloorDrawdownFraction: z.string(),
        firmProfitConcentrationCount: z.string(),
        firmProfitConcentrationShare: z.string(),
        fundedNearFloorRiskMultiple: z.string(),
        payoutReadyLossFraction: z.string(),
        payoutReadyRiskAboveRungCents: z.string(),
    }),
    bankroll: bankrollFormTextSchema,
    display: z.object({
        nextPayoutHighlightDays: z.string(),
        riskUnit: z.enum(RiskDisplayUnit),
    }),
    eval: evalFormTextSchema,
    execution: z.object({ maxTradesPerWindow: z.string() }),
    funded: fundedFormTextSchema,
    live: liveFormTextSchema,
    liveTransfer: z.object({
        hazardPerPaidPayoutByFirm: hazardFormTextSchema,
    }),
    payout: z.object({
        allowBelowHardRule2: z.boolean(),
        requestCents: z.string(),
        retainedCushionCents: z.string(),
    }),
    plausibility: z.object({
        strongMaxExpectancyR: z.string(),
        typicalMaxExpectancyR: z.string(),
    }),
    review: z.object({
        fundedStaleDays: z.string(),
        monthlyPayoutTargetCents: z.string(),
        targetMonthlyMultiple: z.string(),
        weekday: z.enum(ReviewWeekday),
    }),
    samples: z.object({
        minClosedRounds: z.string(),
        minEndedAccounts: z.string(),
        minEvalAttempts: z.string(),
        minFundedAccounts: z.string(),
        minTrades: z.string(),
    }),
    strategy: z.object({
        rr: z.string(),
        tradesPerDayMax: z.string(),
        winrate: z.string(),
    }),
});

export const TEXT_FIELDS: Readonly<Record<TextFieldName, TextFieldSpec>> = {
    'alerts.dayLossBankrollFraction': {
        isOptional: true,
        kind: FieldKind.Percent,
        read: (v) => v.alerts.dayLossBankrollFraction,
        source: null,
    },
    'alerts.evalDaysRemainingWarning': {
        isOptional: false,
        kind: FieldKind.Count,
        read: (v) => v.alerts.evalDaysRemainingWarning,
        source: null,
    },
    'alerts.evalNearFloorDrawdownFraction': {
        isOptional: false,
        kind: FieldKind.Percent,
        read: (v) => v.alerts.evalNearFloorDrawdownFraction,
        source: null,
    },
    'alerts.firmProfitConcentrationCount': {
        isOptional: true,
        kind: FieldKind.Count,
        read: (v) => v.alerts.firmProfitConcentrationCount,
        source: null,
    },
    'alerts.firmProfitConcentrationShare': {
        isOptional: true,
        kind: FieldKind.Percent,
        read: (v) => v.alerts.firmProfitConcentrationShare,
        source: null,
    },
    'alerts.fundedNearFloorRiskMultiple': {
        isOptional: false,
        kind: FieldKind.Decimal,
        read: (v) => v.alerts.fundedNearFloorRiskMultiple,
        source: null,
    },
    'alerts.payoutReadyLossFraction': {
        isOptional: true,
        kind: FieldKind.Percent,
        read: (v) => v.alerts.payoutReadyLossFraction,
        source: null,
    },
    'alerts.payoutReadyRiskAboveRungCents': {
        isOptional: true,
        kind: FieldKind.Money,
        read: (v) => v.alerts.payoutReadyRiskAboveRungCents,
        source: null,
    },
    'bankroll.accountsPerSession': {
        isOptional: true,
        kind: FieldKind.Count,
        read: (v) => v.bankroll.accountsPerSession,
        source: null,
    },
    'bankroll.dailyAccountCapacity': {
        isOptional: true,
        kind: FieldKind.Count,
        read: (v) => v.bankroll.dailyAccountCapacity,
        source: null,
    },
    'bankroll.defaultRoundBudgetCents': {
        isOptional: true,
        kind: FieldKind.Money,
        read: (v) => v.bankroll.defaultRoundBudgetCents,
        source: null,
    },
    'bankroll.lossRiskThreshold': {
        isOptional: true,
        kind: FieldKind.Percent,
        read: (v) => v.bankroll.lossRiskThreshold,
        source: null,
    },
    'bankroll.objectiveSwitchCents': {
        isOptional: true,
        kind: FieldKind.Money,
        read: (v) => v.bankroll.objectiveSwitchCents,
        source: null,
    },
    'bankroll.roundGapDays': {
        isOptional: false,
        kind: FieldKind.Count,
        read: (v) => v.bankroll.roundGapDays,
        source: null,
    },
    'bankroll.sessionHoursPerDay': {
        isOptional: true,
        kind: FieldKind.Decimal,
        read: (v) => v.bankroll.sessionHoursPerDay,
        source: null,
    },
    'display.nextPayoutHighlightDays': {
        isOptional: false,
        kind: FieldKind.Count,
        read: (v) => v.display.nextPayoutHighlightDays,
        source: null,
    },
    'eval.generalDerivation.escalation': {
        isOptional: false,
        kind: FieldKind.Decimal,
        read: (v) => v.eval.generalDerivation.escalation,
        source: RuleSource.GeneralDerivation,
    },
    'eval.generalDerivation.firstRungFraction': {
        isOptional: false,
        kind: FieldKind.Percent,
        read: (v) => v.eval.generalDerivation.firstRungFraction,
        source: RuleSource.GeneralDerivation,
    },
    'eval.maxRiskDailyCapMultiple': {
        isOptional: false,
        kind: FieldKind.Decimal,
        read: (v) => v.eval.maxRiskDailyCapMultiple,
        source: RuleSource.HardRule4,
    },
    'eval.mffSearchFractions': {
        isOptional: false,
        kind: FieldKind.Fractions,
        read: (v) => v.eval.mffSearchFractions,
        source: RuleSource.EvalLadder,
    },
    'eval.roundingStepCents': {
        isOptional: false,
        kind: FieldKind.Money,
        read: (v) => v.eval.roundingStepCents,
        source: RuleSource.GeneralDerivation,
    },
    'execution.maxTradesPerWindow': {
        isOptional: false,
        kind: FieldKind.Count,
        read: (v) => v.execution.maxTradesPerWindow,
        source: RuleSource.HardRule6,
    },
    'funded.riskCents': {
        isOptional: false,
        kind: FieldKind.Money,
        read: (v) => v.funded.riskCents,
        source: RuleSource.HardRule5,
    },
    'funded.stopRule.k': {
        isOptional: false,
        kind: FieldKind.Count,
        read: (v) => v.funded.stopRule.k,
        source: RuleSource.HisNumbers,
    },
    'funded.stopRule.targetCents': {
        isOptional: false,
        kind: FieldKind.Money,
        read: (v) => v.funded.stopRule.targetCents,
        source: RuleSource.HisNumbers,
    },
    'funded.takeProfitCents': {
        isOptional: false,
        kind: FieldKind.Money,
        read: (v) => v.funded.takeProfitCents,
        source: RuleSource.HardRule5,
    },
    'funded.tradesPerDayMax': {
        isOptional: false,
        kind: FieldKind.Count,
        read: (v) => v.funded.tradesPerDayMax,
        source: RuleSource.HisNumbers,
    },
    'live.cushionPercent.postLock': {
        isOptional: false,
        kind: FieldKind.Percent,
        read: (v) => v.live.cushionPercent.postLock,
        source: RuleSource.LiveSizing,
    },
    'live.cushionPercent.preLock': {
        isOptional: false,
        kind: FieldKind.Percent,
        read: (v) => v.live.cushionPercent.preLock,
        source: RuleSource.LiveSizing,
    },
    'payout.requestCents': {
        isOptional: false,
        kind: FieldKind.Money,
        read: (v) => v.payout.requestCents,
        source: RuleSource.PayoutSize,
    },
    'payout.retainedCushionCents': {
        isOptional: false,
        kind: FieldKind.Money,
        read: (v) => v.payout.retainedCushionCents,
        source: RuleSource.HardRule2,
    },
    'plausibility.strongMaxExpectancyR': {
        isOptional: false,
        kind: FieldKind.Decimal,
        read: (v) => v.plausibility.strongMaxExpectancyR,
        source: null,
    },
    'plausibility.typicalMaxExpectancyR': {
        isOptional: false,
        kind: FieldKind.Decimal,
        read: (v) => v.plausibility.typicalMaxExpectancyR,
        source: null,
    },
    'review.fundedStaleDays': {
        isOptional: false,
        kind: FieldKind.Count,
        read: (v) => v.review.fundedStaleDays,
        source: RuleSource.ReassessmentCadence,
    },
    'review.monthlyPayoutTargetCents': {
        isOptional: true,
        kind: FieldKind.Money,
        read: (v) => v.review.monthlyPayoutTargetCents,
        source: null,
    },
    'review.targetMonthlyMultiple': {
        isOptional: true,
        kind: FieldKind.Decimal,
        read: (v) => v.review.targetMonthlyMultiple,
        source: null,
    },
    'samples.minClosedRounds': {
        isOptional: true,
        kind: FieldKind.Count,
        read: (v) => v.samples.minClosedRounds,
        source: null,
    },
    'samples.minEndedAccounts': {
        isOptional: true,
        kind: FieldKind.Count,
        read: (v) => v.samples.minEndedAccounts,
        source: null,
    },
    'samples.minEvalAttempts': {
        isOptional: true,
        kind: FieldKind.Count,
        read: (v) => v.samples.minEvalAttempts,
        source: null,
    },
    'samples.minFundedAccounts': {
        isOptional: true,
        kind: FieldKind.Count,
        read: (v) => v.samples.minFundedAccounts,
        source: null,
    },
    'samples.minTrades': {
        isOptional: true,
        kind: FieldKind.Count,
        read: (v) => v.samples.minTrades,
        source: null,
    },
    'strategy.rr': {
        isOptional: false,
        kind: FieldKind.Ratio,
        read: (v) => v.strategy.rr,
        source: RuleSource.HisNumbers,
    },
    'strategy.tradesPerDayMax': {
        isOptional: false,
        kind: FieldKind.Count,
        read: (v) => v.strategy.tradesPerDayMax,
        source: RuleSource.HisNumbers,
    },
    'strategy.winrate': {
        isOptional: false,
        kind: FieldKind.Percent,
        read: (v) => v.strategy.winrate,
        source: RuleSource.HisNumbers,
    },
};

export const TEXT_FIELD_NAMES: readonly TextFieldName[] = Object.keys(
    TEXT_FIELDS,
).filter((name) => isTextFieldName(name));

export const RULEBOOK_FIELD_NAMES: readonly RulebookFieldName[] = [
    ...TEXT_FIELD_NAMES,
    ...LISTED_FIRM_IDS.map((firmId) => hazardFieldName(firmId)),
    'display.riskUnit',
    'eval.ladderFractionSource',
    'eval.mode',
    'funded.stopRule.kind',
    'payout.allowBelowHardRule2',
    'review.weekday',
];

export const DEFAULT_FORM_VALUES = rulebookToFormValues(DEFAULT_RULEBOOK);

export const rulebookFormSchema = rulebookFormTextSchema.transform(
    (values, context): RulebookParameters => {
        const draft = readRulebookDraft(values);
        const parsed =
            draft.issues.length === 0
                ? rulebookSchema.safeParse(draft.candidate)
                : null;
        if (parsed?.success === true) return parsed.data;
        const issues =
            parsed === null
                ? draft.issues
                : parsed.error.issues.map((issue) => {
                      const path = formPathOf(issue.path);
                      return { message: formMessageOf(issue, path), path };
                  });
        for (const issue of issues) {
            context.addIssue({
                code: 'custom',
                message: issue.message,
                path: [...issue.path],
            });
        }
        return z.NEVER;
    },
);

export function comparableText(kind: FieldKind, text: string): null | string {
    const parsed = parseText(kind, text);
    return parsed.ok ? JSON.stringify(parsed.value) : null;
}

export function formPathOf(path: readonly PropertyKey[]): string[] {
    const segments: string[] = [];
    for (const segment of path) {
        if (typeof segment !== 'string') break;
        segments.push(segment);
    }
    const joined = segments.join('.');
    if (RULEBOOK_FIELD_NAMES.some((name) => name === joined)) return segments;
    const nested = RULEBOOK_FIELD_NAMES.find((name) =>
        name.startsWith(`${joined}.`),
    );
    return nested === undefined || joined === '' ? ['root'] : nested.split('.');
}

export function hazardFieldLabel(firmId: FirmId): string {
    return findFirm(firmId)?.displayName ?? firmId;
}

export function hazardFieldName(firmId: FirmId): HazardFieldName {
    return `liveTransfer.hazardPerPaidPayoutByFirm.${firmId}`;
}

export function hazardFieldSpec(firmId: FirmId): TextFieldSpec {
    return {
        isOptional: true,
        kind: FieldKind.Percent,
        read: (v) => v.liveTransfer.hazardPerPaidPayoutByFirm[firmId],
        source: null,
    };
}

export function measuredHazardsOf(
    rate: LiveTransferRate,
    ledger: PortfolioLedger,
): Partial<Record<FirmId, MeasuredHazard>> {
    const recordedAtLive = recordedAtLiveByFirm(ledger);
    const measured: Partial<Record<FirmId, MeasuredHazard>> = {};
    for (const { firmId, row } of modeledFirmRows(rate.perFirm)) {
        const { movedLiveCount, perPaidPayout } = row;
        if (perPaidPayout === null) continue;
        const suggestedPercent = Number(
            (perPaidPayout.value * PERCENT).toFixed(2),
        );
        const isAcceptedHazard =
            perPaidPayout.value > 0 &&
            perPaidPayout.value < 1 &&
            suggestedPercent > 0 &&
            suggestedPercent < PERCENT;
        measured[firmId] = {
            movedLiveCount,
            paidPayouts: perPaidPayout.n,
            rate: perPaidPayout.value,
            recordedAtLiveCount:
                recordedAtLive.get(firmKeyId(row.firmKey)) ?? 0,
            suggestedText: isAcceptedHazard ? String(suggestedPercent) : null,
        };
    }
    return measured;
}

export function modeledFirmRows<Row extends { readonly firmKey: FirmKey }>(
    rows: readonly Row[],
): readonly ModeledFirmRow<Row>[] {
    return rows.flatMap((row) => {
        if (row.firmKey.kind !== FirmKeyKind.Modeled) return [];
        const firmId = z.enum(FirmId).safeParse(row.firmKey.firmId);
        return firmId.success ? { firmId: firmId.data, row } : [];
    });
}

export function parseText(kind: FieldKind, text: string): TextParse {
    const trimmed = text.trim();
    switch (kind) {
        case FieldKind.Count: {
            return /^\d+$/.test(trimmed)
                ? { ok: true, value: Number(trimmed) }
                : {
                      message: errorText(
                          'propAccounts.accountPages.rulebook.count',
                      ),
                      ok: false,
                  };
        }
        case FieldKind.Decimal:
        case FieldKind.Ratio: {
            return decimalOf(
                trimmed,
                errorText('propAccounts.accountPages.rulebook.number'),
            );
        }
        case FieldKind.Fractions: {
            const parts = trimmed.split(',').map((part) => part.trim());
            const values = parts.map(Number);
            return parts.every((part) => part !== '') &&
                values.every((value) => Number.isFinite(value))
                ? {
                      ok: true,
                      value: values.map((value) => value / PERCENT),
                  }
                : {
                      message: errorText(
                          'propAccounts.accountPages.rulebook.fractions',
                      ),
                      ok: false,
                  };
        }
        case FieldKind.Money: {
            return moneyOf(trimmed);
        }
        case FieldKind.Percent: {
            const percent = decimalOf(
                trimmed,
                errorText('propAccounts.accountPages.rulebook.percentage'),
            );
            return percent.ok && typeof percent.value === 'number'
                ? { ok: true, value: percent.value / PERCENT }
                : percent;
        }
    }
}

export function readRulebookDraft(values: RulebookFormValues): RulebookDraft {
    const issues: FormIssue[] = [];
    const numberOf = (spec: TextFieldSpec, path: readonly string[]): number => {
        const parsed = parseText(spec.kind, spec.read(values));
        if (parsed.ok && typeof parsed.value === 'number') {
            return parsed.value;
        }
        issues.push({
            message: parsed.ok
                ? errorText('propAccounts.accountPages.rulebook.singleValue')
                : parsed.message,
            path,
        });
        return NaN;
    };
    const numberAt = (name: TextFieldName): number =>
        numberOf(TEXT_FIELDS[name], name.split('.'));
    const optionalAt = (name: TextFieldName): null | number =>
        isBlank(TEXT_FIELDS[name].read(values)) ? null : numberAt(name);
    const hazards: Partial<Record<FirmId, number>> = {};
    for (const firmId of LISTED_FIRM_IDS) {
        const spec = hazardFieldSpec(firmId);
        if (isBlank(spec.read(values))) continue;
        hazards[firmId] = numberOf(spec, hazardFieldName(firmId).split('.'));
    }
    const fractions = parseText(
        FieldKind.Fractions,
        values.eval.mffSearchFractions,
    );
    if (!fractions.ok || typeof fractions.value === 'number') {
        issues.push({
            message: fractions.ok
                ? errorText('propAccounts.accountPages.rulebook.everyFraction')
                : fractions.message,
            path: ['eval', 'mffSearchFractions'],
        });
    }
    return {
        candidate: {
            alerts: {
                dayLossBankrollFraction: optionalAt(
                    'alerts.dayLossBankrollFraction',
                ),
                evalDaysRemainingWarning: numberAt(
                    'alerts.evalDaysRemainingWarning',
                ),
                evalNearFloorDrawdownFraction: numberAt(
                    'alerts.evalNearFloorDrawdownFraction',
                ),
                firmProfitConcentrationCount: optionalAt(
                    'alerts.firmProfitConcentrationCount',
                ),
                firmProfitConcentrationShare: optionalAt(
                    'alerts.firmProfitConcentrationShare',
                ),
                fundedNearFloorRiskMultiple: numberAt(
                    'alerts.fundedNearFloorRiskMultiple',
                ),
                payoutReadyLossFraction: optionalAt(
                    'alerts.payoutReadyLossFraction',
                ),
                payoutReadyRiskAboveRungCents: optionalAt(
                    'alerts.payoutReadyRiskAboveRungCents',
                ),
            },
            bankroll: {
                accountsPerSession: optionalAt('bankroll.accountsPerSession'),
                dailyAccountCapacity: optionalAt(
                    'bankroll.dailyAccountCapacity',
                ),
                defaultRoundBudgetCents: optionalAt(
                    'bankroll.defaultRoundBudgetCents',
                ),
                lossRiskThreshold: optionalAt('bankroll.lossRiskThreshold'),
                objectiveSwitchCents: optionalAt(
                    'bankroll.objectiveSwitchCents',
                ),
                roundGapDays: numberAt('bankroll.roundGapDays'),
                sessionHoursPerDay: optionalAt('bankroll.sessionHoursPerDay'),
            },
            display: {
                nextPayoutHighlightDays: numberAt(
                    'display.nextPayoutHighlightDays',
                ),
                riskUnit: values.display.riskUnit,
            },
            eval: {
                generalDerivation: {
                    escalation: numberAt('eval.generalDerivation.escalation'),
                    firstRungFraction: numberAt(
                        'eval.generalDerivation.firstRungFraction',
                    ),
                },
                ladderFractionSource: values.eval.ladderFractionSource,
                maxRiskDailyCapMultiple: numberAt(
                    'eval.maxRiskDailyCapMultiple',
                ),
                mffSearchFractions:
                    fractions.ok && typeof fractions.value !== 'number'
                        ? fractions.value
                        : [],
                mode: values.eval.mode,
                roundingStepCents: numberAt('eval.roundingStepCents'),
            },
            execution: {
                maxTradesPerWindow: numberAt('execution.maxTradesPerWindow'),
            },
            funded: {
                riskCents: numberAt('funded.riskCents'),
                stopRule: stopRuleFrom(values.funded.stopRule.kind, numberAt),
                takeProfitCents: numberAt('funded.takeProfitCents'),
                tradesPerDayMax: numberAt('funded.tradesPerDayMax'),
            },
            live: {
                cushionPercent: {
                    postLock: numberAt('live.cushionPercent.postLock'),
                    preLock: numberAt('live.cushionPercent.preLock'),
                },
            },
            liveTransfer: { hazardPerPaidPayoutByFirm: hazards },
            payout: {
                allowBelowHardRule2: values.payout.allowBelowHardRule2,
                requestCents: numberAt('payout.requestCents'),
                retainedCushionCents: numberAt('payout.retainedCushionCents'),
            },
            plausibility: {
                strongMaxExpectancyR: numberAt(
                    'plausibility.strongMaxExpectancyR',
                ),
                typicalMaxExpectancyR: numberAt(
                    'plausibility.typicalMaxExpectancyR',
                ),
            },
            review: {
                fundedStaleDays: numberAt('review.fundedStaleDays'),
                monthlyPayoutTargetCents: optionalAt(
                    'review.monthlyPayoutTargetCents',
                ),
                targetMonthlyMultiple: optionalAt(
                    'review.targetMonthlyMultiple',
                ),
                weekday: values.review.weekday,
            },
            samples: {
                minClosedRounds: optionalAt('samples.minClosedRounds'),
                minEndedAccounts: optionalAt('samples.minEndedAccounts'),
                minEvalAttempts: optionalAt('samples.minEvalAttempts'),
                minFundedAccounts: optionalAt('samples.minFundedAccounts'),
                minTrades: optionalAt('samples.minTrades'),
            },
            schemaVersion: RULEBOOK_SCHEMA_VERSION,
            strategy: {
                rr: numberAt('strategy.rr'),
                tradesPerDayMax: numberAt('strategy.tradesPerDayMax'),
                winrate: numberAt('strategy.winrate'),
            },
        },
        issues,
    };
}

export function recordedAtLiveByFirm(
    ledger: PortfolioLedger,
): ReadonlyMap<string, number> {
    return new Map(
        firmRosterOf(ledger).firms.map((entry) => [
            firmKeyId(entry.firmKey),
            entry.recordedAtLiveCount,
        ]),
    );
}

export function rulebookToFormValues(
    rulebook: RulebookParameters,
): RulebookFormValues {
    const { alerts, bankroll, review, samples } = rulebook;
    return {
        alerts: {
            dayLossBankrollFraction: optionalText(
                alerts.dayLossBankrollFraction,
                percentText,
            ),
            evalDaysRemainingWarning: String(alerts.evalDaysRemainingWarning),
            evalNearFloorDrawdownFraction: percentText(
                alerts.evalNearFloorDrawdownFraction,
            ),
            firmProfitConcentrationCount: optionalText(
                alerts.firmProfitConcentrationCount,
                String,
            ),
            firmProfitConcentrationShare: optionalText(
                alerts.firmProfitConcentrationShare,
                percentText,
            ),
            fundedNearFloorRiskMultiple: String(
                alerts.fundedNearFloorRiskMultiple,
            ),
            payoutReadyLossFraction: optionalText(
                alerts.payoutReadyLossFraction,
                percentText,
            ),
            payoutReadyRiskAboveRungCents: optionalText(
                alerts.payoutReadyRiskAboveRungCents,
                centsText,
            ),
        },
        bankroll: {
            accountsPerSession: optionalText(
                bankroll.accountsPerSession,
                String,
            ),
            dailyAccountCapacity: optionalText(
                bankroll.dailyAccountCapacity,
                String,
            ),
            defaultRoundBudgetCents: optionalText(
                bankroll.defaultRoundBudgetCents,
                centsText,
            ),
            lossRiskThreshold: optionalText(
                bankroll.lossRiskThreshold,
                percentText,
            ),
            objectiveSwitchCents: optionalText(
                bankroll.objectiveSwitchCents,
                centsText,
            ),
            roundGapDays: String(bankroll.roundGapDays),
            sessionHoursPerDay: optionalText(
                bankroll.sessionHoursPerDay,
                String,
            ),
        },
        display: {
            nextPayoutHighlightDays: String(
                rulebook.display.nextPayoutHighlightDays,
            ),
            riskUnit: rulebook.display.riskUnit,
        },
        eval: {
            generalDerivation: {
                escalation: String(rulebook.eval.generalDerivation.escalation),
                firstRungFraction: percentText(
                    rulebook.eval.generalDerivation.firstRungFraction,
                ),
            },
            ladderFractionSource: rulebook.eval.ladderFractionSource,
            maxRiskDailyCapMultiple: String(
                rulebook.eval.maxRiskDailyCapMultiple,
            ),
            mffSearchFractions: rulebook.eval.mffSearchFractions
                .map((part) => percentText(part))
                .join(', '),
            mode: rulebook.eval.mode,
            roundingStepCents: centsText(rulebook.eval.roundingStepCents),
        },
        execution: {
            maxTradesPerWindow: String(rulebook.execution.maxTradesPerWindow),
        },
        funded: {
            riskCents: centsText(rulebook.funded.riskCents),
            stopRule: stopRuleText(rulebook.funded.stopRule),
            takeProfitCents: centsText(rulebook.funded.takeProfitCents),
            tradesPerDayMax: String(rulebook.funded.tradesPerDayMax),
        },
        live: {
            cushionPercent: {
                postLock: percentText(rulebook.live.cushionPercent.postLock),
                preLock: percentText(rulebook.live.cushionPercent.preLock),
            },
        },
        liveTransfer: {
            hazardPerPaidPayoutByFirm: hazardFormTextSchema.parse(
                Object.fromEntries(
                    LISTED_FIRM_IDS.map((firmId) => [
                        firmId,
                        optionalText(
                            rulebook.liveTransfer.hazardPerPaidPayoutByFirm[
                                firmId
                            ],
                            percentText,
                        ),
                    ]),
                ),
            ),
        },
        payout: {
            allowBelowHardRule2: rulebook.payout.allowBelowHardRule2,
            requestCents: centsText(rulebook.payout.requestCents),
            retainedCushionCents: centsText(
                rulebook.payout.retainedCushionCents,
            ),
        },
        plausibility: {
            strongMaxExpectancyR: String(
                rulebook.plausibility.strongMaxExpectancyR,
            ),
            typicalMaxExpectancyR: String(
                rulebook.plausibility.typicalMaxExpectancyR,
            ),
        },
        review: {
            fundedStaleDays: String(review.fundedStaleDays),
            monthlyPayoutTargetCents: optionalText(
                review.monthlyPayoutTargetCents,
                centsText,
            ),
            targetMonthlyMultiple: optionalText(
                review.targetMonthlyMultiple,
                String,
            ),
            weekday: review.weekday,
        },
        samples: {
            minClosedRounds: optionalText(samples.minClosedRounds, String),
            minEndedAccounts: optionalText(samples.minEndedAccounts, String),
            minEvalAttempts: optionalText(samples.minEvalAttempts, String),
            minFundedAccounts: optionalText(samples.minFundedAccounts, String),
            minTrades: optionalText(samples.minTrades, String),
        },
        strategy: {
            rr: String(rulebook.strategy.rr),
            tradesPerDayMax: String(rulebook.strategy.tradesPerDayMax),
            winrate: percentText(rulebook.strategy.winrate),
        },
    };
}

export function settingValueText(
    { format }: RulebookText,
    kind: FieldKind,
    text: string,
): string {
    const parsed = parseText(kind, text);
    if (!parsed.ok) return text;
    const { value } = parsed;
    if (typeof value !== 'number') {
        return value.map((part) => format.exactPercent(part)).join(' · ');
    }
    switch (kind) {
        case FieldKind.Count:
        case FieldKind.Decimal:
        case FieldKind.Fractions: {
            return format.exact(value);
        }
        case FieldKind.Money: {
            return usdCentsText(format, usdCents(value));
        }
        case FieldKind.Percent: {
            return format.exactPercent(value);
        }
        case FieldKind.Ratio: {
            return format.ratio(value);
        }
    }
}

export function textFieldCopy(
    { format, t }: RulebookText,
    name: TextFieldName,
): TextFieldCopy {
    const label = t(`field.${name}.label`);
    if (name === 'payout.retainedCushionCents') {
        return {
            hint: t(`field.${name}.hint`, {
                minimum: usdCentsText(
                    format,
                    usdCents(HARD_RULE_2_MIN_RETAINED_CUSHION_CENTS),
                ),
            }),
            label,
        };
    }
    return { hint: t(`field.${name}.hint`), label };
}

export function typedShapeOf(kind: FieldKind): TypedNumberShape {
    return kind === FieldKind.Fractions
        ? TypedNumberShape.List
        : TypedNumberShape.Single;
}

export function typedUnitOf(kind: FieldKind): TypedNumberUnit | undefined {
    switch (kind) {
        case FieldKind.Count:
        case FieldKind.Decimal: {
            return undefined;
        }
        case FieldKind.Fractions:
        case FieldKind.Percent: {
            return TypedNumberUnit.Percent;
        }
        case FieldKind.Money: {
            return TypedNumberUnit.Dollar;
        }
        case FieldKind.Ratio: {
            return TypedNumberUnit.ToOne;
        }
    }
}

function centsText(cents: number): string {
    return usdCentsToText(usdCents(cents));
}

function decimalOf(trimmed: string, message: string): TextParse {
    const value = Number(trimmed);
    return trimmed !== '' && Number.isFinite(value)
        ? { ok: true, value }
        : { message, ok: false };
}

function formMessageOf(
    issue: z.core.$ZodIssue,
    path: readonly string[],
): string {
    if (specAt(path.join('.'))?.kind !== FieldKind.Percent) {
        return issue.message;
    }
    if (issue.code === 'too_big') {
        const bound = Number(percentText(Number(issue.maximum)));
        return errorText(
            issue.inclusive === true
                ? 'propAccounts.accountPages.rulebook.percentageAtMost'
                : 'propAccounts.accountPages.rulebook.percentageBelow',
            { bound },
        );
    }
    if (issue.code === 'too_small') {
        const bound = Number(percentText(Number(issue.minimum)));
        return errorText(
            issue.inclusive === true
                ? 'propAccounts.accountPages.rulebook.percentageAtLeast'
                : 'propAccounts.accountPages.rulebook.percentageAbove',
            { bound },
        );
    }
    return issue.message;
}

function isBlank(text: string): boolean {
    return text.trim() === '';
}

function isTextFieldName(name: string): name is TextFieldName {
    return Object.hasOwn(TEXT_FIELDS, name);
}

function moneyOf(trimmed: string): TextParse {
    const money = parseMoneyText(trimmed);
    switch (money.kind) {
        case EntryTextKind.Empty: {
            return {
                message: errorText(
                    'propAccounts.accountPages.rulebook.dollarAmount',
                ),
                ok: false,
            };
        }
        case EntryTextKind.Invalid: {
            return { message: money.message, ok: false };
        }
        case EntryTextKind.Valid: {
            return { ok: true, value: money.cents };
        }
    }
}

function optionalText(
    value: null | number | undefined,
    toText: (present: number) => string,
): string {
    return value === null || value === undefined ? '' : toText(value);
}

function percentText(fraction: number): string {
    return String(Number((fraction * PERCENT).toPrecision(PERCENT_PRECISION)));
}

function specAt(name: string): TextFieldSpec | undefined {
    if (isTextFieldName(name)) return TEXT_FIELDS[name];
    const firmId = LISTED_FIRM_IDS.find(
        (candidate) => hazardFieldName(candidate) === name,
    );
    return firmId === undefined ? undefined : hazardFieldSpec(firmId);
}

function stopRuleFrom(
    kind: DayStopRuleKind,
    numberAt: (name: TextFieldName) => number,
): FundedStopRule {
    switch (kind) {
        case DayStopRuleKind.AfterKLosses: {
            return { k: numberAt('funded.stopRule.k'), kind };
        }
        case DayStopRuleKind.AfterTarget: {
            return {
                kind,
                targetCents: numberAt('funded.stopRule.targetCents'),
            };
        }
        case DayStopRuleKind.DayGreen:
        case DayStopRuleKind.FirstWin:
        case DayStopRuleKind.None: {
            return { kind };
        }
    }
}

function stopRuleText(
    rule: FundedStopRule,
): RulebookFormValues['funded']['stopRule'] {
    switch (rule.kind) {
        case DayStopRuleKind.AfterKLosses: {
            return { k: String(rule.k), kind: rule.kind, targetCents: '' };
        }
        case DayStopRuleKind.AfterTarget: {
            return {
                k: '',
                kind: rule.kind,
                targetCents: centsText(rule.targetCents),
            };
        }
        case DayStopRuleKind.DayGreen:
        case DayStopRuleKind.FirstWin:
        case DayStopRuleKind.None: {
            return { k: '', kind: rule.kind, targetCents: '' };
        }
    }
}
