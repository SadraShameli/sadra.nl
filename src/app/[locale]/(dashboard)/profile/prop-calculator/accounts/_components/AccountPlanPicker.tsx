'use client';

import { useState } from 'react';
import { z } from 'zod';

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
    type PlanChoice,
    planChoicesOf,
    PlanLossLimit,
    planNameOf,
} from '~/lib/prop-accounts';
import {
    findFirm,
    NO_PLAN_OPT_INS,
    parseFirmId,
    serializePlanId,
} from '~/lib/prop-calculator';

import {
    accountFirmOptions,
    accountOptInOptions,
    type AccountPlanDraft,
    AccountPlanIntent,
    accountPlanOptions,
    type AccountPlanTag,
    accountSizeOptions,
    keepOfferedOptIns,
    planTagLabel,
} from './accountPlanOptions';
import { StoredSelectValue } from './StoredFormValues';

export enum AccountPlanPart {
    Firm = 'firm',
    Options = 'options',
    Plan = 'plan',
    Size = 'size',
}

type AccountPlanErrors = Partial<Record<AccountPlanPart, string>>;

interface AccountPlanPickerProperties {
    readonly disabled?: boolean;
    readonly errors: AccountPlanErrors;
    readonly intent?: AccountPlanIntent;
    readonly onChange: (next: AccountPlanDraft) => void;
    readonly value: AccountPlanDraft | null;
}

interface PlanSelectOption {
    readonly label: string;
    readonly tags?: readonly AccountPlanTag[];
    readonly value: string;
}

const NOTHING_CHOSEN: AccountPlanDraft = {
    accountSize: null,
    firmId: null,
    optIns: NO_PLAN_OPT_INS,
    planSerial: null,
};

