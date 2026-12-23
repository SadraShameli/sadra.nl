import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    type PersonalCaps,
    personalCapsSchema,
    positiveDollarsSchema,
} from '~/lib/prop-calculator/advisor/PersonalCaps';
import {
    CENT_ROUNDING_TOLERANCE_IN_CENTS,
    CENTS_PER_DOLLAR,
    type Dollars,
    InstrumentSymbol,
} from '~/lib/prop-calculator/core';

export enum LifetimePayoutCapBasis {
    LiveTriggersNotChecked = 'live-triggers-not-checked',
    VerifiedCountTrigger = 'verified-count-trigger',
    VerifiedNoCountTrigger = 'verified-no-count-trigger',
}

export enum RebuyLagBasis {
    AssumedZero = 'assumed-zero',
    Measured = 'measured',
}

export const MAX_INTRADAY_PATH_STEPS_PER_R = 200;
export const MAX_COMMISSION_PER_ROUND_TRIP = 100;

export interface EnginePolicy {
    readonly commissionPerRoundTrip: number;
    readonly fundedHorizonDays: number;
    readonly instrument?: InstrumentSymbol;
    readonly intradayPathStepsPerR?: number;
    readonly lifetimePayoutCapBasis: LifetimePayoutCapBasis;
    readonly lifetimePayoutCapOverride: null | number;
    readonly payoutRequestOverride: null | number;
    readonly personalCaps?: PersonalCaps;
    readonly personalDll?: Dollars | null;
    readonly rebuyLagBasis: RebuyLagBasis;
    readonly rebuyLagDays: number;
    readonly retainedCushionRequest: null | number;
    readonly stopPoints?: number;
}

const wholeCentDollarsSchema = z
    .number()
    .nonnegative()
    .refine(isWholeCents, { error: errorText('propEngine.policy.wholeCents') });

export const enginePolicySchema = z
    .strictObject({
        commissionPerRoundTrip: wholeCentDollarsSchema.max(
            MAX_COMMISSION_PER_ROUND_TRIP,
            {
                error: errorText('propEngine.policy.commissionTooHigh', {
                    maximum: MAX_COMMISSION_PER_ROUND_TRIP,
                }),
            },
        ),
        fundedHorizonDays: z.number().int().nonnegative(),
        instrument: z.enum(InstrumentSymbol).optional(),
        intradayPathStepsPerR: z
            .number()
            .int()
            .positive()
            .max(MAX_INTRADAY_PATH_STEPS_PER_R)
            .optional(),
        lifetimePayoutCapBasis: z.enum(LifetimePayoutCapBasis),
        lifetimePayoutCapOverride: z.number().int().positive().nullable(),
        payoutRequestOverride: wholeCentDollarsSchema
            .refine((amount) => amount > 0, {
                error: errorText('propEngine.policy.moreThanZero'),
            })
            .nullable(),
        personalCaps: personalCapsSchema.optional(),
        personalDll: positiveDollarsSchema.nullable().optional(),
        rebuyLagBasis: z.enum(RebuyLagBasis),
        rebuyLagDays: z.number().nonnegative(),
        retainedCushionRequest: wholeCentDollarsSchema.nullable(),
        stopPoints: z.number().positive().optional(),
    })
    .superRefine((policy, context) => {
        if (
            policy.stopPoints !== undefined &&
            policy.instrument === undefined
        ) {
            context.addIssue({
                code: 'custom',
                message: errorText('propEngine.policy.stopNeedsInstrument'),
                path: ['stopPoints'],
            });
        }
        const hasCountTrigger =
            policy.lifetimePayoutCapBasis ===
            LifetimePayoutCapBasis.VerifiedCountTrigger;
        if (hasCountTrigger !== (policy.lifetimePayoutCapOverride !== null)) {
            context.addIssue({
                code: 'custom',
                message: errorText(
                    hasCountTrigger
                        ? 'propEngine.policy.countTriggerNeedsCount'
                        : 'propEngine.policy.capNeedsCountTrigger',
                ),
                path: ['lifetimePayoutCapOverride'],
            });
        }
        if (
            policy.rebuyLagBasis === RebuyLagBasis.AssumedZero &&
            policy.rebuyLagDays !== 0
        ) {
            context.addIssue({
                code: 'custom',
                message: errorText('propEngine.policy.rebuyLagBasis'),
                path: ['rebuyLagDays'],
            });
        }
    }) satisfies z.ZodType<EnginePolicy>;

export function hasDayLimits(policy: EnginePolicy): boolean {
    return (
        (policy.personalCaps?.dailyProfitCap ?? null) !== null ||
        (policy.personalDll ?? null) !== null
    );
}

export function hasPersonalCaps(
    caps: PersonalCaps | undefined,
): caps is PersonalCaps {
    return (
        caps !== undefined &&
        (caps.dailyProfitCap !== null ||
            caps.maxRiskPerTrade !== null ||
            caps.maxTradesPerDay !== null)
    );
}

function isWholeCents(amount: number): boolean {
    const cents = amount * CENTS_PER_DOLLAR;
    return (
        Math.abs(cents - Math.round(cents)) <= CENT_ROUNDING_TOLERANCE_IN_CENTS
    );
}
