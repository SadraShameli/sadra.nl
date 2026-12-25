import {
    AccountStage,
    accountStageLabel,
    compareText,
    describePlanOptIn,
    EntryTextKind,
    offeredPlanOptIns,
    parseCountText,
    parseMoneyText,
    type PersonalRules,
    personalRulesSchema,
    type PlanOptIn,
    planOptInField,
    type UsdCents,
    usdCentsText,
    usdCentsToDollars,
    usdCentsToText,
    validateStageForPlan,
} from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';
import {
    ALL_FIRMS,
    type FirmId,
    minimumPayoutRequest,
    NO_PLAN_OPT_INS,
    type Plan,
    PlanAvailability,
    type PlanOptIns,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';

import { type AccountDetailText } from './AccountDetailText';

export { usdCentsToText } from '~/lib/prop-accounts';

export enum AccountPlanIntent {
    ExistingAccount = 'existing-account',
    NewPurchase = 'new-purchase',
}

export enum AccountPlanTag {
    CallUpOnly = 'call-up-only',
    Discontinued = 'discontinued',
    InstantFunded = 'instant-funded',
}

export const DISPLAYED_ACCOUNT_SIZES: readonly number[] = [
    25_000, 50_000, 100_000, 150_000,
];

const CENTS_FRACTION_DIGITS = 2;

export interface AccountFirmOption {
    readonly firmId: FirmId;
    readonly label: string;
}

export interface AccountOptInOption {
    readonly field: keyof PlanOptIns;
    readonly label: string;
    readonly optIn: PlanOptIn;
}

export interface AccountPlanDraft {
    readonly accountSize: null | number;
    readonly firmId: FirmId | null;
    readonly optIns: PlanOptIns;
    readonly planSerial: null | string;
}

export interface AccountPlanOption {
    readonly label: string;
    readonly planSerial: string;
    readonly tags: readonly AccountPlanTag[];
}

export interface AccountPlanSelection {
    readonly accountSize: number;
    readonly firmId: FirmId;
    readonly optIns: PlanOptIns;
    readonly planSerial: string;
}

export interface AccountSizeOption {
    readonly accountSize: number;
    readonly isModeled: boolean;
    readonly isSelectable: boolean;
    readonly label: string;
    readonly planSerial: null | string;
}

export interface AccountStageOption {
    readonly label: string;
    readonly stage: AccountStage;
}

export interface ParsedPersonalRules {
    readonly issues: ReadonlyMap<PersonalRuleKey, string>;
    readonly rules: PersonalRules;
}

export interface PersonalRuleField {
    readonly isMoney: boolean;
    readonly key: PersonalRuleKey;
}

export type PersonalRuleKey = keyof PersonalRules;

export type PersonalRulesText = Readonly<Record<PersonalRuleKey, string>>;

type IsMoneyRule<K extends PersonalRuleKey> =
    NonNullable<PersonalRules[K]> extends UsdCents ? true : false;

const MONEY_RULE_FLAGS: {
    readonly [K in PersonalRuleKey]-?: IsMoneyRule<K>;
} = {
    dailyLossLimitCents: true,
    dailyProfitCapCents: true,
    maxRiskPerTradeCents: true,
    maxTradesPerDay: false,
    payoutRequestOverrideCents: true,
    retainedCushionCents: true,
};

const PERSONAL_RULE_ORDER: readonly PersonalRuleKey[] = [
    'maxRiskPerTradeCents',
    'dailyLossLimitCents',
    'dailyProfitCapCents',
    'maxTradesPerDay',
    'retainedCushionCents',
    'payoutRequestOverrideCents',
];

const PERSONAL_RULE_KEY_SCHEMA = personalRulesSchema.keyof();

export const PERSONAL_RULE_FIELDS: readonly PersonalRuleField[] =
    PERSONAL_RULE_ORDER.map((key) => ({ isMoney: MONEY_RULE_FLAGS[key], key }));

export const EMPTY_PERSONAL_RULES_TEXT: PersonalRulesText = {
    dailyLossLimitCents: '',
    dailyProfitCapCents: '',
    maxRiskPerTradeCents: '',
    maxTradesPerDay: '',
    payoutRequestOverrideCents: '',
    retainedCushionCents: '',
};

export function accountFirmOptions(): readonly AccountFirmOption[] {
    return ALL_FIRMS.map((firm) => ({
        firmId: firm.id,
        label: firm.displayName,
    })).toSorted((left, right) => compareText(left.label, right.label));
}

export function accountOptInOptions(
    accountsText: AccountsText,
    plan: Plan,
): readonly AccountOptInOption[] {
    return offeredPlanOptIns(plan).map((optIn) => ({
        field: planOptInField(optIn),
        label: describePlanOptIn(accountsText, optIn),
        optIn,
    }));
}

export function accountPlanOptions(
    firm: TradingFirm,
    intent: AccountPlanIntent = AccountPlanIntent.ExistingAccount,
    accountSize: null | number = null,
): readonly AccountPlanOption[] {
    return firm.plans
        .filter(
            (plan) =>
                isOfferedForIntent(plan, intent) &&
                (accountSize === null || plan.id.accountSize === accountSize),
        )
        .map((plan) => ({
            label: plan.label,
            planSerial: serializePlanId(plan.id),
            tags: planTags(plan),
        }));
}

export function accountSizeOptions(
    { format, t }: AccountDetailText,
    firm: TradingFirm,
    plan: null | Plan,
    intent = AccountPlanIntent.ExistingAccount,
): readonly AccountSizeOption[] {
    const family = plan === null ? null : variantKey(plan);
    const siblings = new Map<number, Plan>();
    for (const candidate of firm.plans) {
        const isSibling = variantKey(candidate) === family;
        const isFirstOfSize =
            isOfferedForIntent(candidate, intent) &&
            !siblings.has(candidate.id.accountSize);
        if (isSibling || isFirstOfSize) {
            siblings.set(candidate.id.accountSize, candidate);
        }
    }
    if (plan !== null) siblings.set(plan.id.accountSize, plan);
    const sizes = new Set([...DISPLAYED_ACCOUNT_SIZES, ...siblings.keys()]);
    return [...sizes]
        .toSorted((a, b) => a - b)
        .map((accountSize) => {
            const sibling = siblings.get(accountSize);
            const sizeLabel = format.compactCurrency(accountSize);
            return sibling === undefined
                ? {
                      accountSize,
                      isModeled: false,
                      isSelectable: false,
                      label: t('form.plan.unmodeledSize', {
                          size: sizeLabel,
                      }),
                      planSerial: null,
                  }
                : {
                      accountSize,
                      isModeled: true,
                      isSelectable: true,
                      label: sizeLabel,
                      planSerial: serializePlanId(sibling.id),
                  };
        });
}

export function accountStageOptions(
    accountsText: AccountsText,
    plan: null | Plan,
): readonly AccountStageOption[] {
    return Object.values(AccountStage)
        .filter(
            (stage) =>
                plan === null || validateStageForPlan(stage, plan) === null,
        )
        .map((stage) => ({
            label: accountStageLabel(accountsText, stage),
            stage,
        }));
}

export function completePlanSelection(
    draft: AccountPlanDraft | null,
): AccountPlanSelection | null {
    if (draft === null) return null;
    const { accountSize, firmId, optIns, planSerial } = draft;
    return accountSize === null || firmId === null || planSerial === null
        ? null
        : { accountSize, firmId, optIns, planSerial };
}

export function initialPlanSelection(
    firmParameter: null | string | undefined,
    planParameter: null | string | undefined,
    prefilledOptIns: PlanOptIns,
): AccountPlanDraft {
    const firm = ALL_FIRMS.find((candidate) => candidate.id === firmParameter);
    const plan =
        planParameter === null || planParameter === undefined
            ? null
            : (firm?.findPlanBySerial(planParameter) ?? null);
    return {
        accountSize: plan?.id.accountSize ?? null,
        firmId: firm?.id ?? null,
        optIns:
            plan === null
                ? NO_PLAN_OPT_INS
                : keepOfferedOptIns(plan, prefilledOptIns),
        planSerial: plan === null ? null : serializePlanId(plan.id),
    };
}

export function isLiveStartBalanceShown(stage: AccountStage | null): boolean {
    return stage === AccountStage.Live;
}

export function keepOfferedOptIns(plan: Plan, optIns: PlanOptIns): PlanOptIns {
    return offeredPlanOptIns(plan)
        .map((optIn) => planOptInField(optIn))
        .reduce<PlanOptIns>(
            (offered, field) => ({ ...offered, [field]: optIns[field] }),
            NO_PLAN_OPT_INS,
        );
}

export function parsePersonalRulesText(
    text: PersonalRulesText,
): ParsedPersonalRules {
    const issues = new Map<PersonalRuleKey, string>();
    const raw: Partial<Record<PersonalRuleKey, number>> = {};
    for (const field of PERSONAL_RULE_FIELDS) {
        const entry = field.isMoney
            ? parseMoneyText(text[field.key])
            : parseCountText(text[field.key]);
        if (entry.kind === EntryTextKind.Invalid) {
            issues.set(field.key, entry.message);
        }
        if (entry.kind === EntryTextKind.Valid) {
            raw[field.key] = 'cents' in entry ? entry.cents : entry.count;
        }
    }
    const result = personalRulesSchema.safeParse(raw);
    if (!result.success) {
        for (const issue of result.error.issues) {
            const key = PERSONAL_RULE_KEY_SCHEMA.safeParse(issue.path[0]);
            if (key.success && !issues.has(key.data)) {
                issues.set(key.data, issue.message);
            }
        }
    }
    return {
        issues,
        rules: result.success && issues.size === 0 ? result.data : {},
    };
}

export function personalPayoutOverrideNotice(
    { format, t }: AccountDetailText,
    plan: Plan,
    overrideCents: undefined | UsdCents,
): null | string {
    if (overrideCents === undefined) return null;
    const minimum = minimumPayoutRequest(plan);
    const override = usdCentsText(format, overrideCents);
    if (usdCentsToDollars(overrideCents) < minimum) {
        return t('form.payoutNotice.belowMinimum', {
            minimum: format.currency(
                minimum,
                Number.isSafeInteger(minimum) ? 0 : CENTS_FRACTION_DIGITS,
            ),
            override,
        });
    }
    return t('form.payoutNotice.replaces', { override });
}

export function personalRulesToText(rules: PersonalRules): PersonalRulesText {
    return {
        dailyLossLimitCents: optionalMoneyText(rules.dailyLossLimitCents),
        dailyProfitCapCents: optionalMoneyText(rules.dailyProfitCapCents),
        maxRiskPerTradeCents: optionalMoneyText(rules.maxRiskPerTradeCents),
        maxTradesPerDay:
            rules.maxTradesPerDay === undefined
                ? ''
                : String(rules.maxTradesPerDay),
        payoutRequestOverrideCents: optionalMoneyText(
            rules.payoutRequestOverrideCents,
        ),
        retainedCushionCents: optionalMoneyText(rules.retainedCushionCents),
    };
}

export function planTagLabel(
    { t }: AccountDetailText,
    tag: AccountPlanTag,
): string {
    return t(`form.plan.tag.${tag}`);
}

function isOfferedForIntent(plan: Plan, intent: AccountPlanIntent): boolean {
    switch (intent) {
        case AccountPlanIntent.ExistingAccount: {
            return true;
        }
        case AccountPlanIntent.NewPurchase: {
            return plan.availability !== PlanAvailability.Discontinued;
        }
    }
}

function optionalMoneyText(cents: undefined | UsdCents): string {
    return cents === undefined ? '' : usdCentsToText(cents);
}

function planTags(plan: Plan): readonly AccountPlanTag[] {
    const tags: AccountPlanTag[] = [];
    if (plan.availability === PlanAvailability.CallUpOnly) {
        tags.push(AccountPlanTag.CallUpOnly);
    }
    if (plan.availability === PlanAvailability.Discontinued) {
        tags.push(AccountPlanTag.Discontinued);
    }
    if (plan.isInstantFunded) tags.push(AccountPlanTag.InstantFunded);
    return tags;
}

function variantKey(plan: Plan): string {
    return 'variant' in plan.id ? plan.id.variant : '';
}