export function AccountPlanPicker({
    disabled = false,
    errors,
    intent = AccountPlanIntent.ExistingAccount,
    onChange,
    value,
}: AccountPlanPickerProperties) {
    type PlanNameDraft = Partial<
        Pick<PlanChoice, 'lossLimit' | 'name' | 'payoutKind'>
    >;
    const text = useText('propAccountDetail');
    const { t } = text;
    const accountsText = useText('propAccounts');
    const [draftName, setDraftName] = useState<PlanNameDraft>({});
    const chosen = value ?? NOTHING_CHOSEN;
    const firm = chosen.firmId === null ? undefined : findFirm(chosen.firmId);
    const plan =
        chosen.planSerial === null
            ? null
            : (firm?.findPlanBySerial(chosen.planSerial) ?? null);
    const sizeOptions =
        firm === undefined ? [] : accountSizeOptions(text, firm, plan, intent);
    const planOptions =
        firm === undefined || chosen.accountSize === null
            ? []
            : accountPlanOptions(firm, intent, chosen.accountSize);
    const tagsOf = new Map(
        planOptions.map((option) => [option.planSerial, option.tags]),
    );
    const choices = planChoicesOf(
        planOptions.flatMap(
            (option) => firm?.findPlanBySerial(option.planSerial) ?? [],
        ),
    );
    const name: PlanNameDraft =
        choices.find((choice) => choice.plan === plan) ??
        planChoicesOf(firm?.plans ?? []).find(
            (choice) => choice.plan === plan,
        ) ??
        draftName;
    const named = choices.filter((choice) => choice.name === name.name);
    const payoutKinds = [
        ...new Set(named.flatMap(({ payoutKind }) => payoutKind ?? [])),
    ];
    const paid = named.filter(
        (choice) =>
            payoutKinds.length < 2 || choice.payoutKind === name.payoutKind,
    );
    const hasLossLimitChoice =
        new Set(named.map(({ lossLimit }) => lossLimit)).size > 1;
    const hasPayoutChoice = payoutKinds.length > 1;
    const optInOptions =
        plan === null ? [] : accountOptInOptions(accountsText, plan);

    const choosePlanName = (next: PlanNameDraft) => {
        setDraftName(next);
        const fitting = choices.filter(
            (choice) =>
                choice.name === next.name &&
                (next.payoutKind === undefined ||
                    choice.payoutKind === next.payoutKind) &&
                (next.lossLimit === undefined ||
                    choice.lossLimit === next.lossLimit),
        );
        const [only] = fitting.length === 1 ? fitting : [];
        onChange({
            ...chosen,
            optIns:
                only === undefined
                    ? NO_PLAN_OPT_INS
                    : keepOfferedOptIns(only.plan, chosen.optIns),
            planSerial:
                only === undefined ? null : serializePlanId(only.plan.id),
        });
    };
    const isPayoutMissing =
        plan === null && hasPayoutChoice && name.payoutKind === undefined;
    const planError = plan === null ? errors.plan : undefined;

    return (
        <FieldSet
            className="app-prop-accounts__plan-picker grid gap-4 md:grid-cols-2"
            disabled={disabled}
        >
            <FieldLegend className="sr-only">
                {t('form.plan.title')}
            </FieldLegend>
            <PlanSelect
                error={errors.firm}
                id="account-firm"
                label={t('form.plan.firm')}
                onChange={(next) => {
                    const firmId = parseFirmId(next);
                    if (firmId === undefined) return;
                    setDraftName({});
                    onChange({ ...NOTHING_CHOSEN, firmId });
                }}
                options={accountFirmOptions().map((option) => ({
                    label: option.label,
                    value: option.firmId,
                }))}
                placeholder={t('form.picker.pick')}
                value={chosen.firmId}
            />
            <PlanSelect
                disabled={firm === undefined}
                disabledValues={sizeOptions
                    .filter((option) => !option.isSelectable)
                    .map((option) => String(option.accountSize))}
                error={errors.size}
                id="account-size"
                label={t('form.plan.accountSize')}
                onChange={(next) => {
                    const accountSize = Number(next);
                    const sibling = firm?.plans.find(
                        (candidate) =>
                            candidate.id.accountSize === accountSize &&
                            plan !== null &&
                            planNameOf(candidate.label) ===
                                planNameOf(plan.label) &&
                            sizeOptions.some(
                                (option) =>
                                    option.planSerial ===
                                    serializePlanId(candidate.id),
                            ),
                    );
                    if (sibling === undefined) setDraftName({});
                    onChange({
                        ...chosen,
                        accountSize,
                        optIns:
                            sibling === undefined
                                ? NO_PLAN_OPT_INS
                                : keepOfferedOptIns(sibling, chosen.optIns),
                        planSerial:
                            sibling === undefined
                                ? null
                                : serializePlanId(sibling.id),
                    });
                }}
                options={sizeOptions.map((option) => ({
                    label: option.label,
                    value: String(option.accountSize),
                }))}
                placeholder={t('form.plan.pickSize')}
                value={
                    chosen.accountSize === null
                        ? null
                        : String(chosen.accountSize)
                }
            />
            <PlanSelect
                className={
                    hasPayoutChoice === hasLossLimitChoice
                        ? 'md:col-span-2'
                        : undefined
                }
                disabled={chosen.accountSize === null}
                error={name.name === undefined ? planError : undefined}
                id="account-plan"
                label={t('form.plan.planAndVariant')}
                onChange={(next) => {
                    choosePlanName({ name: next });
                }}
                options={[...Map.groupBy(choices, (choice) => choice.name)].map(
                    ([value_, group]) => ({
                        label: planNameOf(value_),
                        tags: sharedTags(
                            group.map(
                                (choice) =>
                                    tagsOf.get(
                                        serializePlanId(choice.plan.id),
                                    ) ?? [],
                            ),
                        ),
                        value: value_,
                    }),
                )}
                placeholder={t('form.plan.pickPlan')}
                value={name.name ?? null}
            />
            {hasPayoutChoice && (
                <PlanSelect
                    error={isPayoutMissing ? planError : undefined}
                    errorText={t('form.plan.missingPayoutKind')}
                    id="account-payout-kind"
                    label={t('form.plan.payoutKind')}
                    onChange={(next) => {
                        choosePlanName({ ...name, payoutKind: next });
                    }}
                    options={payoutKinds.map((kind) => ({
                        label: kind,
                        value: kind,
                    }))}
                    placeholder={t('form.plan.pickOne')}
                    value={name.payoutKind ?? null}
                />
            )}
            {hasLossLimitChoice && (
                <PlanSelect
                    error={isPayoutMissing ? undefined : planError}
                    errorText={t('form.plan.missingLossLimit')}
                    id="account-loss-limit"
                    label={t('form.plan.lossLimit')}
                    onChange={(next) => {
                        choosePlanName({
                            ...name,
                            lossLimit: z.enum(PlanLossLimit).parse(next),
                        });
                    }}
                    options={Object.values(PlanLossLimit)
                        .filter((limit) =>
                            paid.some((choice) => choice.lossLimit === limit),
                        )
                        .map((limit) => ({
                            label: t(`form.plan.lossLimitOption.${limit}`),
                            value: limit,
                        }))}
                    placeholder={t('form.plan.pickOne')}
                    value={name.lossLimit ?? null}
                />
            )}
            {optInOptions.length > 0 && (
                <FieldSet className="gap-2 md:col-span-2">
                    <FieldLegend variant="label">
                        {t('form.plan.options')}
                    </FieldLegend>
                    <div className="grid gap-2 md:grid-cols-2">
                        {optInOptions.map((option) => (
                            <CheckboxCard
                                aria-invalid={errors.options !== undefined}
                                checked={chosen.optIns[option.field]}
                                id={`account-opt-in-${option.optIn}`}
                                key={option.optIn}
                                label={t('form.plan.optionTakes', {
                                    option: option.label,
                                })}
                                onCheckedChange={(isChecked) => {
                                    onChange({
                                        ...chosen,
                                        optIns: {
                                            ...chosen.optIns,
                                            [option.field]: isChecked,
                                        },
                                    });
                                }}
                            />
                        ))}
                    </div>
                </FieldSet>
            )}
            {errors.options !== undefined && (
                <FieldError className="md:col-span-2">
                    {errors.options}
                </FieldError>
            )}
        </FieldSet>
    );
}

