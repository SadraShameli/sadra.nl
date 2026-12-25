'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { parseISO } from 'date-fns';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useId, useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import {
    type ControllerRenderProps,
    useForm,
    useFormState,
    useWatch,
} from 'react-hook-form';
import { z } from 'zod';

import type { MatchType } from '~/lib/accounting/core/rules/matcher';
import type {
    BookingDirection,
    LedgerReference,
} from '~/lib/accounting/core/types';

import {
    LedgerLoadNotice,
    TaxCodeLoadNotice,
} from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingLoadNotices';
import { FormDialog } from '~/components/FormDialog';
import {
    FormControlField,
    FormSelectField,
    FormTextField,
} from '~/components/FormFields';
import { InfoNote } from '~/components/InfoNote';
import { type LoadedQuery, LoadNotice } from '~/components/LoadedContent';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '~/components/ui/collapsible';
import { DateRangePicker } from '~/components/ui/date-picker';
import { FieldError, FieldRow } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { SkeletonText } from '~/components/ui/skeleton';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import {
    MATCH_TYPES,
    rulePatternProblem,
} from '~/lib/accounting/core/rules/matcher';
import { BOOKING_DIRECTIONS } from '~/lib/accounting/core/types';
import { errorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/localDate';
import { formNameSchema, formRequiredTextSchema } from '~/lib/schemas/formText';
import { useTRPC } from '~/trpc/react';

import { CurrencyCombobox } from './CurrencyCombobox';
import { dialogModeOf, useDialogSubmitLabels } from './dialogSubmitLabels';
import { useDirectionOptions } from './DirectionBadge';
import { LedgerCombobox } from './LedgerCombobox';
import { toastError } from './toastError';
import { useSettledValue } from './useSettledValue';
import { useTaxCodes } from './useTaxCodes';

const BACKTEST_LOOKBACK_DAYS = 90;
const CENTS = 0.01;

export interface RuleFormDialogPrefill {
    direction: BookingDirection;
    match: string;
}

export interface RuleView {
    currency: null | string;
    dateFrom: null | string;
    dateTo: null | string;
    direction: BookingDirection;
    display: string;
    id: string;
    ledger: LedgerReference;
    match: string;
    matchType: MatchType;
    maxAmount: null | number;
    minAmount: null | number;
    patternProblem: null | string;
    sortOrder: number;
    taxCode: string;
}

interface RuleFormValues {
    currency: string;
    dateRange: DateRange | undefined;
    direction: BookingDirection;
    display: string;
    ledger: LedgerReference | null;
    match: string;
    matchType: MatchType;
    maxAmount: string;
    minAmount: string;
    taxCode: string;
}

const isUsableAmount = (text: string) =>
    text.trim() === '' ||
    z.number().positive().multipleOf(CENTS).safeParse(Number(text)).success;

const amountTextSchema = z.string().refine(isUsableAmount, {
    error: errorText('accounting.ruleAmountWrong'),
});

const ruleFormSchema = z
    .object({
        currency: z.string(),
        dateRange: z.custom<DateRange | undefined>(),
        direction: z.enum(BOOKING_DIRECTIONS),
        display: formNameSchema(128),
        ledger: z
            .custom<LedgerReference | null>()
            .refine((ledger) => ledger !== null, {
                error: errorText('accounting.choose.ledger'),
            }),
        match: formRequiredTextSchema(256),
        matchType: z.enum(MATCH_TYPES),
        maxAmount: amountTextSchema,
        minAmount: amountTextSchema,
        taxCode: z.string().min(1, errorText('accounting.choose.vatCode')),
    })
    .check((context) => {
        const { match, matchType, maxAmount, minAmount } = context.value;
        const problem = rulePatternProblem(matchType, match);
        if (problem !== null)
            context.issues.push({
                code: 'custom',
                input: match,
                message: problem,
                path: ['match'],
            });
        if (
            maxAmount.trim() !== '' &&
            minAmount.trim() !== '' &&
            Number(minAmount) > Number(maxAmount)
        )
            context.issues.push({
                code: 'custom',
                input: maxAmount,
                message: errorText('accounting.amountRangeReversed'),
                path: ['maxAmount'],
            });
    });

export function RuleFormDialog({
    credentialId,
    ledgerOptions,
    mode,
    onClose,
    sourceCredentialId,
}: {
    credentialId: string;
    ledgerOptions: LedgerReference[];
    mode: 'new' | RuleFormDialogPrefill | RuleView;
    onClose: () => void;
    sourceCredentialId?: string;
}) {
    const t = useTranslations('accounting.rules.form');
    const matchTypeText = useTranslations('accounting.rules.matchTypes');
    const directionOptions = useDirectionOptions();
    const api = useTRPC();
    const isEdit = mode !== 'new' && 'id' in mode;
    const submitLabels = useDialogSubmitLabels(dialogModeOf(isEdit));
    const patternProblemId = useId();
    const isPrefill = mode !== 'new' && !('id' in mode);
    const { options: taxCodeOptions } = useTaxCodes(credentialId);
    const queryClient = useQueryClient();
    const settled = () => {
        void queryClient.invalidateQueries(
            api.accounting.rules.list.queryFilter({ credentialId }),
        );
        onClose();
    };
    const create = useMutation(
        api.accounting.rules.create.mutationOptions({
            onError: toastError,
            onSuccess: settled,
        }),
    );
    const update = useMutation(
        api.accounting.rules.update.mutationOptions({
            onError: toastError,
            onSuccess: settled,
        }),
    );

    const form = useForm<RuleFormValues>({
        defaultValues: {
            currency: isEdit && mode.currency ? mode.currency : '',
            dateRange:
                isEdit && (mode.dateFrom ?? mode.dateTo)
                    ? {
                          from: mode.dateFrom
                              ? parseISO(mode.dateFrom)
                              : undefined,
                          to: mode.dateTo ? parseISO(mode.dateTo) : undefined,
                      }
                    : undefined,
            direction: isEdit || isPrefill ? mode.direction : 'OUT',
            display: isEdit ? mode.display : '',
            ledger: isEdit ? mode.ledger : null,
            match: isEdit || isPrefill ? mode.match : '',
            matchType: isEdit ? mode.matchType : 'contains',
            maxAmount:
                isEdit && mode.maxAmount != null ? String(mode.maxAmount) : '',
            minAmount:
                isEdit && mode.minAmount != null ? String(mode.minAmount) : '',
            taxCode: isEdit ? mode.taxCode : '',
        },
        resolver: zodResolver(ruleFormSchema),
    });
    const [
        currency,
        dateRange,
        direction,
        match,
        matchType,
        maxAmount,
        minAmount,
    ] = useWatch({
        control: form.control,
        name: [
            'currency',
            'dateRange',
            'direction',
            'match',
            'matchType',
            'maxAmount',
            'minAmount',
        ],
    });

    const { errors } = useFormState({ control: form.control });
    const storedPatternProblem =
        isEdit && match === mode.match && matchType === mode.matchType
            ? mode.patternProblem
            : null;
    const patternProblem =
        errors.match === undefined
            ? (rulePatternProblem(matchType, match.trim()) ??
              storedPatternProblem)
            : null;
    const hasConditionProblem =
        errors.minAmount !== undefined || errors.maxAmount !== undefined;
    const [isExpanded, setIsExpanded] = useState(
        isEdit &&
            [
                mode.currency,
                mode.dateFrom,
                mode.dateTo,
                mode.maxAmount,
                mode.minAmount,
            ].some((condition) => condition !== null),
    );
    const isPending = create.isPending || update.isPending;

    const candidate = useMemo(
        () =>
            ruleCriteria({
                currency,
                dateRange,
                direction,
                match,
                matchType,
                maxAmount,
                minAmount,
            }),
        [
            currency,
            dateRange,
            direction,
            match,
            matchType,
            maxAmount,
            minAmount,
        ],
    );
    const settledCandidate = useSettledValue(candidate);

    const today = new Date();
    const ninetyDaysAgo = new Date(today);
    ninetyDaysAgo.setDate(today.getDate() - BACKTEST_LOOKBACK_DAYS);
    const backtestQ = useQuery(
        api.accounting.rules.backtest.queryOptions(
            {
                credentialId: sourceCredentialId ?? '',
                from: localIsoDate(ninetyDaysAgo),
                to: localIsoDate(today),
                ...settledCandidate,
                currency: settledCandidate.currency ?? undefined,
                dateFrom: settledCandidate.dateFrom ?? undefined,
                dateTo: settledCandidate.dateTo ?? undefined,
                maxAmount: settledCandidate.maxAmount ?? undefined,
                minAmount: settledCandidate.minAmount ?? undefined,
            },
            {
                enabled:
                    !!sourceCredentialId &&
                    settledCandidate.match.length > 0 &&
                    rulePatternProblem(
                        settledCandidate.matchType,
                        settledCandidate.match,
                    ) === null,
            },
        ),
    );

    const submit = (values: RuleFormValues) => {
        if (values.ledger === null) return;
        const rule = {
            ...ruleCriteria(values),
            display: values.display.trim(),
            ledger: values.ledger,
            taxCode: values.taxCode,
        };
        if (isEdit) update.mutate({ id: mode.id, ...rule });
        else create.mutate({ credentialId, ...rule });
    };

    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={submit}
            pending={isPending}
            title={t(isEdit ? 'editTitle' : 'newTitle')}
            {...submitLabels}
            {...(!isEdit && { submitLabel: t('newTitle') })}
        >
            <LedgerLoadNotice credentialId={credentialId} />
            <TaxCodeLoadNotice credentialId={credentialId} />
            <FormControlField
                control={form.control}
                label={t('match')}
                name="match"
            >
                {({ describedBy, field, id, isInvalid }) => (
                    <>
                        <Input
                            aria-describedby={
                                patternProblem === null
                                    ? describedBy
                                    : patternProblemId
                            }
                            aria-invalid={isInvalid || patternProblem !== null}
                            autoComplete="off"
                            id={id}
                            onChange={field.onChange}
                            placeholder={t('matchPlaceholder')}
                            ref={field.ref}
                            value={field.value}
                        />
                        {patternProblem !== null && (
                            <FieldError id={patternProblemId}>
                                {patternProblem}
                            </FieldError>
                        )}
                    </>
                )}
            </FormControlField>
            <FieldRow isPairedOnPhone>
                <FormSelectField
                    control={form.control}
                    keyOf={(value) => value}
                    label={t('matchType')}
                    name="matchType"
                    options={MATCH_TYPES.map((value) => ({
                        label: matchTypeText(value),
                        value,
                    }))}
                />
                <FormSelectField
                    control={form.control}
                    keyOf={(value) => value}
                    label={t('direction')}
                    name="direction"
                    options={directionOptions}
                />
            </FieldRow>
            <FormTextField
                control={form.control}
                label={t('counterpart')}
                name="display"
                placeholder={t('counterpartPlaceholder')}
            />
            <FormControlField
                control={form.control}
                label={t('ledger')}
                name="ledger"
            >
                {({ describedBy, field, id, isInvalid }) => (
                    <LedgerCombobox
                        describedBy={describedBy}
                        id={id}
                        isInvalid={isInvalid}
                        onChange={field.onChange}
                        options={ledgerOptions}
                        ref={field.ref}
                        value={field.value}
                    />
                )}
            </FormControlField>
            <FormSelectField
                control={form.control}
                keyOf={(value) => value}
                label={t('vatCode')}
                name="taxCode"
                options={taxCodeOptions.map(({ code, label }) => ({
                    label,
                    value: code,
                }))}
                placeholder={t('vatCodePlaceholder')}
            />
            <Collapsible
                className="group/conditions flex flex-col gap-4"
                onOpenChange={setIsExpanded}
                open={isExpanded || hasConditionProblem}
            >
                <CollapsibleTrigger asChild>
                    <Button
                        className="w-fit"
                        size="sm"
                        type="button"
                        variant="outline"
                    >
                        {t('moreConditions')}
                        <ChevronDown
                            aria-hidden
                            className="transition-transform group-data-[state=open]/conditions:rotate-180 motion-reduce:transition-none"
                        />
                    </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="flex flex-col gap-4">
                    <FieldRow isPairedOnPhone>
                        <FormControlField
                            control={form.control}
                            isOptional
                            label={t('minAmount')}
                            name="minAmount"
                        >
                            {(control) => (
                                <AmountInput
                                    {...control}
                                    placeholder={t('minAmountPlaceholder')}
                                />
                            )}
                        </FormControlField>
                        <FormControlField
                            control={form.control}
                            isOptional
                            label={t('maxAmount')}
                            name="maxAmount"
                        >
                            {(control) => (
                                <AmountInput
                                    {...control}
                                    placeholder={t('maxAmountPlaceholder')}
                                />
                            )}
                        </FormControlField>
                    </FieldRow>
                    <FieldRow>
                        <FormControlField
                            control={form.control}
                            isOptional
                            label={t('currency')}
                            name="currency"
                        >
                            {({ field, id }) => (
                                <CurrencyCombobox
                                    id={id}
                                    isAnyAllowed
                                    onChange={field.onChange}
                                    value={field.value}
                                />
                            )}
                        </FormControlField>
                        <FormControlField
                            control={form.control}
                            isOptional
                            label={t('dateRange')}
                            name="dateRange"
                        >
                            {({ field, id }) => (
                                <DateRangePicker
                                    className="w-full"
                                    id={id}
                                    onChange={field.onChange}
                                    placeholder={t('anyDate')}
                                    value={field.value}
                                />
                            )}
                        </FormControlField>
                    </FieldRow>
                </CollapsibleContent>
            </Collapsible>
            {sourceCredentialId && match.trim().length > 0 && (
                <BacktestPreview query={backtestQ} />
            )}
        </FormDialog>
    );
}

