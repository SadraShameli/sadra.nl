import { z } from 'zod';

import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import {
    type DayPolicy,
    type DayStopRule,
    DayStopRuleKind,
    InstrumentSymbol,
    parseFirmId,
    RungSizing,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import {
    CALCULATOR_SCALAR_BOUNDS,
    calculatorScalarFieldsSchema,
    CalculatorUrlParameter,
    dayPolicySchema,
    dayStopRuleSchema,
    INSTRUMENT_STOP_PAIR_RULE,
    LAB_SCENARIO_BOUNDS,
    labScenarioSchema,
    MAX_LAB_SCENARIOS,
    OBJECTIVE_URL_PARAMETER,
    objectiveUrlSchema,
    portfolioEntrySchema,
    type SavedScenarioRecord as SavedScenarioRecordSchema,
    savedScenarioRecordSchema,
    UrlFlag,
} from '~/lib/schemas/url';

import type {
    CalculatorState,
    LabLinkOutcome,
    LabScenario,
    LinkParameterOutcomes,
    PortfolioEntry,
} from './types';

import { clampNumber, clampStateToPlan } from './clamp';
import { ALL_PAGE_STATE_BLOBS, LAB_URL_PARAMETER } from './pageQuery';
import { PageStateBlob } from './toolCatalog';
import { LabLinkStatus, LinkParameter, SizingMode } from './types';

export enum ObjectiveUrlMode {
    Explicit = 'explicit',
    Natural = 'natural',
    Omitted = 'omitted',
}

enum EntryItem {
    PortfolioEntry = 'portfolioEntry',
    Scenario = 'scenario',
}

export interface EncodeStateOptions {
    readonly objectiveUrl?: ObjectiveUrlMode;
    readonly pageBlobs?: readonly PageStateBlob[];
}

export type LabLinkDecode = LabLinkOutcome & { scenarios: LabScenario[] };

type BlobDecode<T> =
    | { issue: string; status: LabLinkStatus.Rejected }
    | { status: LabLinkStatus.Absent }
    | { status: LabLinkStatus.Accepted; value: T };
interface EntryWording<Field extends string> {
    fieldRules: Readonly<Record<Field, string>>;
    item: EntryItem;
}

type ParameterRead<T> = { issue: string } | { value: T };

interface SavedScenarioDecode {
    readonly cleared: readonly LinkParameter[];
    readonly state: CalculatorState;
}

type SharedLab = Pick<CalculatorState, 'labLink' | 'labScenarios'>;

const UNREADABLE_LAB_PARAMETER = unreadableParameter(LAB_URL_PARAMETER);
const NOT_A_SCENARIO_LIST = errorText('propTools.link.notScenarioList');
const SCENARIO_COUNT_OUT_OF_RANGE = errorText('propTools.link.scenarioCount', {
    max: MAX_LAB_SCENARIOS,
});
const NOT_A_PORTFOLIO = errorText('propTools.link.notPortfolio');
const UNKNOWN_DAY_STOP = errorText('propTools.link.unknownDayStop');
const UNUSABLE_EVAL_LADDER = errorText('propTools.link.unusableEvalLadder');
const UNKNOWN_FIRM = errorText('propTools.link.unknownFirm');

const LINK_PARAMETERS: readonly LinkParameter[] = Object.values(LinkParameter);

const INSTRUMENT_SYMBOLS: readonly InstrumentSymbol[] =
    Object.values(InstrumentSymbol);

const INSTRUMENT_RULE = errorText('propTools.link.field.instrument', {
    symbols: INSTRUMENT_SYMBOLS.join(', '),
});
const STOP_POINTS_RULE = errorText('propTools.link.field.stopPoints', {
    max: CALCULATOR_SCALAR_BOUNDS.sp.max,
    min: CALCULATOR_SCALAR_BOUNDS.sp.min,
});

const LAB_ENTRY_WORDING: EntryWording<keyof LabScenario> = {
    fieldRules: {
        accounts: errorText('propTools.link.field.accounts', {
            max: LAB_SCENARIO_BOUNDS.accounts.max,
            min: LAB_SCENARIO_BOUNDS.accounts.min,
        }),
        correlation: errorText('propTools.link.field.correlation'),
        dayStop: errorText('propTools.link.field.dayStop'),
        groups: errorText('propTools.link.field.groups'),
        id: errorText('propTools.link.field.id'),
        instrument: INSTRUMENT_RULE,
        label: errorText('propTools.link.field.label'),
        riskPerTrade: errorText('propTools.link.field.riskPerTrade', {
            max: LAB_SCENARIO_BOUNDS.riskPerTrade.max,
            min: LAB_SCENARIO_BOUNDS.riskPerTrade.min,
        }),
        rrRatio: errorText('propTools.link.field.rrRatio', {
            max: CALCULATOR_SCALAR_BOUNDS.rr.max,
            min: CALCULATOR_SCALAR_BOUNDS.rr.min,
        }),
        stopPoints: STOP_POINTS_RULE,
        tradesPerDay: errorText('propTools.link.field.tradesPerDay', {
            max: CALCULATOR_SCALAR_BOUNDS.tpd.max,
            min: CALCULATOR_SCALAR_BOUNDS.tpd.min,
        }),
        winrate: errorText('propTools.link.field.winrate', {
            max: wholePercent(CALCULATOR_SCALAR_BOUNDS.wr.max),
            min: wholePercent(CALCULATOR_SCALAR_BOUNDS.wr.min),
        }),
    },
    item: EntryItem.Scenario,
};

const PORTFOLIO_ENTRY_WORDING: EntryWording<keyof PortfolioEntry> = {
    fieldRules: {
        activationDiscountPercent: discountRule('act'),
        count: errorText('propTools.link.field.count'),
        evalDiscountPercent: discountRule('eval'),
        firmId: errorText('propTools.link.field.firmId'),
        id: errorText('propTools.link.field.id'),
        instrument: INSTRUMENT_RULE,
        linkActivationDiscount: errorText(
            'propTools.link.field.linkActivationDiscount',
        ),
        monthlySubscriptionDiscountPercent: discountRule('msub'),
        planId: errorText('propTools.link.field.planId'),
        resetDiscountPercent: discountRule('rstd'),
        stopPoints: STOP_POINTS_RULE,
    },
    item: EntryItem.PortfolioEntry,
};

function base64UrlDecode(s: string): string {
    try {
        const padded =
            s.replaceAll('-', '+').replaceAll('_', '/') +
            '==='.slice((s.length + 3) % 4);
        const binary = atob(padded);
        const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index++)
            bytes[index] = binary.codePointAt(index) ?? 0;
        return new TextDecoder().decode(bytes);
    } catch {
        return '';
    }
}

