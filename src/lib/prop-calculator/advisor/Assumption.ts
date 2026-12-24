import { z } from 'zod';

import { type VerifiedCumulativeTrigger } from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    liveTransferContinuationKindFor,
    liveTransferContinuationNotes,
    liveTransferContinuationText,
    liveTransferDisclosureLines,
    type LiveTransferNote,
    liveTransferNoteSchema,
    liveTransferNoteText,
    type SimInputs,
} from '~/lib/prop-calculator/simulator';
import { LiveTransferContinuationKind } from '~/lib/prop-calculator/simulator/types';

import { AssumptionKind } from './AssumptionKind';
import { SizingAssumption } from './DocumentedSizing';
import { type PolicyCitation } from './PayoutBlockReason';

export enum AssumptionBias {
    Conservative = 'conservative',
    Neutral = 'neutral',
    Optimistic = 'optimistic',
}

export type Assumption =
    | CumulativePayoutTriggerAssumption
    | InputAssumption
    | LadderStepWidenedAssumption
    | LiveTransferHazardAssumption
    | SizingRuleAssumption;

export interface CumulativePayoutTriggerAssumption {
    readonly amount: number;
    readonly bias: AssumptionBias;
    readonly continuation: LiveTransferAssumptionContinuationKind;
    readonly kind: AssumptionKind.CumulativePayoutTriggerPriced;
    readonly notes: readonly LiveTransferNote[];
    readonly source: PolicyCitation;
}

export type CumulativePayoutTriggerInputs = Pick<
    SimInputs,
    'instrument' | 'plan' | 'stopPoints'
>;

export interface InputAssumption {
    readonly bias: AssumptionBias;
    readonly kind: InputAssumptionKind;
}

export type InputAssumptionKind = Exclude<
    AssumptionKind,
    | AssumptionKind.CumulativePayoutTriggerPriced
    | AssumptionKind.LadderStepWidened
    | AssumptionKind.LiveTransferHazard
    | AssumptionKind.SizingRule
>;

export interface LadderStepWidenedAssumption {
    readonly bias: AssumptionBias;
    readonly kind: AssumptionKind.LadderStepWidened;
    readonly step: number;
}

export type LiveTransferAssumptionInputs = Pick<
    SimInputs,
    'instrument' | 'liveTransferHazard' | 'plan' | 'stopPoints'
>;

export interface LiveTransferHazardAssumption {
    readonly bias: AssumptionBias;
    readonly continuation: LiveTransferAssumptionContinuationKind;
    readonly hazard: number;
    readonly kind: AssumptionKind.LiveTransferHazard;
    readonly notes: readonly LiveTransferNote[];
    readonly sentLiveShare: null | number;
}

export interface SizingRuleAssumption {
    readonly bias: AssumptionBias;
    readonly kind: AssumptionKind.SizingRule;
    readonly sizingAssumption: SizingAssumption;
}

type LiveTransferAssumptionContinuationKind = Exclude<
    LiveTransferContinuationKind,
    LiveTransferContinuationKind.Off
>;

const SHOWN_SHARE_STEPS = 1000;

const liveTransferAssumptionContinuationSchema = z
    .enum(LiveTransferContinuationKind)
    .exclude(['Off']);

const inputAssumptionKindSchema = z
    .enum(AssumptionKind)
    .exclude([
        'CumulativePayoutTriggerPriced',
        'LadderStepWidened',
        'LiveTransferHazard',
        'SizingRule',
    ]);

export type AssumptionTextKind = Exclude<
    AssumptionKind,
    | AssumptionKind.CumulativePayoutTriggerPriced
    | AssumptionKind.LiveTransferHazard
    | AssumptionKind.SizingRule
>;

const policyCitationSchema = z.strictObject({
    fetchedOn: z.string().min(1),
    quote: z.string().min(1),
    url: z.string().min(1),
}) satisfies z.ZodType<PolicyCitation>;

export const assumptionSchema = z.union([
    z.strictObject({
        amount: z.number().positive(),
        bias: z.enum(AssumptionBias),
        continuation: liveTransferAssumptionContinuationSchema,
        kind: z.literal(AssumptionKind.CumulativePayoutTriggerPriced),
        notes: liveTransferNoteSchema.array().readonly(),
        source: policyCitationSchema,
    }),
    z.strictObject({
        bias: z.enum(AssumptionBias),
        kind: inputAssumptionKindSchema,
    }),
    z.strictObject({
        bias: z.enum(AssumptionBias),
        kind: z.literal(AssumptionKind.LadderStepWidened),
        step: z.number().positive(),
    }),
    z.strictObject({
        bias: z.enum(AssumptionBias),
        continuation: liveTransferAssumptionContinuationSchema,
        hazard: z.number().positive().max(1),
        kind: z.literal(AssumptionKind.LiveTransferHazard),
        notes: liveTransferNoteSchema.array().readonly(),
        sentLiveShare: z.number().min(0).max(1).nullable(),
    }),
    z.strictObject({
        bias: z.enum(AssumptionBias),
        kind: z.literal(AssumptionKind.SizingRule),
        sizingAssumption: z.enum(SizingAssumption),
    }),
]) satisfies z.ZodType<Assumption>;

