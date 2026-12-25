'use client';

import { CheckboxCard } from '~/components/ToggleCard';
import { Badge } from '~/components/ui/badge';
import {
    Field,
    FieldError,
    FieldLabel,
    FieldLegend,
    FieldSet,
} from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
} from '~/components/ui/select';
import { useText } from '~/lib/i18n/useText';
import {
    findFirm,
    type FirmId,
    NO_PLAN_OPT_INS,
    parseFirmId,
    type Plan,
    serializePlanId,
} from '~/lib/prop-calculator';

import {
    accountFirmOptions,
    accountOptInOptions,
    AccountPlanIntent,
    accountPlanOptions,
    type AccountPlanSelection,
    accountSizeOptions,
    keepOfferedOptIns,
    planTagLabel,
} from './accountPlanOptions';
import { planNameOf } from './planName';
import { StoredSelectValue } from './StoredFormValues';

const PLAN_ERRORS_ID = 'account-plan-errors';

interface AccountPlanPickerProperties {
    readonly disabled?: boolean;
    readonly errors: readonly string[];
    readonly intent?: AccountPlanIntent;
    readonly onChange: (next: AccountPlanSelection) => void;
    readonly value: AccountPlanSelection | null;
}

export function AccountPlanPicker({
    disabled = false,
    errors,
    intent = AccountPlanIntent.ExistingAccount,
    onChange,
    value,
}: AccountPlanPickerProperties) {
    const text = useText('propAccountDetail');
    const { t, writeError } = text;
    const accountsText = useText('propAccounts');
    const firm = value === null ? undefined : findFirm(value.firmId);
    const plan =
        value === null
            ? null
            : (firm?.findPlanBySerial(value.planSerial) ?? null);
    const planOptions =
        firm === undefined || value === null
            ? []
            : accountPlanOptions(firm, intent, value.accountSize);
    const sizeOptions =
        firm === undefined || plan === null
            ? []
            : accountSizeOptions(text, firm, plan, intent);
    const optInOptions =
        plan === null ? [] : accountOptInOptions(accountsText, plan);
    const hasErrors = errors.length > 0;
    const errorProperties = hasErrors
        ? { 'aria-describedby': PLAN_ERRORS_ID, 'aria-invalid': true }
        : {};

    const selectPlan = (next: Plan, firmId: FirmId) => {
        onChange({
            accountSize: next.id.accountSize,
            firmId,
            optIns: keepOfferedOptIns(next, value?.optIns ?? NO_PLAN_OPT_INS),
            planSerial: serializePlanId(next.id),
        });
    };

    return (
        <FieldSet
            className="app-prop-accounts__plan-picker grid gap-4 md:grid-cols-2"
            disabled={disabled}
        >
            <FieldLegend className="sr-only">
                {t('form.plan.title')}
            </FieldLegend>
            <Field>
                <FieldLabel htmlFor="account-firm">
                    {t('form.plan.firm')}
                </FieldLabel>
                <Select
                    onValueChange={(next) => {
                        const firmId = parseFirmId(next);
                        const nextFirm =
                            firmId === undefined ? undefined : findFirm(firmId);
                        const [firstOption] =
                            nextFirm === undefined
                                ? []
                                : accountPlanOptions(nextFirm, intent);
                        const first =
                            firstOption === undefined
                                ? undefined
                                : (nextFirm?.findPlanBySerial(
                                      firstOption.planSerial,
                                  ) ?? undefined);
                        if (firmId === undefined || first === undefined) return;
                        onChange({
                            accountSize: first.id.accountSize,
                            firmId,
                            optIns: NO_PLAN_OPT_INS,
                            planSerial: serializePlanId(first.id),
                        });
                    }}
                    value={value?.firmId ?? ''}
                >
                    <SelectTrigger id="account-firm" {...errorProperties}>
                        <StoredSelectValue placeholder={t('form.picker.pick')}>
                            {
                                accountFirmOptions().find(
                                    (option) => option.firmId === value?.firmId,
                                )?.label
                            }
                        </StoredSelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {accountFirmOptions().map((option) => (
                            <SelectItem
                                key={option.firmId}
                                value={option.firmId}
                            >
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </Field>
            <Field>
                <FieldLabel htmlFor="account-size">
                    {t('form.plan.accountSize')}
                </FieldLabel>
                <Select
                    disabled={firm === undefined}
                    onValueChange={(next) => {
                        if (value === null) return;
                        const option = sizeOptions.find(
                            (candidate) =>
                                String(candidate.accountSize) === next,
                        );
                        const sibling =
                            option?.planSerial === null ||
                            option?.planSerial === undefined
                                ? null
                                : (firm?.findPlanBySerial(option.planSerial) ??
                                  null);
                        if (sibling !== null) {
                            selectPlan(sibling, value.firmId);
                        }
                    }}
                    value={value === null ? '' : String(value.accountSize)}
                >
                    <SelectTrigger id="account-size" {...errorProperties}>
                        <StoredSelectValue>
                            {
                                sizeOptions.find(
                                    (option) =>
                                        option.accountSize ===
                                        value?.accountSize,
                                )?.label
                            }
                        </StoredSelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {sizeOptions.map((option) => (
                            <SelectItem
                                disabled={!option.isSelectable}
                                key={option.accountSize}
                                value={String(option.accountSize)}
                            >
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </Field>
            <Field className="md:col-span-2">
                <FieldLabel htmlFor="account-plan">
                    {t('form.plan.planAndVariant')}
                </FieldLabel>
                <Select
                    disabled={firm === undefined}
                    onValueChange={(next) => {
                        const nextPlan = firm?.findPlanBySerial(next) ?? null;
                        if (nextPlan !== null && value !== null)
                            selectPlan(nextPlan, value.firmId);
                    }}
                    value={value?.planSerial ?? ''}
                >
                    <SelectTrigger id="account-plan" {...errorProperties}>
                        <StoredSelectValue
                            placeholder={t('form.plan.pickPlan')}
                        >
                            {plan === null
                                ? undefined
                                : planNameOf(accountsText, plan.label)}
                        </StoredSelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {planOptions.map((option) => (
                            <SelectItem
                                key={option.planSerial}
                                value={option.planSerial}
                            >
                                <span className="flex items-center gap-2">
                                    {planNameOf(accountsText, option.label)}
                                    {option.tags.map((tag) => (
                                        <Badge key={tag}>
                                            {planTagLabel(text, tag)}
                                        </Badge>
                                    ))}
                                </span>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </Field>
            {value !== null && optInOptions.length > 0 && (
                <FieldSet className="gap-2 md:col-span-2">
                    <FieldLegend variant="label">
                        {t('form.plan.options')}
                    </FieldLegend>
                    <div className="grid gap-2 md:grid-cols-2">
                        {optInOptions.map((option) => {
                            const id = `account-opt-in-${option.optIn}`;
                            return (
                                <CheckboxCard
                                    {...errorProperties}
                                    checked={value.optIns[option.field]}
                                    id={id}
                                    key={option.optIn}
                                    label={t('form.plan.optionTakes', {
                                        option: option.label,
                                    })}
                                    onCheckedChange={(isChecked) => {
                                        onChange({
                                            ...value,
                                            optIns: {
                                                ...value.optIns,
                                                [option.field]: isChecked,
                                            },
                                        });
                                    }}
                                />
                            );
                        })}
                    </div>
                </FieldSet>
            )}
            {hasErrors && (
                <FieldError className="md:col-span-2" id={PLAN_ERRORS_ID}>
                    <ul>
                        {errors.map((error) => (
                            <li key={error}>{writeError(error)}</li>
                        ))}
                    </ul>
                </FieldError>
            )}
        </FieldSet>
    );
}
