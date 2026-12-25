import { z } from 'zod';

import { type AccountState } from '~/lib/prop-calculator/core/AccountState';
import { type InstrumentSymbol } from '~/lib/prop-calculator/core/Instruments';
import {
    dollars,
    type Dollars,
    fraction,
    type Fraction0to1,
} from '~/lib/prop-calculator/core/lib/units';
import { type LivePlan } from '~/lib/prop-calculator/core/LivePlan';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import {
    type PositionSizingConfig,
    resolvePositionSizing,
} from '~/lib/prop-calculator/core/PositionSizing';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    isLiveModelApproximation,
    LiveApplicabilityKind,
    LiveApplicabilityNote,
    livePlanApplicability,
} from '~/lib/prop-calculator/firms';
import { deriveSubSeed, mulberry32 } from '~/lib/prop-calculator/rng';

import {
    type LiveTransferContinuation,
    LiveTransferContinuationKind,
    type LiveTransferOptions,
} from './types';
import { assertPositiveFiniteNumber, assertProbability } from './validation';

const LIVE_TRANSFER_SEED_OFFSET = 0x4c_49_56_45;

export enum LiveTransferNoteKind {
    Applicability = 'applicability',
    RequestNowTrials = 'request-now-trials',
    UnfollowedSettings = 'unfollowed-settings',
}

export type LiveTransferNote =
    | {
          readonly applicability: LiveApplicabilityNote;
          readonly kind: LiveTransferNoteKind.Applicability;
      }
    | {
          readonly kind: LiveTransferNoteKind.RequestNowTrials;
          readonly liveTrials: number;
          readonly trials: number;
      }
    | { readonly kind: LiveTransferNoteKind.UnfollowedSettings };

export const liveTransferNoteSchema = z.discriminatedUnion('kind', [
    z.strictObject({
        applicability: z.enum(LiveApplicabilityNote),
        kind: z.literal(LiveTransferNoteKind.Applicability),
    }),
    z.strictObject({
        kind: z.literal(LiveTransferNoteKind.RequestNowTrials),
        liveTrials: z.number().int().nonnegative(),
        trials: z.number().int().nonnegative(),
    }),
    z.strictObject({
        kind: z.literal(LiveTransferNoteKind.UnfollowedSettings),
    }),
]) satisfies z.ZodType<LiveTransferNote>;

const HAZARD_PERCENT_MAX_DIGITS = 8;
const HAZARD_PERCENT_TOLERANCE = 1e-9;

export interface LiveTransferDisclosure {
    readonly continuation: LiveTransferContinuationKind;
    readonly hazard: number;
    readonly notes: readonly LiveTransferNote[];
    readonly sentLiveShare: null | number;
}

export interface LiveTransferSetup {
    readonly continuation: LiveTransferContinuation | null;
    readonly cumulativePayoutLimit: Dollars | null;
    readonly hazard: Fraction0to1;
    readonly kind: LiveTransferContinuationKind;
    readonly seed: number;
}

export interface LiveTransferSetupInputs {
    readonly commission: Dollars;
    readonly fundedRrRatio: number;
    readonly fundedTradesPerDay: number;
    readonly idleDayProbability: number | undefined;
    readonly instrument: InstrumentSymbol | undefined;
    readonly liveTransferHazard: Fraction0to1 | undefined;
    readonly minRetainedCushion: number | undefined;
    readonly payoutRequestSize: number | undefined;
    readonly plan: Plan;
    readonly seed: number;
    readonly stopPoints: number | undefined;
    readonly verifiedCumulativePayoutTrigger: number | undefined;
    readonly winrate: Fraction0to1;
}

interface ResolvedLivePlan {
    readonly isApproximate: boolean;
    readonly livePlanAt: (state: AccountState) => LivePlan;
}

export function liveTransferContinuationKindFor(
    plan: Plan,
    instrument: InstrumentSymbol | undefined,
    stopPoints: number | undefined,
): LiveTransferContinuationKind {
    return continuationKindOf(modeledLiveOf(plan, instrument, stopPoints));
}

export function liveTransferContinuationKindOf(
    setup: LiveTransferSetup | null,
): LiveTransferContinuationKind {
    return setup?.kind ?? LiveTransferContinuationKind.Off;
}

export function liveTransferContinuationNotes(
    plan: Plan,
    kind: LiveTransferContinuationKind,
): readonly LiveTransferNote[] {
    switch (kind) {
        case LiveTransferContinuationKind.Modeled:
        case LiveTransferContinuationKind.ModeledApproximate: {
            const note = applicabilityNoteOf(plan);
            return [
                { kind: LiveTransferNoteKind.UnfollowedSettings },
                ...applicabilityNotes(note),
            ];
        }
        case LiveTransferContinuationKind.NotModeled: {
            const note = unverifiedApplicabilityNoteOf(plan);
            return applicabilityNotes(note);
        }
        case LiveTransferContinuationKind.Off: {
            return [];
        }
    }
}

