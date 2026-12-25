import { z } from 'zod';

import { UNSET_SELECT_VALUE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/formParsing';
import { firmColumnsFromSelectValue } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rounds/roundsModel';
import { errorText } from '~/lib/i18n/ErrorText';
import { EntryTextKind, parseMoneyText } from '~/lib/prop-accounts';

export const firmValueSchema = z.string().transform((value, context) => {
    const columns = firmColumnsFromSelectValue(value);
    if (columns !== null) return columns;
    context.addIssue({
        code: 'custom',
        message: errorText('propAccounts.accountPages.pickFirm'),
    });
    return z.NEVER;
});

export function choiceSchema<TChoice extends Readonly<Record<string, string>>>(
    choices: TChoice,
    missing: string,
) {
    return z
        .union([z.enum(choices), z.literal(UNSET_SELECT_VALUE)])
        .transform((choice, context) => {
            if (choice !== UNSET_SELECT_VALUE) return choice;
            context.addIssue({ code: 'custom', message: missing });
            return z.NEVER;
        });
}

export const optionalMoneyTextSchema = z
    .string()
    .transform((text, context) => centsOf(text, context));

export function requiredMoneyTextSchema(missing: string) {
    return z.string().transform((text, context) => {
        const cents = centsOf(text, context);
        if (cents !== null) return cents;
        context.addIssue({ code: 'custom', message: missing });
        return z.NEVER;
    });
}

function centsOf(text: string, context: z.RefinementCtx): null | number {
    const amount = parseMoneyText(text);
    switch (amount.kind) {
        case EntryTextKind.Empty: {
            return null;
        }
        case EntryTextKind.Invalid: {
            context.addIssue({ code: 'custom', message: amount.message });
            return z.NEVER;
        }
        case EntryTextKind.Valid: {
            return amount.cents;
        }
    }
}