function base64UrlEncode(s: string): string {
    try {
        const bytes = new TextEncoder().encode(s);
        let binary = '';
        for (const b of bytes) binary += String.fromCodePoint(b);
        return btoa(binary)
            .replaceAll('+', '-')
            .replaceAll('/', '_')
            .replace(/=+$/, '');
    } catch {
        return '';
    }
}

function decodeBlobParameter<T>(
    raw: null | string,
    unreadable: string,
    read: (parsed: unknown) => ParameterRead<T>,
): BlobDecode<T> {
    if (!raw) return { status: LabLinkStatus.Absent };
    let parsed: unknown;
    try {
        parsed = JSON.parse(base64UrlDecode(raw));
    } catch {
        return { issue: unreadable, status: LabLinkStatus.Rejected };
    }
    const result = read(parsed);
    return 'issue' in result
        ? { issue: result.issue, status: LabLinkStatus.Rejected }
        : { status: LabLinkStatus.Accepted, value: result.value };
}

function decodeLinkParameter<T>(
    parameters: URLSearchParams,
    parameter: LinkParameter,
    read: (parsed: unknown) => ParameterRead<T>,
): BlobDecode<T> {
    return decodeBlobParameter(
        parameters.get(parameter),
        unreadableParameter(parameter),
        read,
    );
}

function describeEntryIssue<Field extends string>(
    issue: z.core.$ZodIssue,
    index: number,
    { fieldRules, item }: EntryWording<Field>,
): string {
    if (issue.code === 'custom' && issue.message === INSTRUMENT_STOP_PAIR_RULE)
        return entryIssue(item, index, INSTRUMENT_STOP_PAIR_RULE);
    const [, field] = issue.path;
    return isRuleField(fieldRules, field)
        ? entryIssue(item, index, fieldRules[field])
        : errorText('propTools.link.entryInvalid', {
              item,
              position: String(index + 1),
          });
}

