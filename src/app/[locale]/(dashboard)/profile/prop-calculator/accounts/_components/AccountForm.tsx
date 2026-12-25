'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type BaseSyntheticEvent, useId, useRef, useState } from 'react';
import {
    type Control,
    Controller,
    type FieldErrors,
    useForm,
    type UseFormReturn,
    useWatch,
} from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { SaveBar } from '~/components/dashboard';
import { DetailList } from '~/components/DetailList';
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { LoadNotice } from '~/components/LoadedContent';
import {
    BlockableLink,
    useBlockNavigationWhile,
} from '~/components/NavigationBlocker';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { CheckboxCard, SwitchCard } from '~/components/ToggleCard';
import { ToolPanel } from '~/components/ToolPanel';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldRow,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
} from '~/components/ui/select';
import { SkeletonText } from '~/components/ui/skeleton';
import { Textarea } from '~/components/ui/textarea';
import { errorMessage } from '~/lib/errorMessage';
import { errorText } from '~/lib/i18n/ErrorText';
import { useRouter } from '~/lib/i18n/navigation';
import { TypedNumberUnit } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';
import {
    AccountStage,
    accountStageLabel,
    AccountTracking,
    DashboardBalanceConvention,
    EntryTextKind,
    type ExternalFirmName,
    type FirmKey,
    FirmKeyKind,
    isEndedStatus,
    liveStartEntryIssues,
    type ModeledAccountRow,
    parseMoneyText,
    PlanKeyResolutionKind,
    planOptInsSchema,
    resolvePlanKey,
    RoundStatus,
    SnapshotField,
    type SnapshotFieldRule,
    trackedAccountOf,
    type TrackedAccountRow,
    type UsdCents,
    usdCentsText,
} from '~/lib/prop-accounts';
import { accountsMessage, accountsPartText } from '~/lib/prop-accounts/core';
import {
    FirmId,
    NO_PLAN_OPT_INS,
    type Plan,
    type PlanOptIns,
} from '~/lib/prop-calculator';
import {
    accountCreateSchema,
    MAX_ACCOUNT_LABEL_LENGTH,
} from '~/lib/schemas/propAccounts';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { AccountActionsMenu } from './AccountActionsMenu';
import { type AccountDetailText } from './AccountDetailText';
import {
    ACCOUNT_LIST_INPUT,
    accountFirmLabel,
    accountPlanLabel,
    accountStatusLabel,
    readIssuesOf,
    readOnlyAccountNotice,
} from './accountListFilters';
import {
    type AccountPlanDraft,
    AccountPlanIntent,
    type AccountStageOption,
    accountStageOptions,
    completePlanSelection,
    EMPTY_PERSONAL_RULES_TEXT,
    initialPlanSelection,
    isLiveStartBalanceShown,
    parsePersonalRulesText,
    PERSONAL_RULE_FIELDS,
    personalPayoutOverrideNotice,
    type PersonalRuleKey,
    type PersonalRulesText,
    personalRulesToText,
    usdCentsToText,
} from './accountPlanOptions';
import { AccountPlanPart, AccountPlanPicker } from './AccountPlanPicker';
import { AccountTab, accountTabRoute } from './detail/accountTabs';
import { nullIfBlank, parsedOrIssues } from './detail/formParsing';
import {
    type CreateExternalFirm,
    ExternalFirmPicker,
} from './ExternalFirmPicker';
import { FoldedPanel } from './FoldedPanel';
import { PersonalRulesFields } from './PersonalRulesFields';
import {
    ErrorNoticeTitle,
    FirmListNotice,
    QueryErrorNotice,
} from './QueryErrorNotice';
import {
    emptySnapshotFormValues,
    initialSnapshotRules,
    initialSnapshotStage,
    ledgerOnlySnapshotRules,
    parseSnapshotForm,
    parseTagsText,
    type SnapshotDraft,
    snapshotDraftWarnings,
    type SnapshotDraftWarnings,
    type SnapshotFieldIssue,
    type SnapshotFormResult,
    SnapshotFormResultKind,
    type SnapshotFormValues,
    validateSnapshotDraft,
} from './snapshotFieldRules';
import { SnapshotFields } from './SnapshotFields';
import { type SnapshotPlausibilityContext } from './snapshotPlausibilityIssues';
import {
    StoredFormValues,
    StoredSelectValue,
    useAreStoredValuesPending,
} from './StoredFormValues';

type AccountDraft = z.output<typeof accountCreateSchema>;

type AccountFormApi = UseFormReturn<AccountFormValues>;

type StoredAccount = RouterOutputs['propAccounts']['account']['get'];

type TrackedStoredAccount = TrackedAccountRow<StoredAccount>;

const CENTS_PER_DOLLAR = 100;

const NONE = 'none';

const ANY_LEDGER_SIZE = 1;

const LEDGER_ISSUE_PATHS: Readonly<Record<string, string>> = {
    accountSize: 'ledgerSize',
    externalFirmId: 'ledgerFirmId',
    firmId: 'ledgerFirmId',
};

const MORE_DETAIL_FIELDS = [
    'copyGroupId',
    'notes',
    'overrideRoundBudget',
    'replacesAccountId',
    'roundId',
    'tags',
] as const satisfies readonly (keyof AccountFormValues)[];

const NO_SNAPSHOT_WARNINGS: SnapshotDraftWarnings = {
    fieldWarnings: [],
    formWarnings: [],
};

const PLAN_FIELDS = [
    'firmId',
    'planSerial',
    'accountSize',
    'optIns',
    'stage',
] as const;

const personalRulesTextSchema = z.object({
    dailyLossLimitCents: z.string(),
    dailyProfitCapCents: z.string(),
    maxRiskPerTradeCents: z.string(),
    maxTradesPerDay: z.string(),
    payoutRequestOverrideCents: z.string(),
    retainedCushionCents: z.string(),
}) satisfies z.ZodType<PersonalRulesText>;