function PlanSelect({
    className,
    disabled,
    disabledValues = [],
    error,
    errorText = error,
    id,
    label,
    onChange,
    options,
    placeholder,
    value,
}: {
    readonly className?: string;
    readonly disabled?: boolean;
    readonly disabledValues?: readonly string[];
    readonly error: string | undefined;
    readonly errorText?: string;
    readonly id: string;
    readonly label: string;
    readonly onChange: (next: string) => void;
    readonly options: readonly PlanSelectOption[];
    readonly placeholder: string;
    readonly value: null | string;
}) {
    const text = useText('propAccountDetail');
    const isInvalid = error !== undefined;
    const errorId = `${id}-error`;
    return (
        <Field className={className} data-invalid={isInvalid}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Select
                disabled={disabled}
                onValueChange={(next) => {
                    if (next !== '') onChange(next);
                }}
                value={value ?? ''}
            >
                <SelectTrigger
                    aria-describedby={isInvalid ? errorId : undefined}
                    aria-invalid={isInvalid}
                    id={id}
                >
                    <StoredSelectValue placeholder={placeholder}>
                        {
                            options.find((option) => option.value === value)
                                ?.label
                        }
                    </StoredSelectValue>
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem
                            disabled={disabledValues.includes(option.value)}
                            key={option.value}
                            value={option.value}
                        >
                            <span className="flex items-center gap-2">
                                {option.label}
                                {option.tags?.map((tag) => (
                                    <Badge key={tag}>
                                        {planTagLabel(text, tag)}
                                    </Badge>
                                ))}
                            </span>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {isInvalid && <FieldError id={errorId}>{errorText}</FieldError>}
        </Field>
    );
}

function sharedTags(
    tagLists: readonly (readonly AccountPlanTag[])[],
): readonly AccountPlanTag[] {
    const [first = [], ...others] = tagLists;
    return first.filter((tag) => others.every((tags) => tags.includes(tag)));
}
