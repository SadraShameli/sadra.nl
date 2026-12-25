import { z } from 'zod';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { LedgerId } from '~/lib/accounting/core/ids';
import {
    MATCH_TYPES,
    rulePatternProblem,
} from '~/lib/accounting/core/rules/matcher';
import { BOOKING_DIRECTIONS } from '~/lib/accounting/core/types';
import { CredentialRegistry } from '~/lib/accounting/credentials/index';
import { CredentialKind } from '~/lib/accounting/credentials/registry';
import { errorText } from '~/lib/i18n/ErrorText';
import { formNameSchema } from '~/lib/schemas/formText';

function hasValidAmountRange(v: {
    maxAmount?: null | number;
    minAmount?: null | number;
}): boolean {
    return (
        v.minAmount == null || v.maxAmount == null || v.minAmount <= v.maxAmount
    );
}

function hasValidDateRange(v: {
    dateFrom?: null | string;
    dateTo?: null | string;
}): boolean {
    return v.dateFrom == null || v.dateTo == null || v.dateFrom <= v.dateTo;
}

const SECRET_MIN = 8;
const SMALLEST_RULE_AMOUNT = 0.01;

const ruleAmountSchema = z.number().positive().multipleOf(SMALLEST_RULE_AMOUNT);

export const credentialKindSchema = z
    .enum(CredentialKind)
    .refine((id) => CredentialRegistry.instance.get(id) !== undefined, {
        error: (issue) =>
            errorText('accounting.credentialKindUnknown', {
                kind: String(issue.input),
            }),
    });

export const credentialMetaSchema = z.record(z.string(), z.unknown());

export interface CredentialMetaProblem {
    readonly message: string;
    readonly path: PropertyKey[];
}

export function credentialMetaProblems(
    kind: string,
    meta: Record<string, unknown>,
): CredentialMetaProblem[] {
    const descriptor = CredentialRegistry.instance.get(kind);
    const parsed = descriptor?.metaSchema.safeParse(meta);
    if (descriptor === undefined || parsed?.error === undefined) return [];
    return parsed.error.issues.map(({ message, path }) => {
        const field = descriptor.metaFields.find(({ key }) => key === path[0]);
        const isMissing = field !== undefined && meta[field.key] === undefined;
        return {
            message: isMissing
                ? errorText('accounting.metaFieldRequired', {
                      field: field.labelKey,
                  })
                : message,
            path,
        };
    });
}

function refuseMetaProblems(
    kind: string,
    meta: Record<string, unknown>,
    context: z.RefinementCtx,
): void {
    for (const { message, path } of credentialMetaProblems(kind, meta)) {
        context.addIssue({ code: 'custom', message, path: ['meta', ...path] });
    }
}

export const credentialCreateSchema = z
    .object({
        kind: credentialKindSchema,
        label: formNameSchema(64),
        meta: credentialMetaSchema.optional().default({}),
        secret: z.string().optional(),
    })
    .refine(
        (value) => {
            const requiresSecret =
                CredentialRegistry.instance.get(value.kind)?.requiresSecret !==
                false;
            return !requiresSecret || (value.secret?.length ?? 0) >= SECRET_MIN;
        },
        {
            error: errorText('accounting.secretTooShort', { min: SECRET_MIN }),
            path: ['secret'],
        },
    )
    .superRefine(({ kind, meta }, context) => {
        refuseMetaProblems(kind, meta, context);
    });
export type CredentialCreateInput = z.infer<typeof credentialCreateSchema>;

export const credentialUpdateSchema = z.object({
    id: z.uuid(),
    label: formNameSchema(64).optional(),
    meta: credentialMetaSchema.optional(),
    secret: z
        .string()
        .min(
            SECRET_MIN,
            errorText('accounting.secretTooShort', { min: SECRET_MIN }),
        )
        .optional(),
});
export type CredentialUpdateInput = z.infer<typeof credentialUpdateSchema>;

export function credentialUpdateSchemaFor(kind: string) {
    return credentialUpdateSchema.superRefine(({ meta }, context) => {
        if (meta !== undefined) refuseMetaProblems(kind, meta, context);
    });
}

export const credentialIdSchema = z.object({ id: z.uuid() });

export const ledgerReferenceSchema = z.object({
    id: z.string().min(1).transform(LedgerId),
    label: z.string(),
});

