import { z } from 'zod';

import { FirmId } from '~/lib/prop-calculator/core/FirmId';
import { fraction, fractionSchema } from '~/lib/prop-calculator/core/lib/units';
import {
    EdgeShape,
    TradeCostBasis,
    TradeSpread,
} from '~/lib/prop-calculator/replay';

import { type FarmRisk, FarmRiskKind } from './FarmPolicy';

export enum WinningDays {
    Drop = 'drop',
    Keep = 'keep',
}

const MAX_EVALS_PER_PLACE = 20;

const riskSchema = z
    .union([
        z.strictObject({ dollars: z.number().positive() }),
        z.strictObject({ roomShare: fractionSchema.refine((x) => x > 0) }),
    ])
    .transform((risk): FarmRisk =>
        'dollars' in risk
            ? { dollars: risk.dollars, kind: FarmRiskKind.Even }
            : { kind: FarmRiskKind.Room, share: risk.roomShare },
    );

const farmPlanSchema = z.strictObject({
    budgetShare: z.number().positive().default(1),
    commission: z.number().nonnegative().default(0),
    evalGiveUpBelow: z.number().nonnegative().default(0),
    evalRisk: riskSchema,
    evalsPerFreePlace: z
        .number()
        .positive()
        .max(MAX_EVALS_PER_PLACE)
        .optional(),
    firm: z.enum(FirmId),
    fundedGiveUpBelow: z.number().nonnegative().default(0),
    fundedKeepRoom: z.number().nonnegative().optional(),
    fundedRisk: riskSchema,
    payoutFromShare: fractionSchema.optional(),
    payoutLagDays: z.number().int().nonnegative().optional(),
    spread: z.enum(TradeSpread).default(TradeSpread.Copy),
    strategies: z.array(z.string().min(1)).min(1).optional(),
    streams: z.number().int().positive().max(64).default(1),
    trades: z.string().min(1).optional(),
    variant: z.string(),
    winningDays: z.enum(WinningDays).default(WinningDays.Keep),
});

export const farmCellSchema = z.strictObject({
    edgeShape: z.enum(EdgeShape).default(EdgeShape.FewerWins),
    edgeShare: fractionSchema.default(fraction(1)),
    evalsPerFreePlace: z
        .number()
        .positive()
        .max(MAX_EVALS_PER_PLACE)
        .default(1),
    extraCostR: z.number().nonnegative().default(0),
    id: z.string().min(1),
    monthlyBudget: z.number().positive().nullable().default(null),
    payoutFromShare: fractionSchema.optional(),
    plans: z.array(farmPlanSchema).min(1),
    refusalCloses: z.boolean().default(true),
    refusedShare: fractionSchema.default(fraction(0)),
    tradeCost: z.enum(TradeCostBasis).default(TradeCostBasis.Measured),
});

export type FarmCell = z.output<typeof farmCellSchema>;
export type FarmCellInput = z.input<typeof farmCellSchema>;
export type FarmCellPlan = FarmCell['plans'][number];