const accountFormSchema = z
    .object({
        accountSize: z.number().nullable(),
        copyGroupId: z.string(),
        dashboardConvention: z.enum(DashboardBalanceConvention),
        externalAlias: z.string(),
        firmId: z.enum(FirmId).nullable(),
        firstFundedTradeOn: z.string(),
        fundedOn: z.string(),
        label: z.string(),
        ledgerExternalFirmId: z.string(),
        ledgerFirmId: z.string(),
        ledgerSize: z.string(),
        liveStartBalanceCents: z.string(),
        notes: z.string(),
        optIns: planOptInsSchema,
        overrideRoundBudget: z.boolean(),
        personalRules: personalRulesTextSchema,
        planLabel: z.string(),
        planSerial: z.string().nullable(),
        purchasedOn: z.string(),
        replacesAccountId: z.string(),
        roundId: z.string(),
        stage: z.enum(AccountStage).nullable(),
        tags: z.string(),
        tracking: z.enum(AccountTracking),
    })
    .transform((values, context) => {
        for (const issue of singleLineTextIssues(values)) {
            context.addIssue({
                code: 'custom',
                message: issue.message,
                path: [issue.field],
            });
        }
        const liveStart = parseMoneyText(values.liveStartBalanceCents);
        if (liveStart.kind === EntryTextKind.Invalid) {
            context.addIssue({
                code: 'custom',
                message: liveStart.message,
                path: ['liveStartBalanceCents'],
            });
        }
        const tags = parseTagsText(values.tags);
        if (tags.kind === EntryTextKind.Invalid) {
            context.addIssue({
                code: 'custom',
                message: tags.message,
                path: ['tags'],
            });
        }
        const personalRules = parsePersonalRulesText(values.personalRules);
        for (const [key, message] of personalRules.issues) {
            context.addIssue({
                code: 'custom',
                message,
                path: ['personalRules', key],
            });
        }
        const isLedgerOnly = values.tracking === AccountTracking.LedgerOnly;
        const missingChoices = missingChoicesOf(values);
        for (const { field, message } of missingChoices) {
            context.addIssue({ code: 'custom', message, path: [field] });
        }
        const ledgerSize = isLedgerOnly
            ? wholeDollarsOf(values.ledgerSize)
            : null;
        if (isLedgerOnly && ledgerSize === null) {
            context.addIssue({
                code: 'custom',
                message: errorText('propAccounts.form.ledgerSize'),
                path: ['ledgerSize'],
            });
        }
        if (isLedgerOnly && values.planLabel.trim() === '') {
            context.addIssue({
                code: 'custom',
                message: errorText('propAccounts.form.planNameRequired'),
                path: ['planLabel'],
            });
        }
        const hasUnreadableText =
            missingChoices.length > 0 ||
            liveStart.kind === EntryTextKind.Invalid ||
            tags.kind === EntryTextKind.Invalid ||
            personalRules.issues.size > 0 ||
            (isLedgerOnly && ledgerSize === null);
        const plan = isLedgerOnly
            ? {
                  accountSize: ledgerSize ?? ANY_LEDGER_SIZE,
                  externalFirmId: nullIfBlank(values.ledgerExternalFirmId),
                  firmId: nullIfBlank(values.ledgerFirmId),
                  planLabel: values.planLabel,
                  tracking: AccountTracking.LedgerOnly,
              }
            : {
                  accountSize: values.accountSize,
                  firmId: values.firmId,
                  optIns: values.optIns,
                  planSerial: values.planSerial,
                  tracking: AccountTracking.Modeled,
              };
        const parsed = accountCreateSchema.safeParse({
            ...plan,
            copyGroupId: nullIfNone(values.copyGroupId),
            dashboardConvention: values.dashboardConvention,
            externalAlias: nullIfBlank(values.externalAlias),
            firstFundedTradeOn: nullIfBlank(values.firstFundedTradeOn),
            fundedOn: nullIfBlank(values.fundedOn),
            label: values.label,
            liveStartBalanceCents:
                liveStart.kind === EntryTextKind.Valid ? liveStart.cents : null,
            notes: nullIfBlank(values.notes),
            overrideRoundBudget: values.overrideRoundBudget,
            personalRules: personalRules.rules,
            purchasedOn: values.purchasedOn,
            replacesAccountId: nullIfNone(values.replacesAccountId),
            roundId: nullIfNone(values.roundId),
            stage: values.stage,
            tags: tags.kind === EntryTextKind.Invalid ? [] : tags.tags,
        });
        if (isLedgerOnly && !parsed.success) {
            return ledgerOnlyIssues(parsed.error.issues, context);
        }
        if (hasUnreadableText) {
            if (!parsed.success) parsedOrIssues(parsed, context);
            return z.NEVER;
        }
        const liveStartMessage = parsed.success
            ? liveStartPlausibilityMessage(parsed.data)
            : null;
        if (liveStartMessage === null) return parsedOrIssues(parsed, context);
        context.addIssue({
            code: 'custom',
            message: liveStartMessage,
            path: ['liveStartBalanceCents'],
        });
        return z.NEVER;
    });

interface AccountFormSubmit {
    readonly includeSnapshot: boolean;
    readonly isLedgerOnlySnapshot: boolean;
    readonly isSaving: boolean;
    readonly onSubmit: (event: BaseSyntheticEvent, onWrong: () => void) => void;
    readonly setIncludeSnapshot: (isIncluded: boolean) => void;
    readonly setSnapshotValue: (field: SnapshotField, value: string) => void;
    readonly snapshotFormIssues: readonly string[];
    readonly snapshotIssues: readonly SnapshotFieldIssue[];
    readonly snapshotRules: null | readonly SnapshotFieldRule[];
    readonly snapshotValues: SnapshotFormValues;
    readonly snapshotWarnings: SnapshotDraftWarnings;
}

type AccountFormValues = z.input<typeof accountFormSchema>;

interface ExternalFirmSource {
    readonly create: CreateExternalFirm;
    readonly error: null | { readonly message: string };
    readonly firms: readonly ExternalFirmName[] | undefined;
    readonly isPending: boolean;
}

interface MissingChoice {
    readonly field: 'accountSize' | 'firmId' | 'planSerial' | 'stage';
    readonly message: string;
}

type SingleLineField = Extract<
    keyof AccountFormValues,
    'externalAlias' | 'label'
>;

interface SingleLineIssue {
    readonly field: SingleLineField;
    readonly message: string;
}

export function AccountCreator({
    initialFirm,
    initialOptIns,
    initialPlan,
}: {
    initialFirm: null | string;
    initialOptIns: PlanOptIns;
    initialPlan: null | string;
}) {
    const { t } = useText('propAccountDetail');
    const externalFirms = useExternalFirms();
    const today = useTodayIsoDate();
    return (
        <>
            <FirmListNotice
                className="mb-6"
                consequence={t('form.firmsConsequence')}
                query={{
                    data: externalFirms.firms,
                    error: externalFirms.error,
                }}
            />
            <AccountForm
                defaults={blankAccountValues(
                    initialPlanSelection(
                        initialFirm,
                        initialPlan,
                        initialOptIns,
                    ),
                    null,
                    today,
                )}
                externalFirms={externalFirms.firms ?? []}
                onCreateExternalFirm={externalFirms.create}
                stored={null}
            />
        </>
    );
}

export function AccountEditor({ id }: { id: string }) {
    const text = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const accountQuery = useQuery(
        api.propAccounts.account.get.queryOptions({ id }),
    );
    const externalFirms = useExternalFirms();
    if (accountQuery.isPending) return <PendingAccountForm />;
    if (accountQuery.data === undefined) {
        return (
            <QueryErrorNotice
                query={accountQuery}
                title={ErrorNoticeTitle.Account}
                titleAs="h2"
            />
        );
    }
    const account = trackedAccountOf(accountQuery.data);
    if (externalFirms.isPending && account.externalFirmId !== null) {
        return <PendingAccountForm />;
    }
    if (
        externalFirms.error !== null &&
        externalFirms.firms === undefined &&
        account.externalFirmId !== null
    ) {
        return (
            <QueryErrorNotice
                query={externalFirms}
                title={ErrorNoticeTitle.Firms}
                titleAs="h2"
            />
        );
    }
    const knownFirms = externalFirms.firms ?? [];
    const resolution = resolvePlanKey(account);
    const issues = readIssuesOf(account, resolution);
    if (
        resolution.kind === PlanKeyResolutionKind.Unresolved ||
        issues.length > 0
    ) {
        return (
            <ReadOnlyAccount
                account={account}
                externalFirms={knownFirms}
                notice={readOnlyAccountNotice(
                    text,
                    accountsText,
                    account,
                    issues,
                )}
            />
        );
    }
    const storedFirms =
        account.externalFirmId === null ||
        knownFirms.some((firm) => firm.id === account.externalFirmId)
            ? knownFirms
            : [
                  ...knownFirms,
                  {
                      id: account.externalFirmId,
                      name: accountsPartText(
                          accountsText,
                          accountsMessage('firm.unlisted'),
                      ),
                  },
              ];
    return (
        <>
            <StaleDataNotice
                className="mb-6"
                queries={[
                    accountQuery,
                    { data: externalFirms.firms, error: externalFirms.error },
                ]}
                subject="account"
            />
            <AccountForm
                defaults={
                    account.tracking === AccountTracking.Modeled &&
                    resolution.kind === PlanKeyResolutionKind.Resolved
                        ? storedDefaults(account, resolution.plan)
                        : storedLedgerOnlyDefaults(account)
                }
                externalFirms={storedFirms}
                isOutdated={
                    accountQuery.isError || externalFirms.error !== null
                }
                onCreateExternalFirm={externalFirms.create}
                stored={account}
            />
        </>
    );
}

