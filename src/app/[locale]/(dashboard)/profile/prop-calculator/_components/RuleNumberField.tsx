'use client';

import { type ComponentProps, useState } from 'react';

import { useText } from '~/lib/i18n/useText';

import { CheckedField } from './CheckedField';
import { useReportInvalidInput } from './invalidInputs';
import { checkNumber, type NumberRule, numberRuleText } from './numberRule';

type RuleNumberFieldProperties = Omit<
    ComponentProps<typeof CheckedField>,
    'error' | 'isWhole' | 'onTextChange' | 'shape' | 'text'
> & {
    readonly missingText?: string;
    readonly onEmpty?: () => void;
    readonly onInvalid?: () => void;
    readonly onValid: (value: number) => void;
    readonly rule: NumberRule;
    readonly value: null | number;
};

export function RuleNumberField({
    missingText,
    onEmpty,
    onInvalid,
    onValid,
    rule,
    value,
    ...field
}: RuleNumberFieldProperties) {
    const pagesText = useText('propToolPages');
    const [refused, setRefused] = useState<null | {
        readonly text: string;
        readonly value: null | number;
    }>(null);
    if (refused !== null && refused.value !== value) setRefused(null);
    const wrongText = refused?.text ?? null;
    const isLeftEmpty = value === null && (wrongText ?? '').trim() === '';
    useReportInvalidInput(field.id, wrongText !== null && !isLeftEmpty);
    return (
        <CheckedField
            {...field}
            error={
                isLeftEmpty && missingText !== undefined
                    ? missingText
                    : wrongText === null
                      ? null
                      : numberRuleText(pagesText, rule)
            }
            isWhole={rule.isWhole}
            onTextChange={(text) => {
                const { value: checked } = checkNumber(text, rule);
                if (checked !== null) {
                    setRefused(null);
                    onValid(checked);
                    return;
                }
                if (onEmpty !== undefined && text.trim() === '') {
                    setRefused(null);
                    onEmpty();
                    return;
                }
                setRefused({ text, value });
                onInvalid?.();
            }}
            text={wrongText ?? value?.toString() ?? ''}
        />
    );
}
