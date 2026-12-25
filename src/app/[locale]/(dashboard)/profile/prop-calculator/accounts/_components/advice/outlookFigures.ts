import { z } from 'zod';

import { AdviceSource } from '~/lib/prop-calculator/advisor';

import {
    type AdviceValueView,
    type EvSwingView,
    type RiskCandidatesView,
    ValueSectionKind,
} from './adviceValueModel';
import {
    OptimumFigureKind,
    OptimumRowStatus,
    type OptimumRowView,
} from './adviceViewModel';

export type ValueFigures = Pick<
    AdviceValueView,
    'boundaryNote' | 'candidates' | 'swings' | 'tree'
>;

const amount = z.number();
const flag = z.boolean();
const maybeAmount = amount.nullable();
const text = z.string();
const maybeText = text.nullable();

const uncertainSchema = z.object({
    standardError: maybeAmount,
    value: amount,
});

const riskSchema = z.object({
    disclosure: maybeText,
    isFallback: flag,
    label: text,
    text: text,
});

const failedSchema = z.object({
    kind: z.literal(ValueSectionKind.Failed),
    reason: text,
});

const candidateSchema = z.object({
    continuation: uncertainSchema,
    contracts: maybeAmount,
    contractsText: maybeText,
    creditFreeNetOfDurationCharge: amount,
    isDocumented: flag,
    monthlyNetCharge: amount,
    netOfDurationCharge: amount,
    rank: amount,
    risk: riskSchema,
    riskDollars: amount,
});

const candidatesSchema: z.ZodType<RiskCandidatesView> = z.object({
    creditNote: maybeText,
    isRanked: flag,
    label: text,
    liveTransferNotes: z.array(text),
    rows: z.array(candidateSchema),
    sizingNote: maybeText,
});

const bustSchema = z.object({
    rebuyLagDays: amount,
    replacementFee: amount,
});

const swingRowSchema = z.object({
    bust: bustSchema.nullable(),
    index: amount,
    lossDelta: uncertainSchema,
    risk: riskSchema,
    riskDollars: amount,
    rr: amount,
    winDelta: uncertainSchema,
    winProbability: amount,
});

const swingSchema: z.ZodType<EvSwingView> = z.union([
    failedSchema.extend({ index: amount }),
    z.object({
        index: amount,
        kind: z.literal(ValueSectionKind.NotModeled),
    }),
    z.object({
        kind: z.literal(ValueSectionKind.Ready),
        row: swingRowSchema,
    }),
]);

const candidatesSectionSchema = z.union([
    failedSchema,
    z.object({ kind: z.literal(ValueSectionKind.NotModeled) }),
    z.object({
        kind: z.literal(ValueSectionKind.Ready),
        view: candidatesSchema,
    }),
]);

const treeSchema = z.object({
    continuation: uncertainSchema,
    replacementFee: maybeAmount,
    valueAfterLoss: uncertainSchema,
    valueAfterWin: uncertainSchema,
    valueNow: uncertainSchema,
    winProbability: amount,
});

export const valueFiguresSchema: z.ZodType<ValueFigures> = z.object({
    boundaryNote: maybeText,
    candidates: candidatesSectionSchema.nullable(),
    swings: z.array(swingSchema),
    tree: treeSchema.nullable(),
});

const figureSchema = z.object({
    kind: z.enum(OptimumFigureKind),
    label: text,
    standardError: maybeAmount,
    standardErrorText: maybeText,
    value: amount,
    valueText: text,
});

const optimumSchema = z.object({
    figures: z.array(figureSchema),
    label: text,
    ladder: z.array(amount).nullable(),
    source: z.enum(AdviceSource),
    standardError: maybeAmount,
    status: z.enum(OptimumRowStatus),
    text: text,
    value: maybeAmount,
});

export const optimaFiguresSchema: z.ZodType<readonly OptimumRowView[]> =
    z.array(optimumSchema);