function AccountForm({
    defaults,
    externalFirms,
    isOutdated = false,
    onCreateExternalFirm,
    stored,
}: {
    defaults: AccountFormValues;
    externalFirms: readonly ExternalFirmName[];
    isOutdated?: boolean;
    onCreateExternalFirm: CreateExternalFirm | null;
    stored: null | StoredAccount;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const api = useTRPC();
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const groupsQuery = useQuery(
        api.propAccounts.copyGroup.list.queryOptions(),
    );
    const roundsQuery = useQuery(api.propAccounts.round.list.queryOptions());
    const form = useForm<AccountFormValues>({
        defaultValues: defaults,
        resolver: zodResolver(accountFormSchema, undefined, { raw: true }),
        shouldFocusError: false,
    });

    const isPending = useAreStoredValuesPending();
    const isCreate = stored === null && !isPending;
    const selection: AccountPlanDraft = {
        accountSize: useWatch({ control: form.control, name: 'accountSize' }),
        firmId: useWatch({ control: form.control, name: 'firmId' }),
        optIns: useWatch({ control: form.control, name: 'optIns' }),
        planSerial: useWatch({ control: form.control, name: 'planSerial' }),
    };
    const personalRulesText = useWatch({
        control: form.control,
        name: 'personalRules',
    });
    const isLedgerOnly =
        useWatch({ control: form.control, name: 'tracking' }) ===
        AccountTracking.LedgerOnly;
    const plan = isLedgerOnly ? null : planOf(selection);
    const payoutNotice =
        plan === null
            ? null
            : personalPayoutOverrideNotice(
                  text,
                  plan,
                  overrideCentsOf(personalRulesText.payoutRequestOverrideCents),
              );
    const errors = form.formState.errors;
    const personalRuleErrors = Object.fromEntries(
        PERSONAL_RULE_FIELDS.flatMap((field) => {
            const message = errors.personalRules?.[field.key]?.message;
            return message === undefined ? [] : [[field.key, message]];
        }),
    ) as Partial<Record<PersonalRuleKey, string>>;
    const otherAccounts = (accountsQuery.data ?? []).filter(
        (account) => account.id !== stored?.id,
    );
    const stage = useWatch({ control: form.control, name: 'stage' });
    const copyGroupId = useWatch({
        control: form.control,
        name: 'copyGroupId',
    });
    const fitsStage = (groupId: string, wanted: AccountStage | null) =>
        otherAccounts.every(
            (account) =>
                account.copyGroupId !== groupId ||
                account.archivedAt !== null ||
                isEndedStatus(account.status) ||
                account.stage === wanted,
        );
    const fittingGroups = (groupsQuery.data ?? []).filter(
        (group) => group.id === copyGroupId || fitsStage(group.id, stage),
    );
    const replacesAccountId = useWatch({
        control: form.control,
        name: 'replacesAccountId',
    });
    const replaceableAccounts = otherAccounts.filter(
        (account) =>
            account.id === replacesAccountId || isEndedStatus(account.status),
    );
    const submit = useAccountFormSubmit({ form, plan, stored });
    useBlockNavigationWhile(form.formState.isDirty);
    const formReference = useRef<HTMLFormElement>(null);
    const wrongCount = messageCount(errors) + submit.snapshotIssues.length;
    const hasOwnLimits = Object.values(defaults.personalRules).some(
        (value) => value !== '',
    );
    const openFirstWrongField = () => {
        setTimeout(() => {
            formReference.current
                ?.querySelector<HTMLElement>('[aria-invalid="true"]')
                ?.focus();
        }, 0);
    };

    return (
        <form
            aria-busy={isPending || undefined}
            className="app-prop-accounts__form flex flex-col gap-6"
            inert={isPending}
            noValidate
            onSubmit={(event) => {
                submit.onSubmit(event, openFirstWrongField);
            }}
            ref={formReference}
        >
            <LoadNotice noun={t('form.noun.accounts')} query={accountsQuery} />
            <LoadNotice noun={t('form.noun.copyGroups')} query={groupsQuery} />
            <LoadNotice noun={t('form.noun.rounds')} query={roundsQuery} />
            <PlanCard
                externalFirms={externalFirms}
                form={form}
                onCreateExternalFirm={onCreateExternalFirm}
                onStageChange={(next) => {
                    if (copyGroupId !== NONE && !fitsStage(copyGroupId, next)) {
                        form.setValue('copyGroupId', NONE);
                    }
                }}
                plan={plan}
                selection={selection}
                stored={stored}
            />

            <DetailsCard control={form.control} />

            {isCreate && <InitialSnapshotCard submit={submit} />}

            <MoreDetailsCard
                control={form.control}
                errors={errors}
                groups={fittingGroups}
                isInitiallyOpen={!isCreate}
                isLedgerOnly={isLedgerOnly}
                otherAccounts={replaceableAccounts}
                rounds={roundsQuery.data ?? []}
            />

            {(!isLedgerOnly || hasOwnLimits) && (
                <FoldedPanel
                    description={t('form.personalRulesDescription')}
                    hasProblem={errors.personalRules !== undefined}
                    isInitiallyOpen={!isCreate}
                    title={t('form.personalRulesTitle')}
                >
                    <PersonalRulesFields
                        errors={personalRuleErrors}
                        onChange={(key, value) => {
                            form.setValue(`personalRules.${key}`, value, {
                                shouldDirty: true,
                                shouldValidate: form.formState.isSubmitted,
                            });
                        }}
                        payoutNotice={payoutNotice}
                        values={personalRulesText}
                    />
                </FoldedPanel>
            )}

            <SaveBar
                cancel={
                    <Button asChild type="button" variant="outline">
                        <BlockableLink
                            href={
                                stored === null
                                    ? routes.propCalculator.accounts.index
                                    : routes.propCalculator.accounts.detail(
                                          stored.id,
                                      )
                            }
                        >
                            {t('form.cancel')}
                        </BlockableLink>
                    </Button>
                }
                message={
                    form.formState.isSubmitted &&
                    wrongCount > 0 && (
                        <Button
                            className="h-auto p-0 text-left whitespace-normal text-ink underline"
                            onClick={openFirstWrongField}
                            type="button"
                            variant="link"
                        >
                            {t('form.wrongFields', { count: wrongCount })}
                        </Button>
                    )
                }
                save={
                    <Button
                        disabled={submit.isSaving || isOutdated || isPending}
                        type="submit"
                    >
                        {t(isCreate ? 'form.create' : 'form.save')}
                    </Button>
                }
            />
        </form>
    );
}

function blankAccountValues(
    selection: AccountPlanDraft,
    stage: AccountStage | null,
    purchasedOn: string,
): AccountFormValues {
    return {
        ...selection,
        copyGroupId: NONE,
        dashboardConvention: DashboardBalanceConvention.Nominal,
        externalAlias: '',
        firstFundedTradeOn: '',
        fundedOn: '',
        label: '',
        ledgerExternalFirmId: '',
        ledgerFirmId: '',
        ledgerSize: '',
        liveStartBalanceCents: '',
        notes: '',
        overrideRoundBudget: false,
        personalRules: EMPTY_PERSONAL_RULES_TEXT,
        planLabel: '',
        purchasedOn,
        replacesAccountId: NONE,
        roundId: NONE,
        stage,
        tags: '',
        tracking: AccountTracking.Modeled,
    };
}

function DashboardConventionField({
    control,
    hasBalanceBelow,
}: {
    control: Control<AccountFormValues>;
    hasBalanceBelow: boolean;
}) {
    const { t } = useText('propAccountDetail');
    const formId = useId();
    return (
        <Controller
            control={control}
            name="dashboardConvention"
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`${formId}-dashboardConvention`}>
                        {t('form.convention.label')}
                    </FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-dashboardConvention`}
                        >
                            <StoredSelectValue>
                                {t(`form.convention.option.${field.value}`)}
                            </StoredSelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {Object.values(DashboardBalanceConvention).map(
                                (convention) => (
                                    <SelectItem
                                        key={convention}
                                        value={convention}
                                    >
                                        {t(
                                            `form.convention.option.${convention}`,
                                        )}
                                    </SelectItem>
                                ),
                            )}
                        </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                    {hasBalanceBelow && !fieldState.invalid && (
                        <FieldDescription>
                            {t('form.convention.hint')}
                        </FieldDescription>
                    )}
                </Field>
            )}
        />
    );
}

function DateField({
    control,
    isOptional = false,
    label,
    name,
}: {
    control: Control<AccountFormValues>;
    isOptional?: boolean;
    label: string;
    name: 'firstFundedTradeOn' | 'fundedOn' | 'purchasedOn';
}) {
    const formId = useId();
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                        htmlFor={`${formId}-${field.name}`}
                        isOptional={isOptional}
                    >
                        {label}
                    </FieldLabel>
                    <IsoDatePicker
                        aria-invalid={fieldState.invalid}
                        id={`${formId}-${field.name}`}
                        {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                </Field>
            )}
        />
    );
}

function DetailsCard({ control }: { control: Control<AccountFormValues> }) {
    const { t } = useText('propAccountDetail');
    const formId = useId();
    const stage = useWatch({ control, name: 'stage' });
    const fundedOn = useWatch({ control, name: 'fundedOn' });
    const firstFundedTradeOn = useWatch({
        control,
        name: 'firstFundedTradeOn',
    });
    const areFundedDatesShown =
        (stage !== null && stage !== AccountStage.Eval) ||
        fundedOn !== '' ||
        firstFundedTradeOn !== '';
    return (
        <ToolPanel contentClassName="gap-4" title={t('form.details.title')}>
            <FieldRow columns={3}>
                <Controller
                    control={control}
                    name="label"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-label`}>
                                {t('form.details.label')}
                            </FieldLabel>
                            <Input
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-label`}
                                {...field}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <Controller
                    control={control}
                    name="externalAlias"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <LabelWithInfo
                                htmlFor={`${formId}-externalAlias`}
                                info={t('form.details.aliasHint')}
                                isOptional
                                label={t('form.details.alias')}
                            />
                            <Input
                                aria-invalid={fieldState.invalid}
                                autoComplete="off"
                                id={`${formId}-externalAlias`}
                                {...field}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <DateField
                    control={control}
                    label={t('form.details.purchasedOn')}
                    name="purchasedOn"
                />
            </FieldRow>
            {areFundedDatesShown && (
                <FieldRow columns={2}>
                    <DateField
                        control={control}
                        isOptional
                        label={t('form.details.fundedOn')}
                        name="fundedOn"
                    />
                    <DateField
                        control={control}
                        isOptional
                        label={t('form.details.firstFundedTradeOn')}
                        name="firstFundedTradeOn"
                    />
                </FieldRow>
            )}
        </ToolPanel>
    );
}

function forgetFundedDates(
    form: AccountFormApi,
    stage: AccountStage | null,
): void {
    if (stage !== AccountStage.Eval) return;
    form.setValue('firstFundedTradeOn', '');
    form.setValue('fundedOn', '');
}

function InitialSnapshotCard({ submit }: { submit: AccountFormSubmit }) {
    const { t } = useText('propAccountDetail');
    return (
        <ToolPanel contentClassName="gap-4" title={t('form.snapshot.initial')}>
            <SwitchCard
                checked={submit.includeSnapshot}
                id="account-include-snapshot"
                label={t('form.snapshot.enterNow')}
                onCheckedChange={submit.setIncludeSnapshot}
            />
            {submit.includeSnapshot && (
                <InitialSnapshotFields submit={submit} />
            )}
        </ToolPanel>
    );
}

function InitialSnapshotFields({ submit }: { submit: AccountFormSubmit }) {
    const entry = {
        fieldWarnings: submit.snapshotWarnings.fieldWarnings,
        formIssues: submit.snapshotFormIssues,
        formWarnings: submit.snapshotWarnings.formWarnings,
        issues: submit.snapshotIssues,
        onChange: submit.setSnapshotValue,
        values: submit.snapshotValues,
    };
    if (submit.isLedgerOnlySnapshot || submit.snapshotRules === null) {
        return (
            <SnapshotFields
                {...entry}
                areOptionalFieldsFolded
                hasLedgerOnlyNotice={submit.isLedgerOnlySnapshot}
                tracking={AccountTracking.LedgerOnly}
            />
        );
    }
    return (
        <SnapshotFields
            {...entry}
            areOptionalFieldsFolded
            rules={submit.snapshotRules}
        />
    );
}

function ledgerFirmKeyOf(
    firmId: string,
    externalFirmId: string,
): FirmKey | null {
    if (firmId !== '') return { firmId, kind: FirmKeyKind.Modeled };
    return externalFirmId === ''
        ? null
        : { externalFirmId, kind: FirmKeyKind.External };
}

function ledgerOnlyIssues(
    issues: readonly z.core.$ZodIssue[],
    context: z.RefinementCtx,
): never {
    for (const issue of issues) {
        const [head, ...rest] = issue.path;
        const mapped =
            typeof head === 'string'
                ? (LEDGER_ISSUE_PATHS[head] ?? head)
                : head;
        context.addIssue({
            code: 'custom',
            message: issue.message,
            path: mapped === undefined ? [] : [mapped, ...rest],
        });
    }
    return z.NEVER;
}

function LedgerOnlyPlanFields({
    externalFirms,
    form,
    onCreateExternalFirm,
}: {
    externalFirms: readonly ExternalFirmName[];
    form: AccountFormApi;
    onCreateExternalFirm: CreateExternalFirm | null;
}) {
    const { t } = useText('propAccountDetail');
    const formId = useId();
    const firmKey = ledgerFirmKeyOf(
        useWatch({ control: form.control, name: 'ledgerFirmId' }),
        useWatch({ control: form.control, name: 'ledgerExternalFirmId' }),
    );
    const setFirm = (firmId: string, externalFirmId: string) => {
        const options = {
            shouldDirty: true,
            shouldValidate: form.formState.isSubmitted,
        };
        form.setValue('ledgerExternalFirmId', externalFirmId, options);
        form.setValue('ledgerFirmId', firmId, options);
    };
    return (
        <>
            <ExternalFirmPicker
                disabled={false}
                error={form.formState.errors.ledgerFirmId?.message ?? null}
                externalFirms={externalFirms}
                onChange={(next) => {
                    if (next === null) {
                        setFirm('', '');
                    } else if (next.kind === FirmKeyKind.External) {
                        setFirm('', next.externalFirmId);
                    } else {
                        setFirm(next.firmId, '');
                    }
                }}
                onCreate={onCreateExternalFirm}
                value={firmKey}
            />
            <FieldRow columns={2}>
                <Controller
                    control={form.control}
                    name="planLabel"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-planLabel`}>
                                {t('form.ledgerOnly.plan')}
                            </FieldLabel>
                            <Input
                                aria-invalid={fieldState.invalid}
                                autoComplete="off"
                                id={`${formId}-planLabel`}
                                {...field}
                            />
                            {fieldState.invalid ? (
                                <FieldError errors={[fieldState.error]} />
                            ) : (
                                <FieldDescription>
                                    {t('form.ledgerOnly.planHint')}
                                </FieldDescription>
                            )}
                        </Field>
                    )}
                />
                <Controller
                    control={form.control}
                    name="ledgerSize"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-ledgerSize`}>
                                {t('form.plan.accountSize')}
                            </FieldLabel>
                            <TypedNumberInput
                                aria-invalid={fieldState.invalid}
                                autoComplete="off"
                                id={`${formId}-ledgerSize`}
                                inputMode="numeric"
                                isGrouped
                                unit={TypedNumberUnit.Dollar}
                                {...field}
                            />
                            {fieldState.invalid ? (
                                <FieldError errors={[fieldState.error]} />
                            ) : (
                                <FieldDescription>
                                    {t('form.ledgerOnly.accountSizeHint')}
                                </FieldDescription>
                            )}
                        </Field>
                    )}
                />
            </FieldRow>
        </>
    );
}

function LedgerOnlySwitch({
    form,
    onToggle,
}: {
    form: AccountFormApi;
    onToggle: (isLedgerOnly: boolean) => void;
}) {
    const { t } = useText('propAccountDetail');
    const isLedgerOnly =
        useWatch({ control: form.control, name: 'tracking' }) ===
        AccountTracking.LedgerOnly;
    return (
        <SwitchCard
            checked={isLedgerOnly}
            description={isLedgerOnly ? t('form.ledgerOnly.note') : undefined}
            id="account-ledger-only"
            label={t('form.ledgerOnly.toggle')}
            onCheckedChange={(checked) => {
                form.setValue(
                    'tracking',
                    checked
                        ? AccountTracking.LedgerOnly
                        : AccountTracking.Modeled,
                    { shouldDirty: true },
                );
                onToggle(checked);
                if (!checked) return;
                form.setValue('copyGroupId', NONE);
                form.setValue('ledgerExternalFirmId', '');
                form.setValue('ledgerFirmId', '');
                form.setValue('ledgerSize', '');
                form.setValue('personalRules', EMPTY_PERSONAL_RULES_TEXT);
                form.setValue('planLabel', '');
            }}
        />
    );
}

function LiveStartBalanceField({
    control,
}: {
    control: Control<AccountFormValues>;
}) {
    const { t } = useText('propAccountDetail');
    const formId = useId();
    return (
        <Controller
            control={control}
            name="liveStartBalanceCents"
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                        htmlFor={`${formId}-liveStartBalanceCents`}
                        isOptional
                    >
                        {t('form.liveStart.label')}
                    </FieldLabel>
                    <TypedNumberInput
                        aria-invalid={fieldState.invalid}
                        id={`${formId}-liveStartBalanceCents`}
                        inputMode="decimal"
                        isGrouped
                        unit={TypedNumberUnit.Dollar}
                        {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                    {!fieldState.invalid && (
                        <FieldDescription>
                            {t('form.liveStart.hint')}
                        </FieldDescription>
                    )}
                </Field>
            )}
        />
    );
}

function liveStartCentsOf(
    stage: AccountStage | null,
    text: string,
): null | UsdCents {
    if (!isLiveStartBalanceShown(stage)) return null;
    const parsed = parseMoneyText(text);
    return parsed.kind === EntryTextKind.Valid ? parsed.cents : null;
}

function liveStartPlausibilityMessage(draft: AccountDraft): null | string {
    if (
        draft.liveStartBalanceCents === null ||
        draft.tracking === AccountTracking.LedgerOnly
    ) {
        return null;
    }
    const plan = planOf(draft);
    if (plan === null) return null;
    const issues = liveStartEntryIssues(plan, AccountStage.Live, draft);
    return issues.length === 0
        ? null
        : issues.map((issue) => issue.message).join(' ');
}

function messageCount(errors: FieldErrors<AccountFormValues>): number {
    const { optIns, personalRules, ...own } = errors;
    return [
        ...Object.values(own),
        ...Object.values(optIns ?? {}),
        ...Object.values(personalRules ?? {}),
    ].filter((entry) => typeof entry === 'object' && 'message' in entry).length;
}

function missingChoicesOf(
    values: Pick<
        AccountFormValues,
        'accountSize' | 'firmId' | 'planSerial' | 'stage' | 'tracking'
    >,
): readonly MissingChoice[] {
    const wanted: readonly MissingChoice[] = [
        { field: 'firmId', message: errorText('propAccounts.form.pickFirm') },
        {
            field: 'accountSize',
            message: errorText('propAccounts.form.pickSize'),
        },
        {
            field: 'planSerial',
            message: errorText('propAccounts.form.pickPlan'),
        },
        { field: 'stage', message: errorText('propAccounts.form.pickStage') },
    ];
    return wanted.filter(
        ({ field }) =>
            values[field] === null &&
            (field === 'stage' || values.tracking === AccountTracking.Modeled),
    );
}

function MoreDetailsCard({
    control,
    errors,
    groups,
    isInitiallyOpen,
    isLedgerOnly,
    otherAccounts,
    rounds,
}: {
    control: Control<AccountFormValues>;
    errors: FieldErrors<AccountFormValues>;
    groups: readonly { readonly id: string; readonly name: string }[];
    isInitiallyOpen: boolean;
    isLedgerOnly: boolean;
    otherAccounts: readonly { readonly id: string; readonly label: string }[];
    rounds: readonly {
        readonly id: string;
        readonly label: string;
        readonly status: RoundStatus;
    }[];
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const formId = useId();
    const roundId = useWatch({ control, name: 'roundId' });
    const isOpenRound = rounds.some(
        (round) => round.id === roundId && round.status !== RoundStatus.Closed,
    );
    return (
        <FoldedPanel
            description={t('form.details.moreDescription')}
            hasProblem={MORE_DETAIL_FIELDS.some(
                (name) => errors[name] !== undefined,
            )}
            isInitiallyOpen={isInitiallyOpen}
            title={t('form.details.more')}
        >
            <FieldRow columns={isLedgerOnly ? 2 : 3}>
                {!isLedgerOnly && (
                    <Controller
                        control={control}
                        name="copyGroupId"
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel
                                    htmlFor={`${formId}-copyGroupId`}
                                    isOptional
                                >
                                    {t('form.details.copyGroup')}
                                </FieldLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                >
                                    <SelectTrigger
                                        aria-invalid={fieldState.invalid}
                                        id={`${formId}-copyGroupId`}
                                    >
                                        <StoredSelectValue>
                                            {field.value === NONE
                                                ? t(
                                                      'form.details.copyGroupNone',
                                                  )
                                                : groups.find(
                                                      (group) =>
                                                          group.id ===
                                                          field.value,
                                                  )?.name}
                                        </StoredSelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={NONE}>
                                            {t('form.details.copyGroupNone')}
                                        </SelectItem>
                                        {groups.map((group) => (
                                            <SelectItem
                                                key={group.id}
                                                value={group.id}
                                            >
                                                {group.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError errors={[fieldState.error]} />
                                {!fieldState.invalid && (
                                    <FieldDescription>
                                        {t('form.details.copyGroupHint')}
                                    </FieldDescription>
                                )}
                            </Field>
                        )}
                    />
                )}
                <Controller
                    control={control}
                    name="roundId"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel
                                htmlFor={`${formId}-roundId`}
                                isOptional
                            >
                                {t('form.details.round')}
                            </FieldLabel>
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                            >
                                <SelectTrigger
                                    aria-invalid={fieldState.invalid}
                                    id={`${formId}-roundId`}
                                >
                                    <StoredSelectValue>
                                        {roundOptionLabel(
                                            text,
                                            field.value,
                                            rounds,
                                        )}
                                    </StoredSelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={NONE}>
                                        {t('form.details.roundNone')}
                                    </SelectItem>
                                    {rounds.map((round) => (
                                        <SelectItem
                                            disabled={
                                                round.status ===
                                                RoundStatus.Closed
                                            }
                                            key={round.id}
                                            value={round.id}
                                        >
                                            {roundOptionLabel(
                                                text,
                                                round.id,
                                                rounds,
                                            )}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FieldError errors={[fieldState.error]} />
                            {!fieldState.invalid && (
                                <FieldDescription>
                                    {t('form.details.roundHint')}
                                </FieldDescription>
                            )}
                        </Field>
                    )}
                />
                <Controller
                    control={control}
                    name="replacesAccountId"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel
                                htmlFor={`${formId}-replacesAccountId`}
                                isOptional
                            >
                                {t('form.details.replaces')}
                            </FieldLabel>
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                            >
                                <SelectTrigger
                                    aria-invalid={fieldState.invalid}
                                    id={`${formId}-replacesAccountId`}
                                >
                                    <StoredSelectValue>
                                        {field.value === NONE
                                            ? t('form.details.replacesNone')
                                            : otherAccounts.find(
                                                  (account) =>
                                                      account.id ===
                                                      field.value,
                                              )?.label}
                                    </StoredSelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={NONE}>
                                        {t('form.details.replacesNone')}
                                    </SelectItem>
                                    {otherAccounts.map((account) => (
                                        <SelectItem
                                            key={account.id}
                                            value={account.id}
                                        >
                                            {account.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FieldError errors={[fieldState.error]} />
                            {!fieldState.invalid && (
                                <FieldDescription>
                                    {t('form.details.replacesHint')}
                                </FieldDescription>
                            )}
                        </Field>
                    )}
                />
            </FieldRow>
            {isOpenRound && (
                <Controller
                    control={control}
                    name="overrideRoundBudget"
                    render={({ field }) => (
                        <CheckboxCard
                            aria-describedby="account-override-round-budget-hint"
                            checked={field.value}
                            description={t('form.details.overrideBudgetHint')}
                            descriptionId="account-override-round-budget-hint"
                            id="account-override-round-budget"
                            label={t('form.details.overrideBudget')}
                            onCheckedChange={field.onChange}
                        />
                    )}
                />
            )}
            <Controller
                control={control}
                name="tags"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-tags`} isOptional>
                            {t('form.details.tags')}
                        </FieldLabel>
                        <Input
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-tags`}
                            placeholder={t('form.details.tagsExample')}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={control}
                name="notes"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-notes`} isOptional>
                            {t('form.details.notes')}
                        </FieldLabel>
                        <Textarea
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-notes`}
                            rows={3}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
        </FoldedPanel>
    );
}

function nullIfNone(value: string): null | string {
    return value === NONE ? null : value;
}

function overrideCentsOf(text: string): undefined | UsdCents {
    const parsed = parseMoneyText(text);
    return parsed.kind === EntryTextKind.Valid && parsed.cents > 0
        ? parsed.cents
        : undefined;
}

function PendingAccountForm() {
    return (
        <StoredFormValues isPending>
            <AccountForm
                defaults={blankAccountValues(
                    initialPlanSelection(null, null, NO_PLAN_OPT_INS),
                    AccountStage.Funded,
                    '',
                )}
                externalFirms={[]}
                onCreateExternalFirm={null}
                stored={null}
            />
        </StoredFormValues>
    );
}

function PlanCard({
    externalFirms,
    form,
    onCreateExternalFirm,
    onStageChange,
    plan,
    selection,
    stored,
}: {
    externalFirms: readonly ExternalFirmName[];
    form: AccountFormApi;
    onCreateExternalFirm: CreateExternalFirm | null;
    onStageChange: (stage: AccountStage | null) => void;
    plan: null | Plan;
    selection: AccountPlanDraft;
    stored: null | StoredAccount;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const accountsText = useText('propAccounts');
    const isPending = useAreStoredValuesPending();
    const isCreate = stored === null && !isPending;
    const errors = form.formState.errors;
    const stage = useWatch({ control: form.control, name: 'stage' });
    const isLedgerOnly =
        useWatch({ control: form.control, name: 'tracking' }) ===
        AccountTracking.LedgerOnly;
    const intent = isCreate
        ? AccountPlanIntent.NewPurchase
        : AccountPlanIntent.ExistingAccount;
    const planErrors = {
        [AccountPlanPart.Firm]: errors.firmId?.message,
        [AccountPlanPart.Options]:
            errors.optIns?.message ??
            errors.optIns?.takesFundedReset?.message ??
            errors.optIns?.takesOneTimeEarlyWithdrawal?.message,
        [AccountPlanPart.Plan]: errors.planSerial?.message,
        [AccountPlanPart.Size]: errors.accountSize?.message,
    };
    const stageOptions = accountStageOptions(accountsText, plan);
    const [wantedStage, setWantedStage] = useState(stage);

    const fitStage = (nextPlan: null | Plan) => {
        const next = accountStageOptions(accountsText, nextPlan).some(
            (option) => option.stage === wantedStage,
        )
            ? wantedStage
            : null;
        if (stored !== null || next === stage) return;
        form.setValue('stage', next, { shouldDirty: true });
        forgetFundedDates(form, next);
        if (!isLiveStartBalanceShown(next)) {
            form.setValue('liveStartBalanceCents', '');
        }
        onStageChange(next);
    };

    const setSelection = (next: AccountPlanDraft) => {
        form.setValue('firmId', next.firmId, { shouldDirty: true });
        form.setValue('planSerial', next.planSerial, { shouldDirty: true });
        form.setValue('accountSize', next.accountSize, { shouldDirty: true });
        form.setValue('optIns', next.optIns, { shouldDirty: true });
        fitStage(planOf(next));
        if (form.formState.isSubmitted) void form.trigger(PLAN_FIELDS);
    };

    return (
        <ToolPanel contentClassName="gap-4" title={t('form.plan.title')}>
            {isCreate && (
                <LedgerOnlySwitch
                    form={form}
                    onToggle={(isWithoutPlan) => {
                        fitStage(isWithoutPlan ? null : planOf(selection));
                    }}
                />
            )}
            {isLedgerOnly ? (
                <LedgerOnlyPlanFields
                    externalFirms={externalFirms}
                    form={form}
                    onCreateExternalFirm={onCreateExternalFirm}
                />
            ) : (
                <AccountPlanPicker
                    errors={planErrors}
                    intent={intent}
                    onChange={setSelection}
                    value={selection}
                />
            )}
            {!isCreate && (
                <div className="flex flex-col gap-3 text-sm">
                    <DetailList
                        items={[
                            {
                                id: 'stage',
                                label: t('form.plan.stage'),
                                value:
                                    stored === null ? (
                                        <SkeletonText className="w-16" />
                                    ) : (
                                        accountStageLabel(
                                            accountsText,
                                            stored.stage,
                                        )
                                    ),
                            },
                            {
                                id: 'status',
                                label: t('accounts.column.status'),
                                value:
                                    stored === null ? (
                                        <SkeletonText className="w-16" />
                                    ) : (
                                        accountStatusLabel(text, stored.status)
                                    ),
                            },
                        ]}
                    />
                    {stored === null ? (
                        <span className="self-start underline underline-offset-4">
                            {t('form.plan.changeStage')}
                        </span>
                    ) : (
                        <BlockableLink
                            className="self-start underline underline-offset-4"
                            href={accountTabRoute(stored.id, AccountTab.Log)}
                        >
                            {t('form.plan.changeStage')}
                        </BlockableLink>
                    )}
                    <FieldError errors={[errors.stage]} />
                </div>
            )}
            <FieldRow columns={2}>
                {isCreate && (
                    <StageField
                        form={form}
                        isInstantFunded={plan?.isInstantFunded === true}
                        onStageChange={(next) => {
                            setWantedStage(next);
                            onStageChange(next);
                        }}
                        options={stageOptions}
                    />
                )}
                <DashboardConventionField
                    control={form.control}
                    hasBalanceBelow={isCreate}
                />
            </FieldRow>
            {(isLiveStartBalanceShown(stage) ||
                (stored !== null && stored.liveStartBalanceCents !== null)) && (
                <LiveStartBalanceField control={form.control} />
            )}
        </ToolPanel>
    );
}

function planOf(draft: AccountPlanDraft): null | Plan {
    const selection = completePlanSelection(draft);
    if (selection === null) return null;
    const resolution = resolvePlanKey({ ...selection, readIssues: [] });
    return resolution.kind === PlanKeyResolutionKind.Resolved
        ? resolution.plan
        : null;
}

function ReadOnlyAccount({
    account,
    externalFirms,
    notice,
}: {
    account: TrackedStoredAccount;
    externalFirms: readonly ExternalFirmName[];
    notice: string;
}) {
    const text = useText('propAccountDetail');
    const { format, t } = text;
    const accountsText = useText('propAccounts');
    const router = useRouter();
    return (
        <div className="flex flex-col gap-4">
            <StatusRow
                detail={notice}
                title={t('form.readOnly.title')}
                tone={StatusTone.Warn}
            />
            <DetailList
                items={[
                    {
                        id: 'label',
                        label: t('form.details.label'),
                        value: account.label,
                    },
                    {
                        id: 'firm',
                        label: t('form.plan.firm'),
                        value: accountFirmLabel(
                            accountsText,
                            account,
                            externalFirms,
                        ),
                    },
                    {
                        id: 'plan',
                        label: t('form.ledgerOnly.plan'),
                        value: accountPlanLabel(accountsText, account),
                    },
                    {
                        id: 'stage',
                        label: t('form.plan.stage'),
                        value: accountStageLabel(accountsText, account.stage),
                    },
                    {
                        id: 'status',
                        label: t('accounts.column.status'),
                        value: accountStatusLabel(text, account.status),
                    },
                    {
                        id: 'purchased-on',
                        label: t('form.details.purchasedOn'),
                        value: format.date(account.purchasedOn),
                    },
                    ...(account.archivedAt === null
                        ? []
                        : [
                              {
                                  id: 'archived',
                                  label: t('form.readOnly.archived'),
                                  value: t('form.readOnly.yes'),
                              },
                          ]),
                    ...(account.liveStartBalanceCents === null
                        ? []
                        : [
                              {
                                  id: 'live-start-balance',
                                  label: t('form.readOnly.liveStart'),
                                  value: usdCentsText(
                                      format,
                                      account.liveStartBalanceCents,
                                  ),
                              },
                          ]),
                ]}
            />
            <div className="flex items-center gap-2">
                <AccountActionsMenu
                    account={account}
                    onDeleted={() => {
                        router.push(routes.propCalculator.accounts.index);
                    }}
                />
                <Button asChild variant="ghost">
                    <BlockableLink href={routes.propCalculator.accounts.index}>
                        {t('form.backToAccounts')}
                    </BlockableLink>
                </Button>
            </div>
        </div>
    );
}

function roundOptionLabel(
    { t }: AccountDetailText,
    roundId: string,
    rounds: readonly {
        readonly id: string;
        readonly label: string;
        readonly status: RoundStatus;
    }[],
): string | undefined {
    if (roundId === NONE) return t('form.details.roundNone');
    const round = rounds.find((candidate) => candidate.id === roundId);
    if (round === undefined) return undefined;
    return round.status === RoundStatus.Closed
        ? t('form.details.roundClosed', { round: round.label })
        : round.label;
}

function singleLineTextIssues({
    externalAlias,
    label,
}: Pick<AccountFormValues, SingleLineField>): readonly SingleLineIssue[] {
    const issues: SingleLineIssue[] = [];
    const tooLong = errorText('propAccounts.form.textTooLong', {
        max: String(MAX_ACCOUNT_LABEL_LENGTH),
    });
    const trimmedLabel = label.trim();
    if (trimmedLabel === '') {
        issues.push({
            field: 'label',
            message: errorText('propAccounts.form.accountLabelRequired'),
        });
    }
    if (trimmedLabel.length > MAX_ACCOUNT_LABEL_LENGTH) {
        issues.push({ field: 'label', message: tooLong });
    }
    if (externalAlias.trim().length > MAX_ACCOUNT_LABEL_LENGTH) {
        issues.push({ field: 'externalAlias', message: tooLong });
    }
    return issues;
}

function StageField({
    form,
    isInstantFunded,
    onStageChange,
    options,
}: {
    form: AccountFormApi;
    isInstantFunded: boolean;
    onStageChange: (stage: AccountStage) => void;
    options: readonly AccountStageOption[];
}) {
    const { t } = useText('propAccountDetail');
    const formId = useId();
    return (
        <Controller
            control={form.control}
            name="stage"
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`${formId}-stage`}>
                        {t('form.plan.stage')}
                    </FieldLabel>
                    <Select
                        onValueChange={(next) => {
                            if (next === '') return;
                            const nextStage = z.enum(AccountStage).parse(next);
                            field.onChange(nextStage);
                            if (!isLiveStartBalanceShown(nextStage)) {
                                form.setValue('liveStartBalanceCents', '');
                            }
                            forgetFundedDates(form, nextStage);
                            onStageChange(nextStage);
                        }}
                        value={field.value ?? ''}
                    >
                        <SelectTrigger
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-stage`}
                        >
                            <StoredSelectValue
                                placeholder={t('form.plan.pickStage')}
                            >
                                {
                                    options.find(
                                        (option) =>
                                            option.stage === field.value,
                                    )?.label
                                }
                            </StoredSelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {options.map((option) => (
                                <SelectItem
                                    key={option.stage}
                                    value={option.stage}
                                >
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {isInstantFunded && (
                        <FieldDescription>
                            {t('form.plan.instantFunded')}
                        </FieldDescription>
                    )}
                    <FieldError errors={[fieldState.error]} />
                </Field>
            )}
        />
    );
}