function describeLabLinkIssue(issues: readonly z.core.$ZodIssue[]): string {
    const [issue] = issues;
    if (!issue) return UNREADABLE_LAB_PARAMETER;
    const [index] = issue.path;
    if (typeof index !== 'number')
        return issue.code === 'too_big' || issue.code === 'too_small'
            ? SCENARIO_COUNT_OUT_OF_RANGE
            : NOT_A_SCENARIO_LIST;
    return describeEntryIssue(issue, index, LAB_ENTRY_WORDING);
}

function describePortfolioIssue(issues: readonly z.core.$ZodIssue[]): string {
    const [issue] = issues;
    const index = issue?.path[0];
    return issue && typeof index === 'number'
        ? describeEntryIssue(issue, index, PORTFOLIO_ENTRY_WORDING)
        : NOT_A_PORTFOLIO;
}

function discountRule(field: 'act' | 'eval' | 'msub' | 'rstd'): string {
    const { max, min } = CALCULATOR_SCALAR_BOUNDS[field];
    return errorText('propTools.link.discount', { field, max, min });
}

function entryIssue(item: EntryItem, index: number, issue: string): string {
    return errorText('propTools.link.entry', {
        issue: errorTextList([issue]),
        item,
        position: String(index + 1),
    });
}

function exactText(value: number, digits: number): string {
    const text = value.toFixed(digits);
    return Number(text) === value ? text : String(value);
}

function isObjectiveWritten(
    objective: SizingObjective,
    mode: ObjectiveUrlMode = ObjectiveUrlMode.Natural,
): boolean {
    switch (mode) {
        case ObjectiveUrlMode.Explicit: {
            return true;
        }
        case ObjectiveUrlMode.Natural: {
            return objective !== SizingObjective.MonthlyNet;
        }
        case ObjectiveUrlMode.Omitted: {
            return false;
        }
    }
}

function isRuleField<Field extends string>(
    fieldRules: Readonly<Record<Field, string>>,
    field: PropertyKey | undefined,
): field is Field {
    return typeof field === 'string' && Object.hasOwn(fieldRules, field);
}

function linkOutcome<T>(decoded: BlobDecode<T>): LabLinkOutcome {
    return decoded.status === LabLinkStatus.Rejected
        ? { issue: decoded.issue, status: decoded.status }
        : { status: decoded.status };
}

function parseInstrumentSymbol(raw: null | string): InstrumentSymbol | null {
    return INSTRUMENT_SYMBOLS.find((symbol) => symbol === raw) ?? null;
}

function readLabScenarios(parsed: unknown): ParameterRead<LabScenario[]> {
    const ok = labScenarioArraySchema.safeParse(parsed);
    return ok.success
        ? { value: ok.data }
        : { issue: describeLabLinkIssue(ok.error.issues) };
}

function readPortfolio(
    parsed: unknown,
    firms: readonly TradingFirm[],
): ParameterRead<PortfolioEntry[]> {
    const ok = portfolioEntryArraySchema.safeParse(parsed);
    if (!ok.success) return { issue: describePortfolioIssue(ok.error.issues) };
    const entries: PortfolioEntry[] = [];
    for (const [index, wire] of ok.data.entries()) {
        const resolved = resolvePortfolioEntry(wire, firms);
        if ('issue' in resolved)
            return {
                issue: entryIssue(
                    PORTFOLIO_ENTRY_WORDING.item,
                    index,
                    resolved.issue,
                ),
            };
        entries.push(resolved.value);
    }
    return { value: entries };
}

function readSharedLab(
    parameters: URLSearchParams,
    fallback: LabScenario[],
): SharedLab {
    const { scenarios, ...labLink } = decodeLabLink(parameters, fallback);
    return { labLink, labScenarios: scenarios };
}

function readWith<T>(
    schema: z.ZodType<T>,
    issue: string,
): (parsed: unknown) => ParameterRead<T> {
    return (parsed) => {
        const ok = schema.safeParse(parsed);
        return ok.success ? { value: ok.data } : { issue };
    };
}

function resolvePortfolioEntry(
    wire: z.infer<typeof portfolioEntrySchema>,
    firms: readonly TradingFirm[],
): ParameterRead<PortfolioEntry> {
    const wireFirmId = parseFirmId(wire.firmId);
    const firm = firms.find((f) => f.id === wireFirmId);
    if (!firm) return { issue: UNKNOWN_FIRM };
    const plan = firm.findPlanBySerial(wire.planId);
    if (!plan)
        return {
            issue: errorText('propTools.link.planNotOffered', {
                firm: firm.displayName,
            }),
        };
    return {
        value: {
            activationDiscountPercent: wire.activationDiscountPercent,
            count: wire.count,
            evalDiscountPercent: wire.evalDiscountPercent,
            firmId: firm.id,
            id: wire.id,
            instrument: wire.instrument,
            linkActivationDiscount: wire.linkActivationDiscount,
            monthlySubscriptionDiscountPercent:
                wire.monthlySubscriptionDiscountPercent,
            planId: plan.id,
            resetDiscountPercent: wire.resetDiscountPercent,
            stopPoints: wire.stopPoints,
        },
    };
}