export function liveTransferContinuationText(
    { t }: EngineText,
    kind: LiveTransferContinuationKind,
): string {
    return kind === LiveTransferContinuationKind.Off
        ? ''
        : t(`simulator.liveTransfer.continuation.${kind}`);
}

export function liveTransferDisclosureLines(
    text: EngineText,
    disclosure: LiveTransferDisclosure,
): readonly string[] {
    const { continuation, hazard, notes, sentLiveShare } = disclosure;
    return [
        text.t('simulator.liveTransfer.hazard', {
            hazard: hazardPercentDigits(text, hazard),
        }),
        ...(sentLiveShare === null
            ? []
            : [liveTransferSentLiveText(text, sentLiveShare)]),
        text.t('simulator.liveTransfer.concludingPayout'),
        liveTransferContinuationText(text, continuation),
        ...notes.map((note) => liveTransferNoteText(text, note)),
    ];
}

export function liveTransferHazardLines(
    text: EngineText,
    plan: Plan,
    hazard: Fraction0to1,
    instrument: InstrumentSymbol | undefined,
    stopPoints: number | undefined,
    sentLiveShare: null | number = null,
): readonly string[] {
    const continuation = liveTransferContinuationKindFor(
        plan,
        instrument,
        stopPoints,
    );
    return liveTransferDisclosureLines(text, {
        continuation,
        hazard,
        notes: liveTransferContinuationNotes(plan, continuation),
        sentLiveShare,
    });
}

export function liveTransferHazardPercentText(
    text: EngineText,
    hazard: number,
): string {
    return `${hazardPercentDigits(text, hazard)}%`;
}

export function liveTransferNoteText(
    { format, t }: EngineText,
    note: LiveTransferNote,
): string {
    switch (note.kind) {
        case LiveTransferNoteKind.Applicability: {
            return t(`simulator.liveTransfer.note.${note.applicability}`);
        }
        case LiveTransferNoteKind.RequestNowTrials: {
            return t('simulator.liveTransfer.requestNowTrials', {
                liveTrials: format.exact(note.liveTrials),
                trials: format.exact(note.trials),
            });
        }
        case LiveTransferNoteKind.UnfollowedSettings: {
            return t('simulator.liveTransfer.unfollowedSettings');
        }
    }
}

export function liveTransferOptionsFor(
    setup: LiveTransferSetup | null,
    trialIndex: number,
    groupIndex: number,
): LiveTransferOptions | undefined {
    if (setup === null) return undefined;
    return {
        continuation: setup.continuation,
        cumulativePayoutLimit: setup.cumulativePayoutLimit,
        hazard: setup.hazard,
        rng: mulberry32(deriveSubSeed(setup.seed, trialIndex, groupIndex)),
    };
}

export function liveTransferSentLiveText(
    { format, t }: EngineText,
    share: number,
): string {
    return t('simulator.liveTransfer.sentLive', {
        share: format.percent(share),
    });
}

export function liveTransferTimelineOptions(
    hazard: Fraction0to1 | undefined,
    seed: number,
    trialIndex: number,
    accountIndex: number,
): LiveTransferOptions | undefined {
    if (hazard === undefined || hazard === 0) return undefined;
    return {
        continuation: null,
        cumulativePayoutLimit: null,
        hazard,
        rng: mulberry32(
            deriveSubSeed(
                seed + LIVE_TRANSFER_SEED_OFFSET,
                trialIndex,
                accountIndex,
            ),
        ),
    };
}

export function resolveLiveTransferSetup(
    inputs: LiveTransferSetupInputs,
): LiveTransferSetup | null {
    const { liveTransferHazard, verifiedCumulativePayoutTrigger } = inputs;
    if (liveTransferHazard !== undefined) {
        assertProbability(liveTransferHazard, 'liveTransferHazard');
    }
    if (verifiedCumulativePayoutTrigger !== undefined) {
        assertPositiveFiniteNumber(
            verifiedCumulativePayoutTrigger,
            'verifiedCumulativePayoutTrigger',
        );
    }
    const hazard = liveTransferHazard ?? fraction(0);
    if (hazard === 0 && verifiedCumulativePayoutTrigger === undefined) {
        return null;
    }
    const continuation = continuationFor(inputs);
    return {
        continuation,
        cumulativePayoutLimit:
            verifiedCumulativePayoutTrigger === undefined
                ? null
                : dollars(verifiedCumulativePayoutTrigger),
        hazard,
        kind: liveTransferContinuationKindFor(
            inputs.plan,
            inputs.instrument,
            inputs.stopPoints,
        ),
        seed: inputs.seed + LIVE_TRANSFER_SEED_OFFSET,
    };
}