const runPlanFileInputSchema = z.object({
    content: z.string().min(1),
    credentialId: z.uuid(),
    payer: z.string().trim().min(1).max(64).optional(),
});

export const runPlanRequestSchema = z.object({
    accountingCredentialId: z.uuid().optional(),
    apiCredentialIds: z.array(z.uuid()).default([]),
    files: z.array(runPlanFileInputSchema).default([]),
    startDate: isoDateSchema,
});

export const runPushRequestSchema = z.object({
    accountingCredentialId: z.uuid(),
    runId: z.uuid(),
});

export const ruleCreateSchema = z
    .object({
        credentialId: z.uuid(),
        currency: currencyCodeSchema.nullable().optional(),
        dateFrom: isoDateSchema.nullable().optional(),
        dateTo: isoDateSchema.nullable().optional(),
        direction: z.enum(BOOKING_DIRECTIONS),
        display: z.string().min(1).max(128),
        ledger: ledgerReferenceSchema,
        match: z.string().min(1).max(256),
        matchType: z.enum(MATCH_TYPES).optional(),
        maxAmount: ruleAmountSchema.nullable().optional(),
        minAmount: ruleAmountSchema.nullable().optional(),
        taxCode: z.string().min(1).max(32),
    })
    .refine(hasValidAmountRange, {
        error: errorText('accounting.amountRangeReversed'),
        path: ['minAmount'],
    })
    .refine(hasValidDateRange, {
        error: errorText('accounting.ruleDateRangeReversed'),
        path: ['dateFrom'],
    })
    .superRefine((input, context) => {
        const problem = rulePatternProblem(
            input.matchType ?? 'contains',
            input.match,
        );
        if (problem !== null) {
            context.addIssue({
                code: 'custom',
                message: problem,
                path: ['match'],
            });
        }
    });
export type RuleCreateInput = z.infer<typeof ruleCreateSchema>;

export const ruleUpdateSchema = z
    .object({
        currency: currencyCodeSchema.nullable().optional(),
        dateFrom: isoDateSchema.nullable().optional(),
        dateTo: isoDateSchema.nullable().optional(),
        direction: z.enum(BOOKING_DIRECTIONS).optional(),
        display: z.string().min(1).max(128).optional(),
        id: z.uuid(),
        ledger: ledgerReferenceSchema.optional(),
        match: z.string().min(1).max(256).optional(),
        matchType: z.enum(MATCH_TYPES).optional(),
        maxAmount: ruleAmountSchema.nullable().optional(),
        minAmount: ruleAmountSchema.nullable().optional(),
        taxCode: z.string().min(1).max(32).optional(),
    })
    .refine(hasValidAmountRange, {
        error: errorText('accounting.amountRangeReversed'),
        path: ['minAmount'],
    })
    .refine(hasValidDateRange, {
        error: errorText('accounting.ruleDateRangeReversed'),
        path: ['dateFrom'],
    });
export type RuleUpdateInput = z.infer<typeof ruleUpdateSchema>;

export const ruleReorderSchema = z.object({
    credentialId: z.uuid(),
    orderedIds: z.array(z.uuid()).min(1),
});
export type RuleReorderInput = z.infer<typeof ruleReorderSchema>;

export const ruleBacktestSchema = z
    .object({
        credentialId: z.uuid(),
        currency: currencyCodeSchema.optional(),
        dateFrom: isoDateSchema.optional(),
        dateTo: isoDateSchema.optional(),
        direction: z.enum(BOOKING_DIRECTIONS),
        from: isoDateSchema,
        match: z.string().min(1).max(256),
        matchType: z.enum(MATCH_TYPES).optional(),
        maxAmount: ruleAmountSchema.optional(),
        minAmount: ruleAmountSchema.optional(),
        to: isoDateSchema,
    })
    .refine(hasValidAmountRange, {
        error: errorText('accounting.amountRangeReversed'),
        path: ['minAmount'],
    })
    .refine(hasValidDateRange, {
        error: errorText('accounting.ruleDateRangeReversed'),
        path: ['dateFrom'],
    });
export type RuleBacktestInput = z.infer<typeof ruleBacktestSchema>;

export const bankAccountUpsertSchema = z.object({
    credentialId: z.uuid(),
    currency: currencyCodeSchema,
    ledger: ledgerReferenceSchema,
    replacesId: z.uuid().optional(),
});
export type BankAccountUpsertInput = z.infer<typeof bankAccountUpsertSchema>;