function unreadableParameter(
    parameter: LinkParameter | typeof LAB_URL_PARAMETER,
): string {
    return errorText('propTools.link.unreadable', { parameter });
}

function urlFlag(isOn: boolean): UrlFlag {
    return isOn ? UrlFlag.On : UrlFlag.Off;
}

function valueOr<T>(decoded: BlobDecode<T>, fallback: T): T {
    return decoded.status === LabLinkStatus.Accepted ? decoded.value : fallback;
}

function wholePercent(share: number): string {
    return String(Math.round(share * 100));
}

const labScenarioArraySchema = z
    .array(labScenarioSchema)
    .min(1)
    .max(MAX_LAB_SCENARIOS);
const portfolioEntryArraySchema = z.array(portfolioEntrySchema);
const savedScenarioArraySchema = z.array(savedScenarioRecordSchema);

export function decodeLabLink(
    parameters: URLSearchParams,
    fallback: LabScenario[],
): LabLinkDecode {
    const decoded = decodeBlobParameter(
        parameters.get(LAB_URL_PARAMETER),
        UNREADABLE_LAB_PARAMETER,
        readLabScenarios,
    );
    return { ...linkOutcome(decoded), scenarios: valueOr(decoded, fallback) };
}

export function decodeSavedScenario(
    params: string,
    firms: readonly TradingFirm[],
    current: CalculatorState,
): SavedScenarioDecode {
    const parameters = new URLSearchParams(params);
    const shown = encodeState(current);
    return {
        cleared: LINK_PARAMETERS.filter(
            (parameter) => shown.has(parameter) && !parameters.has(parameter),
        ),
        state: decodeState(parameters, firms, {
            ...current,
            dayStop: { kind: DayStopRuleKind.None },
            evalDayPolicy: null,
            portfolio: [],
        }),
    };
}