function AmountInput({
    describedBy,
    field,
    id,
    isInvalid,
    placeholder,
}: {
    readonly describedBy: string | undefined;
    readonly field: ControllerRenderProps<
        RuleFormValues,
        'maxAmount' | 'minAmount'
    >;
    readonly id: string;
    readonly isInvalid: boolean;
    readonly placeholder: string;
}) {
    return (
        <TypedNumberInput
            {...field}
            aria-describedby={describedBy}
            aria-invalid={isInvalid}
            id={id}
            placeholder={placeholder}
        />
    );
}

function BacktestPreview({
    query,
}: {
    query: LoadedQuery & {
        data?: {
            matchCount: number;
            totalByCurrency: Record<string, number>;
            transactionCount: number;
        };
        isFetching: boolean;
    };
}) {
    const { format, t } = useText('accounting.rules.backtest');
    const loads = useTranslations('accounting.labels.loads');
    const days = String(BACKTEST_LOOKBACK_DAYS);
    if (query.isFetching && !query.data) {
        return (
            <InfoNote
                aria-busy
                aria-label={t('checking', { days })}
                role="status"
            >
                <SkeletonText className="w-64" />
            </InfoNote>
        );
    }
    if (!query.data) {
        return <LoadNotice noun={loads('rulePreview')} query={query} />;
    }
    const totals = Object.entries(query.data.totalByCurrency)
        .map(([code, amount]) => {
            const currency = currencyCodeSchema.safeParse(code);
            return currency.success
                ? format.amount(amount, currency.data)
                : `${String(amount)} ${code}`;
        })
        .join(', ');
    const values = {
        days,
        matched: String(query.data.matchCount),
        strong: (chunks: ReactNode) => <strong>{chunks}</strong>,
        total: query.data.transactionCount,
    };
    return (
        <InfoNote>
            {totals === ''
                ? t.rich('result', values)
                : t.rich('resultWithTotals', { ...values, totals })}
        </InfoNote>
    );
}

function ruleCriteria(
    values: Pick<
        RuleFormValues,
        | 'currency'
        | 'dateRange'
        | 'direction'
        | 'match'
        | 'matchType'
        | 'maxAmount'
        | 'minAmount'
    >,
) {
    const currency = values.currency.trim();
    return {
        currency: currency || null,
        dateFrom: values.dateRange?.from
            ? localIsoDate(values.dateRange.from)
            : null,
        dateTo: values.dateRange?.to ? localIsoDate(values.dateRange.to) : null,
        direction: values.direction,
        match: values.match.trim(),
        matchType: values.matchType,
        maxAmount: values.maxAmount.trim() ? Number(values.maxAmount) : null,
        minAmount: values.minAmount.trim() ? Number(values.minAmount) : null,
    };
}