function storedDefaults(
    account: ModeledAccountRow<StoredAccount>,
    plan: Plan,
): AccountFormValues {
    return {
        ...storedDetailDefaults(account),
        accountSize: account.accountSize,
        firmId: plan.id.firm,
        ledgerExternalFirmId: '',
        ledgerFirmId: '',
        ledgerSize: '',
        optIns: account.optIns,
        planLabel: '',
        planSerial: account.planSerial,
        tracking: AccountTracking.Modeled,
    };
}

function storedDetailDefaults(
    account: TrackedStoredAccount,
): Omit<
    AccountFormValues,
    | 'accountSize'
    | 'firmId'
    | 'ledgerExternalFirmId'
    | 'ledgerFirmId'
    | 'ledgerSize'
    | 'optIns'
    | 'planLabel'
    | 'planSerial'
    | 'tracking'
> {
    if (account.personalRules === null) {
        throw new Error(
            `account ${account.id} has unreadable personal rules and cannot be edited`,
        );
    }
    return {
        copyGroupId: account.copyGroupId ?? NONE,
        dashboardConvention: account.dashboardConvention,
        externalAlias: account.externalAlias ?? '',
        firstFundedTradeOn: account.firstFundedTradeOn ?? '',
        fundedOn: account.fundedOn ?? '',
        label: account.label,
        liveStartBalanceCents:
            account.liveStartBalanceCents === null
                ? ''
                : usdCentsToText(account.liveStartBalanceCents),
        notes: account.notes ?? '',
        overrideRoundBudget: false,
        personalRules: personalRulesToText(account.personalRules),
        purchasedOn: account.purchasedOn,
        replacesAccountId: account.replacesAccountId ?? NONE,
        roundId: account.roundId ?? NONE,
        stage: account.stage,
        tags: account.tags.join(', '),
    };
}