export function decodeState(
    parameters: URLSearchParams,
    firms: readonly TradingFirm[],
    fallback: CalculatorState,
): CalculatorState {
    const firmId = parameters.get(CalculatorUrlParameter.Firm);
    const planSerial = parameters.get(CalculatorUrlParameter.Plan);
    const parsedFirmId = firmId ? parseFirmId(firmId) : undefined;
    const firm = parsedFirmId
        ? firms.find((f) => f.id === parsedFirmId)
        : undefined;
    const plan = firm && planSerial ? firm.findPlanBySerial(planSerial) : null;

    const scalarFields = calculatorScalarFieldsSchema.parse({
        ...Object.fromEntries(parameters),
        [CalculatorUrlParameter.IdleDayProbability]:
            parameters.get(CalculatorUrlParameter.IdleDayProbability) ??
            undefined,
    });
    const sizingMode =
        parameters.get('mode') === SizingMode.Percent
            ? SizingMode.Percent
            : SizingMode.Dollar;
    const instrument = parseInstrumentSymbol(parameters.get('instr'));
    const stopPoints =
        instrument === null
            ? null
            : clampNumber(
                  Number(parameters.get('sp')),
                  CALCULATOR_SCALAR_BOUNDS.sp.min,
                  CALCULATOR_SCALAR_BOUNDS.sp.max,
                  CALCULATOR_SCALAR_BOUNDS.sp.fallback,
              );
    const retainedCushion = parameters.has('rc')
        ? clampNumber(
              Number(parameters.get('rc')),
              CALCULATOR_SCALAR_BOUNDS.rc.min,
              CALCULATOR_SCALAR_BOUNDS.rc.max,
              CALCULATOR_SCALAR_BOUNDS.rc.fallback,
          )
        : null;
    const payoutRequestSize = parameters.has('pr')
        ? clampNumber(
              Number(parameters.get('pr')),
              CALCULATOR_SCALAR_BOUNDS.pr.min,
              CALCULATOR_SCALAR_BOUNDS.pr.max,
              CALCULATOR_SCALAR_BOUNDS.pr.fallback,
          )
        : null;
    const rungSizing =
        parameters.get('rung') === RungSizing.SkipIfUnaffordable
            ? RungSizing.SkipIfUnaffordable
            : RungSizing.CapToCushion;

    const resolvedFirm = firm ?? fallback.firm;
    const resolvedPlan = plan ?? (firm ? firm.plans[0] : null) ?? fallback.plan;

    const dayStopLink = decodeLinkParameter(
        parameters,
        LinkParameter.DayStop,
        readWith(dayStopRuleSchema, UNKNOWN_DAY_STOP),
    );
    const evalDayPolicyLink = decodeLinkParameter(
        parameters,
        LinkParameter.EvalDayPolicy,
        readWith(dayPolicySchema, UNUSABLE_EVAL_LADDER),
    );
    const portfolioLink = decodeLinkParameter(
        parameters,
        LinkParameter.Portfolio,
        (parsed) => readPortfolio(parsed, firms),
    );
    const linkParameters: LinkParameterOutcomes = {
        [LinkParameter.DayStop]: linkOutcome(dayStopLink),
        [LinkParameter.EvalDayPolicy]: linkOutcome(evalDayPolicyLink),
        [LinkParameter.Portfolio]: linkOutcome(portfolioLink),
    };

    const { labLink, labScenarios } = readSharedLab(
        parameters,
        fallback.labScenarios,
    );

    return clampStateToPlan({
        activationDiscountPercent: scalarFields.act,
        commissionPerRoundTrip: scalarFields.comm,
        copyAccounts: scalarFields.copy,
        dayStop: valueOr<DayStopRule>(dayStopLink, fallback.dayStop),
        evalDayPolicy: valueOr<DayPolicy | null>(
            evalDayPolicyLink,
            fallback.evalDayPolicy,
        ),
        evalDiscountPercent: scalarFields.eval,
        firm: resolvedFirm,
        firmMemory: fallback.firmMemory,
        fundedHorizonDays: scalarFields.fundedDays,
        idleDayProbability: scalarFields.idle,
        instrument,
        labLink,
        labScenarios,
        linkActivationDiscount: parameters.get('linkAct') === UrlFlag.On,
        linkParameters,
        liveTransferHazard: scalarFields.lth,
        maxAttempts: scalarFields.attempts,
        maxEvalDays: scalarFields.maxDays,
        monthlySubscriptionDiscountPercent: scalarFields.msub,
        objective: objectiveUrlSchema.parse(
            parameters.get(OBJECTIVE_URL_PARAMETER) ?? undefined,
        ),
        payoutRequestSize,
        plan: resolvedPlan,
        portfolio: valueOr(portfolioLink, fallback.portfolio),
        rebuyLagDays: scalarFields.rebuyLag,
        resetDiscountPercent: scalarFields.rstd,
        retainedCushion,
        riskDollars: scalarFields.rd,
        riskPercent: scalarFields.rp,
        rrRatio: scalarFields.rr,
        rungSizing,
        seed: scalarFields.seed,
        sizingMode,
        stopPoints,
        takesFundedReset:
            parameters.get(CalculatorUrlParameter.FundedReset) === UrlFlag.On,
        takesOneTimeEarlyWithdrawal:
            parameters.get(CalculatorUrlParameter.EarlyWithdrawal) ===
            UrlFlag.On,
        tradesPerDay: scalarFields.tpd,
        trials: scalarFields.trials,
        winrate: scalarFields.wr,
    });
}

export function encodeSavedScenario(
    state: CalculatorState,
    options: EncodeStateOptions = {},
): string {
    const parameters = encodeState(state, options);
    for (const parameter of LINK_PARAMETERS) {
        if (!parameters.has(parameter)) parameters.set(parameter, '');
    }
    return parameters.toString();
}