function applicabilityNoteOf(plan: Plan): LiveApplicabilityNote | null {
    const applicability = livePlanApplicability(plan.id);
    switch (applicability.kind) {
        case LiveApplicabilityKind.Builder:
        case LiveApplicabilityKind.TransitionBuilder: {
            return applicability.note;
        }
        case LiveApplicabilityKind.NotModeled: {
            return null;
        }
    }
}

function applicabilityNotes(
    applicability: LiveApplicabilityNote | null,
): readonly LiveTransferNote[] {
    return applicability === null
        ? []
        : [{ applicability, kind: LiveTransferNoteKind.Applicability }];
}

function continuationFor(
    inputs: LiveTransferSetupInputs,
): LiveTransferContinuation | null {
    const modeled = modeledLiveOf(
        inputs.plan,
        inputs.instrument,
        inputs.stopPoints,
    );
    if (modeled === null) return null;
    const { livePlan, positionSizing } = modeled;
    return {
        commission: inputs.commission,
        idleDayProbability: inputs.idleDayProbability,
        livePlanAt: livePlan.livePlanAt,
        payoutRequestSize:
            inputs.payoutRequestSize === undefined
                ? undefined
                : dollars(inputs.payoutRequestSize),
        positionSizing,
        retainedCushion: inputs.minRetainedCushion,
        rrRatio: inputs.fundedRrRatio,
        tradesPerDay: inputs.fundedTradesPerDay,
        winrate: inputs.winrate,
    };
}

function continuationKindOf(
    modeled: null | { readonly livePlan: ResolvedLivePlan },
): LiveTransferContinuationKind {
    if (modeled === null) return LiveTransferContinuationKind.NotModeled;
    return modeled.livePlan.isApproximate
        ? LiveTransferContinuationKind.ModeledApproximate
        : LiveTransferContinuationKind.Modeled;
}

function hazardPercentDigits({ format }: EngineText, hazard: number): string {
    const percent = hazard * 100;
    for (let digits = 1; digits < HAZARD_PERCENT_MAX_DIGITS; digits += 1) {
        if (
            Math.abs(Number(percent.toFixed(digits)) - percent) <
            HAZARD_PERCENT_TOLERANCE
        ) {
            return format.number(percent, digits);
        }
    }
    return format.number(percent, HAZARD_PERCENT_MAX_DIGITS);
}

function livePlanResolverFor(plan: Plan): null | ResolvedLivePlan {
    const applicability = livePlanApplicability(plan.id);
    switch (applicability.kind) {
        case LiveApplicabilityKind.Builder: {
            if (!applicability.isVerified) return null;
            return {
                isApproximate: isLiveModelApproximation(applicability),
                livePlanAt: () =>
                    applicability.builder(applicability.defaultCushionPercent),
            };
        }
        case LiveApplicabilityKind.NotModeled: {
            return null;
        }
        case LiveApplicabilityKind.TransitionBuilder: {
            const buffer = plan.payoutBufferBalance();
            if (buffer === null || !applicability.isVerified) return null;
            return {
                isApproximate: isLiveModelApproximation(applicability),
                livePlanAt: (state) =>
                    applicability.transitionBuilder(
                        applicability.defaultCushionPercent,
                        dollars(Math.max(0, state.balance - buffer)),
                    ),
            };
        }
    }
}

function modeledLiveOf(
    plan: Plan,
    instrument: InstrumentSymbol | undefined,
    stopPoints: number | undefined,
): null | {
    readonly livePlan: ResolvedLivePlan;
    readonly positionSizing: PositionSizingConfig;
} {
    const positionSizing = resolvePositionSizing(instrument, stopPoints);
    const livePlan = livePlanResolverFor(plan);
    return positionSizing === null || livePlan === null
        ? null
        : { livePlan, positionSizing };
}

function unverifiedApplicabilityNoteOf(
    plan: Plan,
): LiveApplicabilityNote | null {
    const applicability = livePlanApplicability(plan.id);
    switch (applicability.kind) {
        case LiveApplicabilityKind.Builder:
        case LiveApplicabilityKind.TransitionBuilder: {
            return applicability.isVerified ? null : applicability.note;
        }
        case LiveApplicabilityKind.NotModeled: {
            return null;
        }
    }
}
