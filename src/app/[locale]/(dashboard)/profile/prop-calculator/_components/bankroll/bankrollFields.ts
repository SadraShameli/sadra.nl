import {
    checkNumber,
    checkNumberList,
    dollarsIn,
    type NumberListRefusal,
    type NumberListRule,
    type NumberRule,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/numberRule';
import {
    type Dollars,
    floorToWholeCents,
    fraction,
    type Fraction0to1,
} from '~/lib/prop-calculator';
import { BankrollUrlParameter } from '~/lib/schemas/bankrollUrlParameter';

export enum BankrollListId {
    Budgets = 'curve-budgets',
    RequestSizes = 'levers-request-sizes',
    Risks = 'levers-risks',
    TradesPerDay = 'levers-trades-per-day',
}

export enum BankrollNumberId {
    Attempts = 'batch-attempts',
    Bankroll = 'bankroll',
    Capacity = 'capacity',
    CycleDaysA = 'cycle-days-a',
    CycleDaysB = 'cycle-days-b',
    CycleMultipleA = 'cycle-multiple-a',
    CycleMultipleB = 'cycle-multiple-b',
    HorizonDays = 'horizon',
    LossThreshold = 'loss-threshold',
    MonthlyBudget = 'monthly-budget',
    PayoutLagDays = 'payout-lag',
    Reinvest = 'reinvest',
    RiskB = 'risk-b',
    RoundBudget = 'round-budget',
}

export type BankrollFieldId = BankrollListId | BankrollNumberId;

export interface BankrollListDefinition {
    readonly example: string;
    readonly rule: NumberListRule;
}

export interface BankrollNumberDefinition {
    readonly example: string;
    readonly isOptional?: boolean;
    readonly isPercent?: boolean;
    readonly parameters: readonly BankrollUrlParameter[];
    readonly rule: NumberRule;
}

export type BankrollTexts = Readonly<Record<BankrollFieldId, string>>;

export interface BankrollValues {
    readonly attempts: null | number;
    readonly bankroll: Dollars | null;
    readonly budgets: null | readonly number[];
    readonly capacity: null | number;
    readonly cycleDaysA: null | number;
    readonly cycleDaysB: null | number;
    readonly cycleMultipleA: null | number;
    readonly cycleMultipleB: null | number;
    readonly horizonDays: null | number;
    readonly lossThreshold: Fraction0to1 | null;
    readonly monthlyBudget: Dollars | null;
    readonly payoutLagDays: null | number;
    readonly reinvestFraction: Fraction0to1 | null;
    readonly requestSizes: null | readonly number[];
    readonly riskB: Dollars | null;
    readonly risks: null | readonly number[];
    readonly roundBudget: Dollars | null;
    readonly tradesPerDay: null | readonly number[];
}

const PERCENT = 100;
const PERCENT_SIGNIFICANT_DIGITS = 12;
const MOST_LIST_VALUES = 10;

const MONEY_RULE: NumberRule = { max: 10_000_000, min: 1 };
const RISK_RULE: NumberRule = { max: 100_000, min: 1 };
const CYCLE_DAYS_RULE: NumberRule = { isWhole: true, max: 1260, min: 1 };
const CYCLE_MULTIPLE_RULE: NumberRule = { max: 100, min: 0.01 };

export const BANKROLL_NUMBERS: Readonly<
    Record<BankrollNumberId, BankrollNumberDefinition>
> = {
    [BankrollNumberId.Attempts]: {
        example: '40',
        parameters: [],
        rule: { isWhole: true, max: 10_000, min: 1 },
    },
    [BankrollNumberId.Bankroll]: {
        example: '5000',
        parameters: [BankrollUrlParameter.Budget, BankrollUrlParameter.Start],
        rule: MONEY_RULE,
    },
    [BankrollNumberId.Capacity]: {
        example: '3',
        isOptional: true,
        parameters: [BankrollUrlParameter.Capacity],
        rule: { isWhole: true, max: 100, min: 1 },
    },
    [BankrollNumberId.CycleDaysA]: {
        example: '60',
        isOptional: true,
        parameters: [
            BankrollUrlParameter.CycleDays,
            BankrollUrlParameter.CompareDaysA,
        ],
        rule: CYCLE_DAYS_RULE,
    },
    [BankrollNumberId.CycleDaysB]: {
        example: '30',
        isOptional: true,
        parameters: [BankrollUrlParameter.CompareDaysB],
        rule: CYCLE_DAYS_RULE,
    },
    [BankrollNumberId.CycleMultipleA]: {
        example: '2',
        isOptional: true,
        parameters: [
            BankrollUrlParameter.CycleMultiple,
            BankrollUrlParameter.CompareMultipleA,
        ],
        rule: CYCLE_MULTIPLE_RULE,
    },
    [BankrollNumberId.CycleMultipleB]: {
        example: '1.5',
        isOptional: true,
        parameters: [BankrollUrlParameter.CompareMultipleB],
        rule: CYCLE_MULTIPLE_RULE,
    },
    [BankrollNumberId.HorizonDays]: {
        example: '120',
        parameters: [BankrollUrlParameter.HorizonDays],
        rule: { isWhole: true, max: 1260, min: 1 },
    },
    [BankrollNumberId.LossThreshold]: {
        example: '10',
        isOptional: true,
        isPercent: true,
        parameters: [BankrollUrlParameter.LossThreshold],
        rule: { max: 50, min: 0.01 },
    },
    [BankrollNumberId.MonthlyBudget]: {
        example: '500',
        isOptional: true,
        parameters: [BankrollUrlParameter.MonthlyBudget],
        rule: MONEY_RULE,
    },
    [BankrollNumberId.PayoutLagDays]: {
        example: '5',
        isOptional: true,
        parameters: [BankrollUrlParameter.PayoutLagDays],
        rule: { isWhole: true, max: 252, min: 0 },
    },
    [BankrollNumberId.Reinvest]: {
        example: '50',
        isOptional: true,
        isPercent: true,
        parameters: [BankrollUrlParameter.Reinvest],
        rule: { max: 100, min: 0 },
    },
    [BankrollNumberId.RiskB]: {
        example: '500',
        parameters: [],
        rule: RISK_RULE,
    },
    [BankrollNumberId.RoundBudget]: {
        example: '3000',
        isOptional: true,
        parameters: [BankrollUrlParameter.RoundBudget],
        rule: MONEY_RULE,
    },
};

export const BANKROLL_LISTS: Readonly<
    Record<BankrollListId, BankrollListDefinition>
> = {
    [BankrollListId.Budgets]: {
        example: '5000, 10000, 20000',
        rule: { ...MONEY_RULE, mostValues: MOST_LIST_VALUES },
    },
    [BankrollListId.RequestSizes]: {
        example: '500, 1000',
        rule: { ...RISK_RULE, mostValues: MOST_LIST_VALUES },
    },
    [BankrollListId.Risks]: {
        example: '200, 300',
        rule: { ...RISK_RULE, mostValues: MOST_LIST_VALUES },
    },
    [BankrollListId.TradesPerDay]: {
        example: '1, 2',
        rule: { isWhole: true, max: 50, min: 1, mostValues: MOST_LIST_VALUES },
    },
};

const EMPTY_LISTS: Readonly<Record<BankrollListId, string>> = {
    [BankrollListId.Budgets]: '',
    [BankrollListId.RequestSizes]: '',
    [BankrollListId.Risks]: '',
    [BankrollListId.TradesPerDay]: '',
};

export const SHARED_FIELDS = [
    BankrollNumberId.Bankroll,
    BankrollNumberId.Capacity,
    BankrollNumberId.HorizonDays,
    BankrollNumberId.MonthlyBudget,
    BankrollNumberId.PayoutLagDays,
    BankrollNumberId.Reinvest,
    BankrollNumberId.RoundBudget,
] as const;

const NUMBER_IDS = Object.values(BankrollNumberId);

export function bankrollQuery(texts: BankrollTexts): string {
    const parameters = new URLSearchParams();
    for (const id of NUMBER_IDS) {
        const [parameter] = BANKROLL_NUMBERS[id].parameters;
        const value = numberOf(texts, id);
        if (parameter !== undefined && value !== null) {
            parameters.set(parameter, String(value));
        }
    }
    return parameters.toString();
}

export function bankrollTextsFrom(parameters: URLSearchParams): BankrollTexts {
    const textOf = (id: BankrollNumberId) =>
        textFromParameters(parameters, BANKROLL_NUMBERS[id]);
    return {
        ...EMPTY_LISTS,
        [BankrollNumberId.Attempts]: textOf(BankrollNumberId.Attempts),
        [BankrollNumberId.Bankroll]: textOf(BankrollNumberId.Bankroll),
        [BankrollNumberId.Capacity]: textOf(BankrollNumberId.Capacity),
        [BankrollNumberId.CycleDaysA]: textOf(BankrollNumberId.CycleDaysA),
        [BankrollNumberId.CycleDaysB]: textOf(BankrollNumberId.CycleDaysB),
        [BankrollNumberId.CycleMultipleA]: textOf(
            BankrollNumberId.CycleMultipleA,
        ),
        [BankrollNumberId.CycleMultipleB]: textOf(
            BankrollNumberId.CycleMultipleB,
        ),
        [BankrollNumberId.HorizonDays]: textOf(BankrollNumberId.HorizonDays),
        [BankrollNumberId.LossThreshold]: textOf(
            BankrollNumberId.LossThreshold,
        ),
        [BankrollNumberId.MonthlyBudget]: textOf(
            BankrollNumberId.MonthlyBudget,
        ),
        [BankrollNumberId.PayoutLagDays]: textOf(
            BankrollNumberId.PayoutLagDays,
        ),
        [BankrollNumberId.Reinvest]: textOf(BankrollNumberId.Reinvest),
        [BankrollNumberId.RiskB]: textOf(BankrollNumberId.RiskB),
        [BankrollNumberId.RoundBudget]: textOf(BankrollNumberId.RoundBudget),
    };
}

export function bankrollValuesOf(texts: BankrollTexts): BankrollValues {
    const listOf = (id: BankrollListId) =>
        checkNumberList(texts[id], BANKROLL_LISTS[id].rule).values;
    return {
        attempts: numberOf(texts, BankrollNumberId.Attempts),
        bankroll: dollarsOf(texts, BankrollNumberId.Bankroll),
        budgets: wholeCents(listOf(BankrollListId.Budgets)),
        capacity: numberOf(texts, BankrollNumberId.Capacity),
        cycleDaysA: numberOf(texts, BankrollNumberId.CycleDaysA),
        cycleDaysB: numberOf(texts, BankrollNumberId.CycleDaysB),
        cycleMultipleA: numberOf(texts, BankrollNumberId.CycleMultipleA),
        cycleMultipleB: numberOf(texts, BankrollNumberId.CycleMultipleB),
        horizonDays: numberOf(texts, BankrollNumberId.HorizonDays),
        lossThreshold: fractionOf(texts, BankrollNumberId.LossThreshold),
        monthlyBudget: dollarsOf(texts, BankrollNumberId.MonthlyBudget),
        payoutLagDays: numberOf(texts, BankrollNumberId.PayoutLagDays),
        reinvestFraction: fractionOf(texts, BankrollNumberId.Reinvest),
        requestSizes: wholeCents(listOf(BankrollListId.RequestSizes)),
        riskB: dollarsOf(texts, BankrollNumberId.RiskB),
        risks: wholeCents(listOf(BankrollListId.Risks)),
        roundBudget: dollarsOf(texts, BankrollNumberId.RoundBudget),
        tradesPerDay: listOf(BankrollListId.TradesPerDay),
    };
}

export function isBankrollListId(id: BankrollFieldId): id is BankrollListId {
    return Object.hasOwn(BANKROLL_LISTS, id);
}

export function isBankrollTextRefused(
    texts: BankrollTexts,
    id: BankrollFieldId,
): boolean {
    return isBankrollListId(id)
        ? listRefusalOf(texts, id) !== null
        : checkNumber(texts[id], BANKROLL_NUMBERS[id].rule).isRefused;
}

export function listRefusalOf(
    texts: BankrollTexts,
    id: BankrollListId,
): null | NumberListRefusal {
    return checkNumberList(texts[id], BANKROLL_LISTS[id].rule).refusal;
}

function dollarsOf(texts: BankrollTexts, id: BankrollNumberId): Dollars | null {
    return dollarsIn(texts[id], BANKROLL_NUMBERS[id].rule);
}

function fractionOf(
    texts: BankrollTexts,
    id: BankrollNumberId,
): Fraction0to1 | null {
    const value = numberOf(texts, id);
    return value === null ? null : fraction(value);
}

function numberOf(texts: BankrollTexts, id: BankrollNumberId): null | number {
    const { isPercent = false, rule } = BANKROLL_NUMBERS[id];
    const { value } = checkNumber(texts[id], rule);
    return value !== null && isPercent
        ? withoutRoundingNoise(value / PERCENT)
        : value;
}

function textFromParameters(
    parameters: URLSearchParams,
    { isPercent = false, parameters: names }: BankrollNumberDefinition,
): string {
    const raw = names
        .map((name) => parameters.get(name)?.trim() ?? '')
        .find((text) => text !== '');
    if (raw === undefined) return '';
    const value = Number(raw);
    if (!Number.isFinite(value)) return '';
    return String(isPercent ? withoutRoundingNoise(value * PERCENT) : value);
}

function wholeCents(
    values: null | readonly number[],
): null | readonly number[] {
    return values?.map((value) => floorToWholeCents(value)) ?? null;
}

function withoutRoundingNoise(value: number): number {
    return Number(value.toPrecision(PERCENT_SIGNIFICANT_DIGITS));
}