export function encodeState(
    state: CalculatorState,
    options: EncodeStateOptions = {},
): URLSearchParams {
    const p = new URLSearchParams();
    p.set(CalculatorUrlParameter.Firm, state.firm.id);
    p.set(CalculatorUrlParameter.Plan, serializePlanId(state.plan.id));
    p.set('wr', exactText(state.winrate, 3));
    p.set('rr', exactText(state.rrRatio, 2));
    p.set('tpd', String(state.tradesPerDay));
    p.set('mode', state.sizingMode);
    p.set('rd', String(state.riskDollars));
    p.set('rp', exactText(state.riskPercent, 3));
    p.set('seed', String(state.seed));
    p.set('trials', String(state.trials));
    p.set('eval', String(state.evalDiscountPercent));
    p.set('act', String(state.activationDiscountPercent));
    p.set('linkAct', urlFlag(state.linkActivationDiscount));
    p.set('msub', String(state.monthlySubscriptionDiscountPercent));
    p.set('rstd', String(state.resetDiscountPercent));
    p.set('comm', String(state.commissionPerRoundTrip));
    p.set('attempts', String(state.maxAttempts));
    p.set('copy', String(state.copyAccounts));
    p.set('maxDays', String(state.maxEvalDays));
    p.set('fundedDays', String(state.fundedHorizonDays));
    p.set(
        CalculatorUrlParameter.IdleDayProbability,
        exactText(state.idleDayProbability, 3),
    );
    if (state.liveTransferHazard > 0) {
        p.set('lth', String(state.liveTransferHazard));
    }
    if (state.rebuyLagDays > 0) {
        p.set(CalculatorUrlParameter.RebuyLagDays, String(state.rebuyLagDays));
    }
    p.set('rung', state.rungSizing);
    p.set(
        CalculatorUrlParameter.EarlyWithdrawal,
        urlFlag(state.takesOneTimeEarlyWithdrawal),
    );
    p.set(CalculatorUrlParameter.FundedReset, urlFlag(state.takesFundedReset));
    if (isObjectiveWritten(state.objective, options.objectiveUrl)) {
        p.set(OBJECTIVE_URL_PARAMETER, state.objective);
    }
    if (state.instrument !== null && state.stopPoints !== null) {
        p.set('instr', state.instrument);
        p.set('sp', String(state.stopPoints));
    }
    if (state.retainedCushion !== null) {
        p.set('rc', String(state.retainedCushion));
    }
    if (state.payoutRequestSize !== null) {
        p.set('pr', String(state.payoutRequestSize));
    }
    if (state.dayStop.kind !== DayStopRuleKind.None) {
        const ds = base64UrlEncode(JSON.stringify(state.dayStop));
        if (ds) p.set(LinkParameter.DayStop, ds);
    }
    if (state.evalDayPolicy) {
        const dp = base64UrlEncode(JSON.stringify(state.evalDayPolicy));
        if (dp) p.set(LinkParameter.EvalDayPolicy, dp);
    }
    const pageBlobs = options.pageBlobs ?? ALL_PAGE_STATE_BLOBS;
    if (
        pageBlobs.includes(PageStateBlob.LabScenarios) &&
        state.labScenarios.length > 0
    ) {
        const lab = base64UrlEncode(JSON.stringify(state.labScenarios));
        if (lab) p.set(LAB_URL_PARAMETER, lab);
    }
    if (
        pageBlobs.includes(PageStateBlob.Portfolio) &&
        state.portfolio.length > 0
    ) {
        const wire = state.portfolio.map((entry) => ({
            activationDiscountPercent: entry.activationDiscountPercent,
            count: entry.count,
            evalDiscountPercent: entry.evalDiscountPercent,
            firmId: entry.firmId,
            id: entry.id,
            instrument: entry.instrument,
            linkActivationDiscount: entry.linkActivationDiscount,
            monthlySubscriptionDiscountPercent:
                entry.monthlySubscriptionDiscountPercent,
            planId: serializePlanId(entry.planId),
            resetDiscountPercent: entry.resetDiscountPercent,
            stopPoints: entry.stopPoints,
        }));
        const pf = base64UrlEncode(JSON.stringify(wire));
        if (pf) p.set(LinkParameter.Portfolio, pf);
    }
    return p;
}

const SCENARIOS_KEY = 'propCalc.scenarios.v1';

export type SavedScenarioRecord = SavedScenarioRecordSchema;

export function loadScenarios(): SavedScenarioRecord[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = window.localStorage.getItem(SCENARIOS_KEY);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        const ok = savedScenarioArraySchema.safeParse(parsed);
        return ok.success ? ok.data : [];
    } catch {
        return [];
    }
}

export function persistScenarios(scenarios: SavedScenarioRecord[]): void {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(SCENARIOS_KEY, JSON.stringify(scenarios));
    } catch {
        return;
    }
}

export function withSharedLab(
    state: CalculatorState,
    parameters: URLSearchParams,
): CalculatorState {
    return { ...state, ...readSharedLab(parameters, state.labScenarios) };
}
