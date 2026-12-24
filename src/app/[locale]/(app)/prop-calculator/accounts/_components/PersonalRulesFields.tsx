'use client';

import { TypedNumberInput } from '~/components/TypedNumberInput';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';

import {
    PERSONAL_RULE_FIELDS,
    type PersonalRuleKey,
    type PersonalRulesText,
} from './accountPlanOptions';
import { MONEY_UNIT, RequirementLabel } from './RequirementLabel';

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
        <div className="app-prop-accounts__personal-rules grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                const describedBy = [
                    hintId,
                    notice === null ? null : noticeId,
                    error === undefined ? null : errorId,
                ]
                    .filter((part) => part !== null)
                    .join(' ');
                return (
                    <Field data-invalid={error !== undefined} key={field.key}>
                        <FieldLabel htmlFor={id}>
                            <RequirementLabel
                                label={t(
                                    `form.personalRule.${field.key}.label`,
                                )}
                                requirement={t('shared.requirement.optional')}
                                unit={field.isMoney ? MONEY_UNIT : undefined}
                            />
                        </FieldLabel>
                        <TypedNumberInput
                            aria-describedby={describedBy}
                            aria-invalid={error !== undefined}
                            id={id}
                            inputMode={field.isMoney ? 'decimal' : 'numeric'}
                            onChange={(value) => {
                                onChange(field.key, value);
                            }}
                            value={values[field.key]}
                        />
                        <FieldDescription id={hintId}>
                            {t(`form.personalRule.${field.key}.hint`)}
                        </FieldDescription>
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
                    </Field>
                );
            })}
        </div>
    );
}
