'use client';

import { TypedNumberInput } from '~/components/TypedNumberInput';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldRow,
} from '~/components/ui/field';
import { WarningNote } from '~/components/WarningNote';
import { TypedNumberUnit } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';

import {
    PERSONAL_RULE_FIELDS,
    type PersonalRuleKey,
    type PersonalRulesText,
} from './accountPlanOptions';

interface PersonalRulesFieldsProperties {
    readonly errors: Partial<Record<PersonalRuleKey, string>>;
    readonly onChange: (key: PersonalRuleKey, value: string) => void;
    readonly payoutNotice: null | string;
    readonly values: PersonalRulesText;
}

export function PersonalRulesFields({
    errors,
    onChange,
    payoutNotice,
    values,
}: PersonalRulesFieldsProperties) {
    const { t } = useText('propAccountDetail');
    return (
        <FieldRow className="app-prop-accounts__personal-rules" columns={3}>
            {PERSONAL_RULE_FIELDS.map((field) => {
                const id = `personal-rule-${field.key}`;
                const hintId = `${id}-hint`;
                const noticeId = `${id}-notice`;
                const errorId = `${id}-error`;
                const error = errors[field.key];
                const notice =
                    field.key === 'payoutRequestOverrideCents'
                        ? payoutNotice
                        : null;
                const hint =
                    field.key === 'maxTradesPerDay' ||
                    field.key === 'dailyProfitCapCents'
                        ? null
                        : t(`form.personalRule.${field.key}.hint`);
                const describedBy = [
                    hint === null || error !== undefined ? null : hintId,
                    notice === null ? null : noticeId,
                    error === undefined ? null : errorId,
                ]
                    .filter((part) => part !== null)
                    .join(' ');
                return (
                    <Field data-invalid={error !== undefined} key={field.key}>
                        <FieldLabel htmlFor={id} isOptional>
                            {t(`form.personalRule.${field.key}.label`)}
                        </FieldLabel>
                        <TypedNumberInput
                            aria-describedby={
                                describedBy === '' ? undefined : describedBy
                            }
                            aria-invalid={error !== undefined}
                            id={id}
                            inputMode={field.isMoney ? 'decimal' : 'numeric'}
                            isGrouped={field.isMoney}
                            onChange={(value) => {
                                onChange(field.key, value);
                            }}
                            unit={
                                field.isMoney
                                    ? TypedNumberUnit.Dollar
                                    : undefined
                            }
                            value={values[field.key]}
                        />
                        {notice !== null && (
                            <WarningNote
                                className="text-sm/normal"
                                id={noticeId}
                                role="note"
                            >
                                {notice}
                            </WarningNote>
                        )}
                        {error !== undefined && (
                            <FieldError id={errorId}>{error}</FieldError>
                        )}
                        {hint !== null && error === undefined && (
                            <FieldDescription id={hintId}>
                                {hint}
                            </FieldDescription>
                        )}
                    </Field>
                );
            })}
        </FieldRow>
    );
}