function storedLedgerOnlyDefaults(
    account: TrackedStoredAccount,
): AccountFormValues {
    return {
        ...storedDetailDefaults(account),
        ...initialPlanSelection(account.firmId, null, account.optIns),
        accountSize: account.accountSize,
        ledgerExternalFirmId: account.externalFirmId ?? '',
        ledgerFirmId: account.firmId ?? '',
        ledgerSize: String(account.accountSize),
        planLabel: account.planLabel ?? '',
        tracking: AccountTracking.LedgerOnly,
    };
}

function toUpdateInput(draft: AccountDraft, id: string) {
    const details = {
        copyGroupId: draft.copyGroupId,
        dashboardConvention: draft.dashboardConvention,
        externalAlias: draft.externalAlias,
        firstFundedTradeOn: draft.firstFundedTradeOn,
        fundedOn: draft.fundedOn,
        id,
        label: draft.label,
        liveStartBalanceCents: draft.liveStartBalanceCents,
        notes: draft.notes,
        overrideRoundBudget: draft.overrideRoundBudget,
        personalRules: draft.personalRules,
        purchasedOn: draft.purchasedOn,
        replacesAccountId: draft.replacesAccountId,
        roundId: draft.roundId,
        tags: draft.tags,
    };
    switch (draft.tracking) {
        case AccountTracking.LedgerOnly: {
            return {
                ...details,
                accountSize: draft.accountSize,
                externalFirmId: draft.externalFirmId,
                firmId: draft.firmId,
                optIns: draft.optIns,
                planLabel: draft.planLabel,
                tracking: draft.tracking,
            };
        }
        case AccountTracking.Modeled: {
            return {
                ...details,
                accountSize: draft.accountSize,
                firmId: draft.firmId,
                optIns: draft.optIns,
                planSerial: draft.planSerial,
                tracking: draft.tracking,
            };
        }
    }
}

