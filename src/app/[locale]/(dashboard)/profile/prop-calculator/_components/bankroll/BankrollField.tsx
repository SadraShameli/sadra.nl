'use client';

import { type ReactNode } from 'react';

import { CheckedField } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CheckedField';
import {
    checkNumber,
    numberListRefusalText,
    numberRuleText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/numberRule';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { TypedNumberShape, writeTypedNumber } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';

import {
    BANKROLL_LISTS,
    BANKROLL_NUMBERS,
    type BankrollFieldId,
    type BankrollTexts,
    isBankrollListId,
    listRefusalOf,
} from './bankrollFields';
import { type BankrollFields } from './useBankrollFields';

export function BankrollField({
    children,
    fields: { change, texts },
    id,
    place,
}: {
    readonly children?: ReactNode;
    readonly fields: BankrollFields;
    readonly id: BankrollFieldId;
    readonly place?: string;
}) {
    const text = useText('propToolPages');
    const { format, t } = text;
    const isList = isBankrollListId(id);
    const { example } = isList ? BANKROLL_LISTS[id] : BANKROLL_NUMBERS[id];
    return (
        <CheckedField
            error={refusalText(text, texts, id)}
            id={['bankroll', place, id]
                .filter((part) => part !== undefined)
                .join('-')}
            info={t(`bankroll.field.${id}.info`)}
            isOptional={!isList && BANKROLL_NUMBERS[id].isOptional}
            isWhole={!isList && BANKROLL_NUMBERS[id].rule.isWhole}
            label={t(`bankroll.field.${id}.label`)}
            onTextChange={(next) => change(id, next)}
            placeholder={t('numberRule.example', {
                value: isList
                    ? writeTypedNumber(
                          format.locale,
                          example,
                          TypedNumberShape.List,
                      )
                    : format.exact(Number(example)),
            })}
            shape={isList ? TypedNumberShape.List : TypedNumberShape.Single}
            text={texts[id]}
        >
            {children}
        </CheckedField>
    );
}

function refusalText(
    text: ToolPagesText,
    texts: BankrollTexts,
    id: BankrollFieldId,
): null | string {
    if (isBankrollListId(id)) {
        const refusal = listRefusalOf(texts, id);
        return refusal === null
            ? null
            : numberListRefusalText(text, refusal, BANKROLL_LISTS[id].rule);
    }
    const { rule } = BANKROLL_NUMBERS[id];
    return checkNumber(texts[id], rule).isRefused
        ? numberRuleText(text, rule)
        : null;
}
