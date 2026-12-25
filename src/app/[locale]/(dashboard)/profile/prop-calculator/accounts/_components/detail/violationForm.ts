import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    EntryTextKind,
    parseMoneyText,
    RuleViolationKind,
    type UsdCents,
    usdCentsToText,
} from '~/lib/prop-accounts';
import { violationCreateSchema } from '~/lib/schemas/propAccounts';

import { nullIfBlank, parsedOrIssues, UNSET_SELECT_VALUE } from './formParsing';

export const NO_LINKED_DECISION = 'none';

const violationFormShape = z.object({
    costCents: z.string(),
    decisionId: z.string(),
    kind: z.union([z.enum(RuleViolationKind), z.literal(UNSET_SELECT_VALUE)]),
    note: z.string(),
    occurredOn: z.string(),
});

export interface StoredViolationValues {
    readonly costCents: null | UsdCents;
    readonly decisionId: null | string;
    readonly kind: RuleViolationKind;
    readonly note: null | string;
    readonly occurredOn: string;
}

export type ViolationFormValues = z.input<typeof violationFormShape>;

export function emptyViolationFormValues(
    occurredOn: string,
): ViolationFormValues {
    return {
        costCents: '',
        decisionId: NO_LINKED_DECISION,
        kind: UNSET_SELECT_VALUE,
        note: '',
        occurredOn,
    };
}

export function violationEditFormValues(
    violation: StoredViolationValues,
): ViolationFormValues {
    return {
        costCents:
            violation.costCents === null
                ? ''
                : usdCentsToText(violation.costCents),
        decisionId: violation.decisionId ?? NO_LINKED_DECISION,
        kind: violation.kind,
        note: violation.note ?? '',
        occurredOn: violation.occurredOn,
    };
}

export function violationFormSchema(accountId: string) {
    return violationFormShape.transform((values, context) => {
        const cost = parseMoneyText(values.costCents);
        if (cost.kind === EntryTextKind.Invalid) {
            context.addIssue({
                code: 'custom',
                message: cost.message,
                path: ['costCents'],
            });
        }
        if (values.kind === UNSET_SELECT_VALUE) {
            context.addIssue({
                code: 'custom',
                message: errorText('propAccounts.form.violationKind'),
                path: ['kind'],
            });
        }
        if (
            cost.kind === EntryTextKind.Invalid ||
            values.kind === UNSET_SELECT_VALUE
        ) {
            return z.NEVER;
        }
        const parsed = violationCreateSchema.safeParse({
            accountId,
            costCents: cost.kind === EntryTextKind.Valid ? cost.cents : null,
            decisionId:
                values.decisionId === NO_LINKED_DECISION
                    ? null
                    : values.decisionId,
            kind: values.kind,
            note: nullIfBlank(values.note),
            occurredOn: values.occurredOn,
        });
        return parsedOrIssues(parsed, context);
    });
}