function useAccountFormSubmit({
    form,
    plan,
    stored,
}: {
    form: AccountFormApi;
    plan: null | Plan;
    stored: null | StoredAccount;
}): AccountFormSubmit {
    const { t } = useText('propAccountDetail');
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.account.create.mutationOptions(),
    );
    const update = useMutation(
        api.propAccounts.account.update.mutationOptions(),
    );
    const snapshotCreation = useMutation(
        api.propAccounts.snapshot.create.mutationOptions(),
    );
    const today = useTodayIsoDate();
    const [includeSnapshot, setIncludeSnapshot] = useState(true);
    const [snapshotValues, setSnapshotValues] = useState<SnapshotFormValues>(
        () => emptySnapshotFormValues(today),
    );
    const [isSnapshotChecked, setIsSnapshotChecked] = useState(false);
    const isLedgerOnlySnapshot =
        useWatch({ control: form.control, name: 'tracking' }) ===
        AccountTracking.LedgerOnly;
    const accountStage = useWatch({ control: form.control, name: 'stage' });
    const plausibilityConvention = useWatch({
        control: form.control,
        name: 'dashboardConvention',
    });
    const plausibilityLiveStartCents = useWatch({
        control: form.control,
        name: 'liveStartBalanceCents',
    });
    const fundedOn = useWatch({ control: form.control, name: 'fundedOn' });
    const purchasedOn = useWatch({
        control: form.control,
        name: 'purchasedOn',
    });
    const snapshotAccount =
        accountStage === null
            ? null
            : { fundedOn, purchasedOn, stage: accountStage };
    const asOf = snapshotValues[SnapshotField.AsOf];
    const snapshotRules = isLedgerOnlySnapshot
        ? ledgerOnlySnapshotRules()
        : plan === null || snapshotAccount === null
          ? null
          : initialSnapshotRules(plan, snapshotAccount, asOf);
    const plausibility: null | SnapshotPlausibilityContext =
        plan === null || snapshotAccount === null || isLedgerOnlySnapshot
            ? null
            : {
                  account: {
                      accountSize: plan.id.accountSize,
                      dashboardConvention: plausibilityConvention,
                      liveStartBalanceCents: liveStartCentsOf(
                          accountStage,
                          plausibilityLiveStartCents,
                      ),
                  },
                  plan,
                  stage: initialSnapshotStage(plan, snapshotAccount, asOf),
              };
    const isSnapshotEntered = stored === null && includeSnapshot;

    const checkSnapshot = (): SnapshotFormResult => {
        return snapshotRules === null || plausibility === null
            ? parseSnapshotForm(snapshotValues, ledgerOnlySnapshotRules())
            : validateSnapshotDraft(
                  snapshotValues,
                  snapshotRules,
                  plausibility,
              );
    };

    const shownResult =
        isSnapshotChecked && isSnapshotEntered ? checkSnapshot() : null;
    const snapshotWarnings =
        !isSnapshotEntered || snapshotRules === null || plausibility === null
            ? NO_SNAPSHOT_WARNINGS
            : snapshotDraftWarnings(
                  snapshotValues,
                  snapshotRules,
                  plausibility,
              );
    const shownInvalid =
        shownResult?.kind === SnapshotFormResultKind.Invalid
            ? shownResult
            : null;

    const validateSnapshot = (): null | SnapshotDraft | undefined => {
        if (!isSnapshotEntered) return null;
        setIsSnapshotChecked(true);
        const result = checkSnapshot();
        return result.kind === SnapshotFormResultKind.Valid
            ? result.snapshot
            : undefined;
    };

    const saveInitialSnapshot = async (
        accountId: string,
        snapshot: SnapshotDraft,
    ) => {
        try {
            await snapshotCreation.mutateAsync({ ...snapshot, accountId });
        } catch (error) {
            toast.error(
                t('form.snapshot.saveFailed', { reason: errorMessage(error) }),
            );
        }
    };

    const save = async (values: AccountFormValues, onWrong: () => void) => {
        const draft = accountFormSchema.parse(values);
        const snapshot = validateSnapshot();
        if (snapshot === undefined) {
            onWrong();
            return;
        }
        try {
            if (stored === null) {
                const created = await create.mutateAsync(
                    isLiveStartBalanceShown(draft.stage)
                        ? draft
                        : { ...draft, liveStartBalanceCents: null },
                );
                if (snapshot !== null) {
                    await saveInitialSnapshot(created.id, snapshot);
                }
                toast.success(t('form.addedToast', { account: draft.label }));
            } else {
                await update.mutateAsync(toUpdateInput(draft, stored.id));
                toast.success(t('form.savedToast', { account: draft.label }));
            }
        } catch (error) {
            toast.error(errorMessage(error));
            return;
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
        form.reset(values);
        router.push(
            stored === null
                ? routes.propCalculator.accounts.index
                : routes.propCalculator.accounts.detail(stored.id),
        );
    };

    return {
        includeSnapshot,
        isLedgerOnlySnapshot,
        isSaving:
            create.isPending || update.isPending || snapshotCreation.isPending,
        onSubmit: (event, onWrong) => {
            validateSnapshot();
            void form.handleSubmit(
                (values) => save(values, onWrong),
                onWrong,
            )(event);
        },
        setIncludeSnapshot,
        setSnapshotValue: (field, value) => {
            setSnapshotValues((current) => ({ ...current, [field]: value }));
        },
        snapshotFormIssues: shownInvalid?.formIssues ?? [],
        snapshotIssues: shownInvalid?.issues ?? [],
        snapshotRules,
        snapshotValues,
        snapshotWarnings,
    };
}

function useExternalFirms(): ExternalFirmSource {
    const api = useTRPC();
    const queryClient = useQueryClient();
    const listQuery = useQuery(
        api.propAccounts.externalFirm.list.queryOptions(),
    );
    const creation = useMutation(
        api.propAccounts.externalFirm.create.mutationOptions(),
    );
    return {
        create: async (name) => {
            const created = await creation.mutateAsync({ name });
            await queryClient.invalidateQueries(
                api.propAccounts.externalFirm.list.pathFilter(),
            );
            return created;
        },
        error: listQuery.error,
        firms: listQuery.data,
        isPending: listQuery.isPending,
    };
}

function wholeDollarsOf(text: string): null | number {
    const parsed = parseMoneyText(text);
    return parsed.kind === EntryTextKind.Valid &&
        parsed.cents > 0 &&
        parsed.cents % CENTS_PER_DOLLAR === 0
        ? parsed.cents / CENTS_PER_DOLLAR
        : null;
}