export function assumptionDisclosureKey(assumption: Assumption): string {
    return JSON.stringify({
        ...assumption,
        bias: null,
        ...(assumption.kind === AssumptionKind.LiveTransferHazard &&
            assumption.sentLiveShare !== null && {
                sentLiveShare: Math.round(
                    assumption.sentLiveShare * SHOWN_SHARE_STEPS,
                ),
            }),
    });
}

export function assumptionKindText(
    { t }: EngineText,
    kind: AssumptionTextKind,
): string {
    return t(`advisor.assumption.kind.${kind}`);
}

export function assumptionText(
    text: EngineText,
    assumption: Assumption,
): string {
    if (assumption.kind === AssumptionKind.CumulativePayoutTriggerPriced) {
        return cumulativePayoutTriggerText(text, assumption);
    }
    if (assumption.kind === AssumptionKind.SizingRule) {
        return text.t(
            `advisor.assumption.sizing.${assumption.sizingAssumption}`,
        );
    }
    if (assumption.kind === AssumptionKind.LiveTransferHazard) {
        return liveTransferAssumptionLines(text, assumption).join(' ');
    }
    return assumption.kind === AssumptionKind.LadderStepWidened
        ? ladderStepWidenedText(text, assumption.step)
        : assumptionKindText(text, assumption.kind);
}

export function cumulativePayoutTriggerAssumption(
    trigger: VerifiedCumulativeTrigger,
    inputs: CumulativePayoutTriggerInputs,
): CumulativePayoutTriggerAssumption {
    const { fetchedOn, quote, url } = trigger.source;
    const { instrument, plan, stopPoints } = inputs;
    const continuation = liveTransferContinuationKindFor(
        plan,
        instrument,
        stopPoints,
    );
    if (continuation === LiveTransferContinuationKind.Off) {
        throw new Error(
            'A priced cumulative trigger always has a live-transfer continuation',
        );
    }
    return {
        amount: trigger.amount,
        bias: AssumptionBias.Neutral,
        continuation,
        kind: AssumptionKind.CumulativePayoutTriggerPriced,
        notes: liveTransferContinuationNotes(plan, continuation),
        source: { fetchedOn, quote, url },
    };
}

export function inputAssumption(
    kind: InputAssumptionKind,
    bias: AssumptionBias,
): InputAssumption {
    if (!inputAssumptionKindSchema.safeParse(kind).success) {
        throw new Error(
            'A SizingRule assumption wraps a SizingAssumption, a LadderStepWidened assumption carries its step, a LiveTransferHazard assumption carries the priced hazard and a CumulativePayoutTriggerPriced assumption carries the trigger; build them with sizingRuleAssumption, ladderStepWidenedAssumption, liveTransferAssumptionOf and cumulativePayoutTriggerAssumption',
        );
    }
    return { bias, kind };
}

export function labelledAssumptionLines(
    text: EngineText,
    label: string,
    assumption: Assumption | undefined,
): readonly string[] {
    return assumption === undefined
        ? []
        : [
              text.t('advisor.assumption.labelled', {
                  assumption: assumptionText(text, assumption),
                  label,
              }),
          ];
}

export function ladderStepWidenedAssumption(
    step: number,
    bias: AssumptionBias,
): LadderStepWidenedAssumption {
    if (!(Number.isFinite(step) && step > 0)) {
        throw new Error(`A widened ladder step must be positive, got ${step}`);
    }
    return { bias, kind: AssumptionKind.LadderStepWidened, step };
}

export function ladderStepWidenedText(text: EngineText, step: number): string {
    return text.t('advisor.assumption.ladderGridStep', {
        step: text.format.currency(step),
        widened: assumptionKindText(text, AssumptionKind.LadderStepWidened),
    });
}

export function liveTransferAssumptionLines(
    text: EngineText,
    assumption: LiveTransferHazardAssumption,
): readonly string[] {
    return liveTransferDisclosureLines(text, assumption);
}

export function liveTransferAssumptionOf(
    inputs: LiveTransferAssumptionInputs,
    sentLiveShare: null | number,
): LiveTransferHazardAssumption | undefined {
    const { instrument, liveTransferHazard, plan, stopPoints } = inputs;
    if (liveTransferHazard === undefined || liveTransferHazard === 0) {
        return undefined;
    }
    const continuation = liveTransferContinuationKindFor(
        plan,
        instrument,
        stopPoints,
    );
    if (continuation === LiveTransferContinuationKind.Off) return undefined;
    return {
        bias: AssumptionBias.Neutral,
        continuation,
        hazard: liveTransferHazard,
        kind: AssumptionKind.LiveTransferHazard,
        notes: liveTransferContinuationNotes(plan, continuation),
        sentLiveShare,
    };
}

export function sizingRuleAssumption(
    sizingAssumption: SizingAssumption,
    bias: AssumptionBias,
): SizingRuleAssumption {
    return { bias, kind: AssumptionKind.SizingRule, sizingAssumption };
}

function cumulativePayoutTriggerText(
    text: EngineText,
    assumption: CumulativePayoutTriggerAssumption,
): string {
    const { amount, continuation, notes, source } = assumption;
    const { format, t } = text;
    return t('advisor.assumption.cumulativePayoutTrigger', {
        amount: format.currency(amount),
        continuation: [
            liveTransferContinuationText(text, continuation),
            ...notes.map((note) => liveTransferNoteText(text, note)),
        ].join(' '),
        fetchedOn: format.date(source.fetchedOn),
        quote: source.quote,
        url: source.url,
    });
}
