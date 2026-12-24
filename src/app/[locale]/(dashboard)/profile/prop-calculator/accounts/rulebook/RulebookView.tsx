'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useId, useRef, useState } from 'react';
import { type Control, Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { STICKY_ACTION_BAR_PROPS } from '~/app/[locale]/(app)/_components/ScrollToTop';
import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { ruleSourceListText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/ruleSourceText';
import {
    StoredFormValues,
    StoredSelectValue,
    useAreStoredValuesPending,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/StoredFormValues';
import {
    BlockableLink,
    useBlockNavigationWhile,
} from '~/components/NavigationBlocker';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { SwitchCard } from '~/components/ToggleCard';
import { ToolPanel } from '~/components/ToolPanel';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import InfoPopover from '~/components/ui/info-popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
} from '~/components/ui/select';
import { SkeletonText } from '~/components/ui/skeleton';
import { WarningNote } from '~/components/WarningNote';
import { errorMessage } from '~/lib/errorMessage';
import { TypedNumberShape, writeTypedNumber } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';
import { usdCents, usdCentsText } from '~/lib/prop-accounts';
import { recordedAtLiveText } from '~/lib/prop-accounts/firms';
import {
    DayStopRuleKind,
    type FirmId,
    fraction,
    LISTED_FIRM_IDS,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    documentedRuleLabel,
    EvalSizingMode,
    HARD_RULE_2_MIN_RETAINED_CUSHION_CENTS,
    LadderFractionSource,
    ReviewWeekday,
    RiskDisplayUnit,
    rulebookDeviation,
    type RulebookParameters,
    RuleSource,
} from '~/lib/prop-calculator/advisor';
import { edgePlausibilityNoteText } from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    isInvalidStoredRecord,
    PropRecord,
} from '~/lib/schemas/propAccountOutputs';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import {
    comparableText,
    DEFAULT_FORM_VALUES,
    FieldKind,
    hazardFieldCopy,
    type HazardFieldName,
    hazardFieldName,
    hazardFieldSpec,
    type MeasuredHazard,
    parseText,
    rulebookFormSchema,
    type RulebookFormValues,
    type RulebookText,
    rulebookToFormValues,
    TEXT_FIELDS,
    type TextFieldCopy,
    textFieldCopy,
    type TextFieldName,
    type TextFieldSpec,
} from './rulebookFormValues';
import {
    describeTradingPlanImportChange,
    rulebookFromTradingPlan,
    type TradingPlanImport,
    type TradingPlanSource,
    TradingPlanSourceKind,
} from './rulebookFromTradingPlan';
import { useMeasuredHazards } from './useMeasuredHazards';

type StoredRulebook = RouterOutputs['propAccounts']['rulebook']['get'];

const EVAL_MODE_SOURCES: Readonly<
    Record<EvalSizingMode, readonly RuleSource[]>
> = {
    [EvalSizingMode.Ladder]: [RuleSource.GeneralDerivation],
    [EvalSizingMode.MaxRisk]: [RuleSource.HardRule3, RuleSource.HardRule4],
};

const LADDER_SOURCES: Readonly<Record<LadderFractionSource, RuleSource>> = {
    [LadderFractionSource.GeneralDerivation]: RuleSource.GeneralDerivation,
    [LadderFractionSource.MffRapidEodSearch]: RuleSource.EvalLadder,
};

const WEEKDAY_ORDER: readonly ReviewWeekday[] = [
    ReviewWeekday.Monday,
    ReviewWeekday.Tuesday,
    ReviewWeekday.Wednesday,
    ReviewWeekday.Thursday,
    ReviewWeekday.Friday,
    ReviewWeekday.Saturday,
    ReviewWeekday.Sunday,
];

export function RulebookView({
    tradingPlan,
}: {
    tradingPlan: null | TradingPlanSource;
}) {
    const api = useTRPC();
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const [isOverwriting, setIsOverwriting] = useState(false);
    if (rulebookQuery.data !== undefined) {
        if (isOverwriting) setIsOverwriting(false);
        return (
            <>
                <StaleDataNotice
                    className="mb-6"
                    queries={[rulebookQuery]}
                    subject="rulebook"
                />
                <RulebookForm
                    isOutdated={rulebookQuery.isError}
                    key="stored"
                    stored={rulebookQuery.data}
                    tradingPlan={tradingPlan}
                />
            </>
        );
    }
    if (
        isOverwriting &&
        (rulebookQuery.isPending ||
            isInvalidStoredRecord(rulebookQuery.error, PropRecord.Rulebook))
    ) {
        return <OverwriteRulebook tradingPlan={tradingPlan} />;
    }
    if (rulebookQuery.isPending) {
        return (
            <StoredFormValues isPending>
                <RulebookForm
                    isOutdated
                    key="pending"
                    stored={DEFAULT_RULEBOOK}
                    tradingPlan={tradingPlan}
                />
            </StoredFormValues>
        );
    }
    if (!isInvalidStoredRecord(rulebookQuery.error, PropRecord.Rulebook)) {
        return <RulebookLoadError message={rulebookQuery.error.message} />;
    }
    return (
        <InvalidRulebookRepair
            message={rulebookQuery.error.message}
            onOverwrite={() => {
                setIsOverwriting(true);
            }}
        />
    );
}

function AlertsCard({ control }: { control: Control<RulebookFormValues> }) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <SectionCard title={t('section.alerts')}>
            <TextField
                control={control}
                name="alerts.evalDaysRemainingWarning"
            />
            <TextField
                control={control}
                name="alerts.evalNearFloorDrawdownFraction"
            />
            <TextField
                control={control}
                name="alerts.fundedNearFloorRiskMultiple"
            />
            <TextField
                control={control}
                name="alerts.payoutReadyLossFraction"
            />
            <TextField
                control={control}
                name="alerts.payoutReadyRiskAboveRungCents"
            />
            <TextField
                control={control}
                name="alerts.dayLossBankrollFraction"
            />
            <TextField
                control={control}
                name="alerts.firmProfitConcentrationCount"
            />
            <TextField
                control={control}
                name="alerts.firmProfitConcentrationShare"
            />
        </SectionCard>
    );
}

function BankrollCard({ control }: { control: Control<RulebookFormValues> }) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <SectionCard title={t('section.bankroll')}>
            <TextField control={control} name="bankroll.lossRiskThreshold" />
            <TextField control={control} name="bankroll.objectiveSwitchCents" />
            <TextField control={control} name="bankroll.dailyAccountCapacity" />
            <TextField control={control} name="bankroll.sessionHoursPerDay" />
            <TextField control={control} name="bankroll.accountsPerSession" />
            <TextField
                control={control}
                name="bankroll.defaultRoundBudgetCents"
            />
            <TextField control={control} name="bankroll.roundGapDays" />
        </SectionCard>
    );
}

function DeviationCard({ parsed }: { parsed: null | RulebookParameters }) {
    const { t } = useText('propAccountPages.rulebook');
    const engineText = useText('propEngine');
    const isPending = useAreStoredValuesPending();
    const deviation =
        parsed === null || isPending ? null : rulebookDeviation(parsed);
    return (
        <ToolPanel
            contentClassName="gap-3 text-sm"
            info={
                <p>
                    {t('deviation.evalRisk', {
                        rule: engineText.t(
                            `advisor.rulebook.ruleSource.${RuleSource.HardRule3}`,
                        ),
                    })}
                </p>
            }
            title={t('deviation.title')}
        >
            {isPending && (
                <>
                    <p>
                        <PendingSentence
                            className="w-96"
                            write={(label) =>
                                t('deviation.headlinePreview', { label })
                            }
                        />{' '}
                        <SkeletonText className="w-28 md:hidden" />
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <PendingBadge className="w-44" />
                        <PendingBadge className="w-28" />
                    </div>
                </>
            )}
            {deviation === null && !isPending && (
                <p className="text-muted-foreground">
                    {t('deviation.fixFields')}
                </p>
            )}
            {deviation?.length === 0 && (
                <p>
                    <Badge>{t('deviation.matches')}</Badge>{' '}
                    {t('deviation.headlinePreview', {
                        label: documentedRuleLabel(engineText, deviation),
                    })}
                </p>
            )}
            {deviation !== null && deviation.length > 0 && (
                <>
                    <p>
                        {t('deviation.headlinePreview', {
                            label: documentedRuleLabel(engineText, deviation),
                        })}
                    </p>
                    <ul className="flex flex-wrap gap-2">
                        {deviation.map((source) => (
                            <li key={source}>
                                <Badge>
                                    {engineText.t(
                                        `advisor.rulebook.ruleSource.${source}`,
                                    )}
                                </Badge>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </ToolPanel>
    );
}

function DisplayCard({ control }: { control: Control<RulebookFormValues> }) {
    const { t } = useText('propAccountPages.rulebook');
    const formId = useId();
    return (
        <SectionCard title={t('section.display')}>
            <Controller
                control={control}
                name="display.riskUnit"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                            className="flex items-center gap-2"
                            htmlFor={`${formId}-display.riskUnit`}
                        >
                            {t('riskUnit.label')}
                            <InfoPopover title={t('riskUnit.label')}>
                                {t('riskUnit.info', {
                                    unit: t(
                                        `riskUnit.option.${DEFAULT_RULEBOOK.display.riskUnit}`,
                                    ).toLowerCase(),
                                })}
                            </InfoPopover>
                        </FieldLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-display.riskUnit`}
                            >
                                <StoredSelectValue>
                                    {t(`riskUnit.option.${field.value}`)}
                                </StoredSelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {Object.values(RiskDisplayUnit).map((unit) => (
                                    <SelectItem key={unit} value={unit}>
                                        {t(`riskUnit.option.${unit}`)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FieldDescription>
                            {t('riskUnit.hint')}
                        </FieldDescription>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <TextField
                control={control}
                name="display.nextPayoutHighlightDays"
            />
        </SectionCard>
    );
}

function EvalCard({ control }: { control: Control<RulebookFormValues> }) {
    const { t } = useText('propAccountPages.rulebook');
    const engineText = useText('propEngine');
    const formId = useId();
    const mode = useWatch({ control, name: 'eval.mode' });
    const ladderSource = useWatch({
        control,
        name: 'eval.ladderFractionSource',
    });
    return (
        <SectionCard
            info={
                <p>
                    {t('eval.riskNotStored', {
                        rule: engineText.t(
                            `advisor.rulebook.ruleSource.${RuleSource.HardRule3}`,
                        ),
                    })}
                </p>
            }
            title={t('section.eval')}
        >
            <Controller
                control={control}
                name="eval.mode"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                            className="flex items-center gap-2"
                            htmlFor={`${formId}-eval.mode`}
                        >
                            {t('eval.mode')}
                            <InfoPopover title={t('eval.mode')}>
                                {t('eval.modeInfo', {
                                    mode: t(
                                        `eval.modeOption.${DEFAULT_RULEBOOK.eval.mode}`,
                                    ).toLowerCase(),
                                    sources: ruleSourceListText(
                                        engineText,
                                        mode === EvalSizingMode.Ladder
                                            ? [LADDER_SOURCES[ladderSource]]
                                            : EVAL_MODE_SOURCES[mode],
                                    ),
                                })}
                            </InfoPopover>
                        </FieldLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-eval.mode`}
                            >
                                <StoredSelectValue>
                                    {t(`eval.modeOption.${field.value}`)}
                                </StoredSelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {Object.values(EvalSizingMode).map((option) => (
                                    <SelectItem key={option} value={option}>
                                        {t(`eval.modeOption.${option}`)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={control}
                name="eval.ladderFractionSource"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                            className="flex items-center gap-2"
                            htmlFor={`${formId}-eval.ladderFractionSource`}
                        >
                            {t('eval.ladderSource')}
                            <InfoPopover title={t('eval.ladderSource')}>
                                {t('setting.source', {
                                    source: engineText.t(
                                        `advisor.rulebook.ruleSource.${LADDER_SOURCES[field.value]}`,
                                    ),
                                })}
                            </InfoPopover>
                        </FieldLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-eval.ladderFractionSource`}
                            >
                                <StoredSelectValue>
                                    {t(
                                        `eval.ladderSourceOption.${field.value}`,
                                    )}
                                </StoredSelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {Object.values(LadderFractionSource).map(
                                    (option) => (
                                        <SelectItem key={option} value={option}>
                                            {t(
                                                `eval.ladderSourceOption.${option}`,
                                            )}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                        <FieldDescription>
                            {t('eval.ladderSourceHint')}
                        </FieldDescription>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <TextField
                control={control}
                name="eval.generalDerivation.firstRungFraction"
            />
            <TextField
                control={control}
                name="eval.generalDerivation.escalation"
            />
            <TextField control={control} name="eval.mffSearchFractions" />
            <TextField control={control} name="eval.maxRiskDailyCapMultiple" />
            <TextField control={control} name="eval.roundingStepCents" />
        </SectionCard>
    );
}

function FundedCard({ control }: { control: Control<RulebookFormValues> }) {
    const { t } = useText('propAccountPages.rulebook');
    const engineText = useText('propEngine');
    const toolsText = useText('propTools');
    const formId = useId();
    const stopKind = useWatch({ control, name: 'funded.stopRule.kind' });
    return (
        <SectionCard title={t('section.funded')}>
            <TextField control={control} name="funded.riskCents" />
            <TextField control={control} name="funded.takeProfitCents" />
            <TextField control={control} name="funded.tradesPerDayMax" />
            <TextField control={control} name="execution.maxTradesPerWindow" />
            <Controller
                control={control}
                name="funded.stopRule.kind"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                            className="flex items-center gap-2"
                            htmlFor={`${formId}-funded.stopRule.kind`}
                        >
                            {t('dayStop')}
                            <InfoPopover title={t('dayStop')}>
                                {t('setting.sourceDefault', {
                                    source: engineText.t(
                                        `advisor.rulebook.ruleSource.${RuleSource.HisNumbers}`,
                                    ),
                                    value: toolsText
                                        .t(
                                            `dayStop.kind.${DEFAULT_RULEBOOK.funded.stopRule.kind}`,
                                        )
                                        .toLowerCase(),
                                })}
                            </InfoPopover>
                        </FieldLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-funded.stopRule.kind`}
                            >
                                <StoredSelectValue>
                                    {toolsText.t(`dayStop.kind.${field.value}`)}
                                </StoredSelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {Object.values(DayStopRuleKind).map((kind) => (
                                    <SelectItem key={kind} value={kind}>
                                        {toolsText.t(`dayStop.kind.${kind}`)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            {stopKind === DayStopRuleKind.AfterKLosses && (
                <TextField control={control} name="funded.stopRule.k" />
            )}
            {stopKind === DayStopRuleKind.AfterTarget && (
                <TextField
                    control={control}
                    name="funded.stopRule.targetCents"
                />
            )}
        </SectionCard>
    );
}

function HazardField({
    control,
    firmId,
    isOutdated,
    measured,
    unavailableText,
}: {
    control: Control<RulebookFormValues>;
    firmId: FirmId;
    isOutdated: boolean;
    measured: MeasuredHazard | undefined;
    unavailableText: string | undefined;
}) {
    const text = useText('propAccountPages.rulebook');
    const copy = hazardFieldCopy(text, firmId);
    return (
        <SpecField
            control={control}
            copy={copy}
            name={hazardFieldName(firmId)}
            renderFooter={(setText) => {
                if (measured !== undefined) {
                    return (
                        <MeasuredHazardNote
                            firmName={copy.label}
                            isOutdated={isOutdated}
                            measured={measured}
                            setText={setText}
                        />
                    );
                }
                return unavailableText === undefined ? null : (
                    <p className="text-xs text-muted-foreground">
                        {text.t('hazard.notMeasured', {
                            reason: unavailableText,
                        })}
                    </p>
                );
            }}
            spec={hazardFieldSpec(firmId)}
        />
    );
}

function ImportCard({
    onApply,
    parsed,
    tradingPlan,
}: {
    onApply: (imported: TradingPlanImport) => void;
    parsed: null | RulebookParameters;
    tradingPlan: null | TradingPlanSource;
}) {
    const { t } = useText('propAccountPages.rulebook');
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const previewId = useId();
    const hintId = useId();
    const toggleRef = useRef<HTMLButtonElement>(null);
    const isToggleUnavailable = !isPreviewOpen && parsed === null;
    const closePreview = () => {
        setIsPreviewOpen(false);
        toggleRef.current?.focus();
    };
    return (
        <ToolPanel
            contentClassName="gap-3 text-sm"
            info={
                tradingPlan === null ? (
                    <SkeletonText />
                ) : tradingPlan.kind === TradingPlanSourceKind.Ready ? (
                    <p>{t('import.info', { plan: tradingPlan.name })}</p>
                ) : undefined
            }
            title={t('import.title')}
        >
            {tradingPlan === null && (
                <>
                    <div>
                        <Button disabled type="button" variant="outline">
                            {t('import.preview')}
                        </Button>
                    </div>
                    <div />
                </>
            )}
            {tradingPlan?.kind === TradingPlanSourceKind.Missing && (
                <p className="text-muted-foreground">
                    {t.rich('import.missing', {
                        link: (chunks) => (
                            <BlockableLink
                                className="underline"
                                href={routes.profile.tradingPlans}
                            >
                                {chunks}
                            </BlockableLink>
                        ),
                    })}
                </p>
            )}
            {tradingPlan?.kind === TradingPlanSourceKind.Unreadable && (
                <QueryErrorNotice
                    message={t('import.unreadableDetail')}
                    title={t('import.unreadable', { plan: tradingPlan.name })}
                />
            )}
            {tradingPlan?.kind === TradingPlanSourceKind.Ready && (
                <>
                    <div>
                        <Button
                            aria-controls={previewId}
                            aria-describedby={
                                parsed === null ? hintId : undefined
                            }
                            aria-disabled={isToggleUnavailable || undefined}
                            aria-expanded={isPreviewOpen}
                            className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
                            onClick={() => {
                                if (isToggleUnavailable) return;
                                setIsPreviewOpen(!isPreviewOpen);
                            }}
                            ref={toggleRef}
                            type="button"
                            variant="outline"
                        >
                            {t(
                                isPreviewOpen
                                    ? 'import.hidePreview'
                                    : 'import.preview',
                            )}
                        </Button>
                        {parsed === null && (
                            <p
                                className="mt-2 text-xs text-muted-foreground"
                                id={hintId}
                            >
                                {`${t('fixFieldsFirst')}.`}
                            </p>
                        )}
                    </div>
                    <div
                        aria-label={t('import.region')}
                        aria-live="polite"
                        id={previewId}
                        role="region"
                    >
                        {isPreviewOpen && parsed !== null && (
                            <ImportPreview
                                imported={rulebookFromTradingPlan(
                                    parsed,
                                    tradingPlan.risk,
                                )}
                                onApply={(imported) => {
                                    onApply(imported);
                                    closePreview();
                                }}
                                onCancel={closePreview}
                            />
                        )}
                    </div>
                </>
            )}
        </ToolPanel>
    );
}

function ImportPreview({
    imported,
    onApply,
    onCancel,
}: {
    imported: TradingPlanImport;
    onApply: (imported: TradingPlanImport) => void;
    onCancel: () => void;
}) {
    const text = useText('propAccountPages.rulebook');
    const { t, writeError } = text;
    const engineText = useText('propEngine');
    const { added, after, cleared } = imported.deviation;
    return (
        <Card className="gap-3 p-4">
            <ul className="flex flex-col gap-2">
                {imported.changes.map((change) => (
                    <li className="flex items-start gap-2" key={change.field}>
                        <Badge>{t(`import.outcome.${change.outcome}`)}</Badge>
                        <span>
                            {writeError(
                                describeTradingPlanImportChange(text, change),
                            )}
                        </span>
                    </li>
                ))}
            </ul>
            {added.length > 0 && (
                <p>
                    {t('deviation.new', {
                        sources: ruleSourceListText(engineText, added),
                    })}
                </p>
            )}
            {cleared.length > 0 && (
                <p>
                    {t('deviation.backInLine', {
                        sources: ruleSourceListText(engineText, cleared),
                    })}
                </p>
            )}
            <p className="text-muted-foreground">
                {t('deviation.headlineAfter', {
                    label: documentedRuleLabel(engineText, after),
                })}
            </p>
            <div className="flex flex-wrap gap-2">
                <Button
                    disabled={!imported.hasChanges}
                    onClick={() => {
                        onApply(imported);
                    }}
                    type="button"
                >
                    {t('import.apply')}
                </Button>
                <Button onClick={onCancel} type="button" variant="ghost">
                    {t('import.cancel')}
                </Button>
            </div>
        </Card>
    );
}

function InvalidRulebookRepair({
    message,
    onOverwrite,
}: {
    message: string;
    onOverwrite: () => void;
}) {
    const { t } = useText('propAccountPages.rulebook');
    const rulebookReset = useRulebookReset();
    return (
        <div className="flex flex-col gap-4">
            <RulebookLoadError message={message} />
            <div className="flex flex-wrap items-center gap-2">
                <ResetRulebookDialog
                    disabled={rulebookReset.isPending}
                    onConfirm={() => {
                        void rulebookReset.reset();
                    }}
                />
                <Button
                    disabled={rulebookReset.isPending}
                    onClick={onOverwrite}
                    type="button"
                >
                    {t('overwrite.button')}
                </Button>
            </div>
        </div>
    );
}

function LiveCard({ control }: { control: Control<RulebookFormValues> }) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <SectionCard title={t('section.live')}>
            <TextField control={control} name="live.cushionPercent.preLock" />
            <TextField control={control} name="live.cushionPercent.postLock" />
        </SectionCard>
    );
}

function LiveTransferCard({
    control,
}: {
    control: Control<RulebookFormValues>;
}) {
    const { t } = useText('propAccountPages.rulebook');
    const { failed, measured, pending, refreshFailed, unavailable } =
        useMeasuredHazards();
    return (
        <SectionCard
            info={<p>{t('hazard.info')}</p>}
            isComputing={pending}
            title={t('hazard.title')}
        >
            {failed && (
                <QueryErrorNotice
                    canRetry
                    className="md:col-span-2"
                    message={t('hazard.unavailable')}
                />
            )}
            {refreshFailed && (
                <StatusRow
                    actions={<RetryFailedLoads />}
                    className="md:col-span-2"
                    detail={t('hazard.outdatedDetail')}
                    title={t('hazard.outdatedTitle')}
                    tone={StatusTone.Warn}
                />
            )}
            {LISTED_FIRM_IDS.map((firmId) => (
                <HazardField
                    control={control}
                    firmId={firmId}
                    isOutdated={refreshFailed}
                    key={firmId}
                    measured={measured[firmId]}
                    unavailableText={unavailable[firmId]?.text}
                />
            ))}
        </SectionCard>
    );
}

function MeasuredHazardNote({
    firmName,
    isOutdated,
    measured,
    setText,
}: {
    firmName: string;
    isOutdated: boolean;
    measured: MeasuredHazard;
    setText: (text: string) => void;
}) {
    const accountsText = useText('propAccounts');
    const { format, t } = useText('propAccountPages.rulebook');
    const { suggestedText } = measured;
    const figures = {
        moved: String(measured.movedLiveCount),
        payouts: String(measured.paidPayouts),
        rate: format.percent(measured.rate),
    };
    return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>
                {measured.recordedAtLiveCount > 0
                    ? t('hazard.measuredWithRecorded', {
                          ...figures,
                          recorded: recordedAtLiveText(
                              accountsText,
                              measured.recordedAtLiveCount,
                          ),
                      })
                    : t('hazard.measured', figures)}
            </span>
            {suggestedText !== null && (
                <Button
                    aria-label={t('hazard.useFor', {
                        firm: firmName,
                        rate: format.exact(Number(suggestedText)),
                    })}
                    disabled={isOutdated}
                    onClick={() => {
                        setText(suggestedText);
                    }}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    {t('hazard.use', {
                        rate: format.exact(Number(suggestedText)),
                    })}
                </Button>
            )}
        </div>
    );
}

function OverwriteRulebook({
    tradingPlan,
}: {
    tradingPlan: null | TradingPlanSource;
}) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <div className="flex flex-col gap-6">
            <StatusRow
                detail={t('overwrite.detail')}
                title={t('overwrite.title')}
                tone={StatusTone.Warn}
            />
            <RulebookForm
                isOutdated={false}
                stored={DEFAULT_RULEBOOK}
                tradingPlan={tradingPlan}
            />
        </div>
    );
}

function PayoutCard({ control }: { control: Control<RulebookFormValues> }) {
    const { format, t } = useText('propAccountPages.rulebook');
    const engineText = useText('propEngine');
    const minimumRule = engineText.t(
        `advisor.rulebook.ruleSource.${RuleSource.HardRule2}`,
    );
    const formId = useId();
    const isBelowHardRule2Allowed = useWatch({
        control,
        name: 'payout.allowBelowHardRule2',
    });
    return (
        <SectionCard title={t('section.payouts')}>
            <TextField control={control} name="payout.requestCents" />
            <TextField control={control} name="payout.retainedCushionCents" />
            <Controller
                control={control}
                name="payout.allowBelowHardRule2"
                render={({ field, fieldState }) => (
                    <Field
                        className="md:col-span-2"
                        data-invalid={fieldState.invalid}
                    >
                        <SwitchCard
                            aria-invalid={fieldState.invalid}
                            checked={field.value}
                            id={`${formId}-payout.allowBelowHardRule2`}
                            label={t('payout.allowBelow', {
                                rule: minimumRule,
                            })}
                            onCheckedChange={field.onChange}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            {isBelowHardRule2Allowed && (
                <StatusRow
                    className="md:col-span-2"
                    detail={t('payout.breaksDetail', {
                        minimum: usdCentsText(
                            format,
                            usdCents(HARD_RULE_2_MIN_RETAINED_CUSHION_CENTS),
                        ),
                        rule: minimumRule,
                    })}
                    title={t('payout.breaks', { rule: minimumRule })}
                    tone={StatusTone.Warn}
                />
            )}
        </SectionCard>
    );
}

function PlausibilityCard({
    control,
}: {
    control: Control<RulebookFormValues>;
}) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <SectionCard title={t('section.plausibility')}>
            <TextField
                control={control}
                name="plausibility.typicalMaxExpectancyR"
            />
            <TextField
                control={control}
                name="plausibility.strongMaxExpectancyR"
            />
        </SectionCard>
    );
}

function ResetRulebookDialog({
    disabled,
    onConfirm,
}: {
    disabled: boolean;
    onConfirm: () => void;
}) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <ConfirmDialog
            confirmLabel={t('reset.confirm')}
            description={t('reset.description')}
            onConfirm={onConfirm}
            title={t('reset.title')}
        >
            <Button disabled={disabled} type="button" variant="outline">
                {t('reset.button')}
            </Button>
        </ConfirmDialog>
    );
}

function ReviewCard({ control }: { control: Control<RulebookFormValues> }) {
    const { t } = useText('propAccountPages.rulebook');
    const engineText = useText('propEngine');
    const formId = useId();
    return (
        <SectionCard title={t('section.review')}>
            <Controller
                control={control}
                name="review.weekday"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                            className="flex items-center gap-2"
                            htmlFor={`${formId}-review.weekday`}
                        >
                            {t('reviewDay')}
                            <InfoPopover title={t('reviewDay')}>
                                {t('setting.sourceDefault', {
                                    source: engineText.t(
                                        `advisor.rulebook.ruleSource.${RuleSource.ReassessmentCadence}`,
                                    ),
                                    value: t(
                                        `weekday.${DEFAULT_RULEBOOK.review.weekday}`,
                                    ),
                                })}
                            </InfoPopover>
                        </FieldLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-review.weekday`}
                            >
                                <StoredSelectValue>
                                    {t(`weekday.${field.value}`)}
                                </StoredSelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {WEEKDAY_ORDER.map((weekday) => (
                                    <SelectItem key={weekday} value={weekday}>
                                        {t(`weekday.${weekday}`)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <TextField control={control} name="review.fundedStaleDays" />
        </SectionCard>
    );
}

function rulebookEdgePlausibilityNote(
    engineText: EngineText,
    winrateText: string,
    rrText: string,
    typicalText: string,
    strongText: string,
    tradesPerDayText: string,
): null | string {
    const tradesPerDayParsed = parseText(FieldKind.Count, tradesPerDayText);
    const winrateParsed = parseText(FieldKind.Percent, winrateText);
    const rrParsed = parseText(FieldKind.Decimal, rrText);
    const typicalParsed = parseText(FieldKind.Decimal, typicalText);
    const strongParsed = parseText(FieldKind.Decimal, strongText);
    if (
        !winrateParsed.ok ||
        !rrParsed.ok ||
        !typicalParsed.ok ||
        !strongParsed.ok ||
        typeof winrateParsed.value !== 'number' ||
        typeof rrParsed.value !== 'number' ||
        typeof typicalParsed.value !== 'number' ||
        typeof strongParsed.value !== 'number'
    ) {
        return null;
    }
    return edgePlausibilityNoteText(
        engineText,
        {
            rrRatio: rrParsed.value,
            tradesPerDay:
                tradesPerDayParsed.ok &&
                typeof tradesPerDayParsed.value === 'number'
                    ? tradesPerDayParsed.value
                    : undefined,
            winrate: fraction(winrateParsed.value),
        },
        {
            strongMaxExpectancyR: strongParsed.value,
            typicalMaxExpectancyR: typicalParsed.value,
        },
    );
}

function RulebookForm({
    isOutdated,
    stored,
    tradingPlan,
}: {
    isOutdated: boolean;
    stored: StoredRulebook;
    tradingPlan: null | TradingPlanSource;
}) {
    const { t } = useText('propAccountPages.rulebook');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const upsert = useMutation(
        api.propAccounts.rulebook.upsert.mutationOptions(),
    );
    const rulebookReset = useRulebookReset();
    const form = useForm<RulebookFormValues>({
        defaultValues: rulebookToFormValues(stored),
        resolver: zodResolver(rulebookFormSchema, undefined, { raw: true }),
    });
    useBlockNavigationWhile(form.formState.isDirty);
    const values = useWatch({ control: form.control });
    const current = rulebookFormSchema.safeParse(values);
    const parsed = current.success ? current.data : null;
    const isPending = useAreStoredValuesPending();
    const isSaving = upsert.isPending || rulebookReset.isPending;

    const onSubmit = form.handleSubmit(
        async (raw) => {
            const draft = rulebookFormSchema.safeParse(raw);
            if (!draft.success) {
                toast.error(t('fixFieldsFirst'));
                return;
            }
            try {
                const saved = await upsert.mutateAsync(draft.data);
                form.reset(rulebookToFormValues(saved));
                toast.success(t('actions.saved'));
            } catch (error) {
                toast.error(errorMessage(error));
            } finally {
                await queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            }
        },
        () => {
            toast.error(t('fixFieldsFirst'));
        },
    );

    const resetToDefaults = async () => {
        await rulebookReset.reset(() => {
            form.reset(rulebookToFormValues(DEFAULT_RULEBOOK));
        });
    };

    const applyImport = (imported: TradingPlanImport) => {
        form.reset(rulebookToFormValues(imported.rulebook), {
            keepDefaultValues: true,
        });
        toast.success(t('import.imported'));
    };

    return (
        <form
            aria-busy={isPending || undefined}
            className="app-prop-accounts__rulebook-form flex flex-col gap-6"
            inert={isPending}
            noValidate
            onSubmit={(event) => {
                void onSubmit(event);
            }}
        >
            <DeviationCard parsed={parsed} />
            <ImportCard
                onApply={applyImport}
                parsed={parsed}
                tradingPlan={tradingPlan}
            />
            <StrategyCard control={form.control} />
            <PlausibilityCard control={form.control} />
            <EvalCard control={form.control} />
            <FundedCard control={form.control} />
            <PayoutCard control={form.control} />
            <LiveCard control={form.control} />
            <ReviewCard control={form.control} />
            <TargetsCard control={form.control} />
            <AlertsCard control={form.control} />
            <BankrollCard control={form.control} />
            <SamplesCard control={form.control} />
            <DisplayCard control={form.control} />
            <LiveTransferCard control={form.control} />

            {form.formState.errors.root?.message !== undefined && (
                <FieldError>{form.formState.errors.root.message}</FieldError>
            )}

            <div
                className="sticky bottom-0 z-10 flex flex-wrap items-center gap-2 border-t border-border bg-background/95 py-3 backdrop-blur-sm"
                {...STICKY_ACTION_BAR_PROPS}
            >
                <Button disabled={isSaving || isOutdated} type="submit">
                    {t('actions.save')}
                </Button>
                <Button
                    disabled={isSaving || !form.formState.isDirty}
                    onClick={() => {
                        form.reset();
                    }}
                    type="button"
                    variant="ghost"
                >
                    {t('actions.discard')}
                </Button>
                {form.formState.isDirty && (
                    <p className="text-sm" role="status">
                        {t('actions.unsaved')}
                    </p>
                )}
            </div>
            <div>
                <ResetRulebookDialog
                    disabled={isSaving}
                    onConfirm={() => {
                        void resetToDefaults();
                    }}
                />
            </div>
        </form>
    );
}

function RulebookLoadError({ message }: { readonly message: string }) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <QueryErrorNotice canRetry message={message} title={t('loadFailed')} />
    );
}

function SamplesCard({ control }: { control: Control<RulebookFormValues> }) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <SectionCard title={t('section.samples')}>
            <TextField control={control} name="samples.minEvalAttempts" />
            <TextField control={control} name="samples.minFundedAccounts" />
            <TextField control={control} name="samples.minEndedAccounts" />
            <TextField control={control} name="samples.minTrades" />
            <TextField control={control} name="samples.minClosedRounds" />
        </SectionCard>
    );
}

function SectionCard({
    children,
    info,
    isComputing = false,
    title,
}: {
    children: ReactNode;
    info?: ReactNode;
    isComputing?: boolean;
    title: string;
}) {
    return (
        <ToolPanel
            contentClassName="grid grid-cols-1 gap-4 md:grid-cols-2"
            info={info}
            isComputing={isComputing}
            title={title}
        >
            {children}
        </ToolPanel>
    );
}

function settingNote(
    { format, t }: RulebookText,
    engineText: EngineText,
    spec: TextFieldSpec,
): string {
    const value = writeTypedNumber(
        format.locale,
        spec.read(DEFAULT_FORM_VALUES),
        typedShapeOf(spec.kind),
    );
    if (spec.source !== null) {
        return t('setting.sourceDefault', {
            source: engineText.t(`advisor.rulebook.ruleSource.${spec.source}`),
            value,
        });
    }
    return spec.isOptional
        ? t('setting.optional')
        : t('setting.default', { value });
}

function SpecField({
    control,
    copy,
    name,
    renderFooter,
    spec,
}: {
    control: Control<RulebookFormValues>;
    copy: TextFieldCopy;
    name: HazardFieldName | TextFieldName;
    renderFooter?: (setText: (text: string) => void) => ReactNode;
    spec: TextFieldSpec;
}) {
    const text = useText('propAccountPages.rulebook');
    const engineText = useText('propEngine');
    const formId = useId();
    const isPending = useAreStoredValuesPending();
    const defaultComparable = comparableText(
        spec.kind,
        spec.read(DEFAULT_FORM_VALUES),
    );
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => {
                const valueComparable = comparableText(spec.kind, field.value);
                const isCustom =
                    spec.source !== null &&
                    defaultComparable !== null &&
                    valueComparable !== null &&
                    valueComparable !== defaultComparable;
                return (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                            className="flex items-center gap-2"
                            htmlFor={`${formId}-${field.name}`}
                        >
                            {copy.label}
                            {spec.kind === FieldKind.Money && ' ($)'}
                            {spec.kind === FieldKind.Percent && ' (%)'}
                            {isCustom && <Badge>{text.t('custom')}</Badge>}
                            <InfoPopover title={copy.label}>
                                {settingNote(text, engineText, spec)}
                            </InfoPopover>
                        </FieldLabel>
                        <TypedNumberInput
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-${field.name}`}
                            inputMode={
                                spec.kind === FieldKind.Count
                                    ? 'numeric'
                                    : 'decimal'
                            }
                            shape={typedShapeOf(spec.kind)}
                            {...field}
                            value={isPending ? '' : field.value}
                        />
                        <FieldDescription>{copy.hint}</FieldDescription>
                        {renderFooter?.(field.onChange)}
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                );
            }}
        />
    );
}

function StrategyCard({ control }: { control: Control<RulebookFormValues> }) {
    const { t } = useText('propAccountPages.rulebook');
    const engineText = useText('propEngine');
    const winrateText = useWatch({ control, name: 'strategy.winrate' });
    const rrText = useWatch({ control, name: 'strategy.rr' });
    const typicalText = useWatch({
        control,
        name: 'plausibility.typicalMaxExpectancyR',
    });
    const strongText = useWatch({
        control,
        name: 'plausibility.strongMaxExpectancyR',
    });
    const tradesPerDayText = useWatch({
        control,
        name: 'strategy.tradesPerDayMax',
    });
    const isPending = useAreStoredValuesPending();
    const note = isPending
        ? null
        : rulebookEdgePlausibilityNote(
              engineText,
              winrateText,
              rrText,
              typicalText,
              strongText,
              tradesPerDayText,
          );
    return (
        <SectionCard title={t('section.strategy')}>
            <TextField control={control} name="strategy.winrate" />
            <TextField control={control} name="strategy.rr" />
            <TextField control={control} name="strategy.tradesPerDayMax" />
            <div role="status">
                {note !== null && (
                    <WarningNote className="text-xs">{note}</WarningNote>
                )}
            </div>
        </SectionCard>
    );
}

function TargetsCard({ control }: { control: Control<RulebookFormValues> }) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <SectionCard title={t('section.targets')}>
            <TextField
                control={control}
                name="review.monthlyPayoutTargetCents"
            />
            <TextField control={control} name="review.targetMonthlyMultiple" />
        </SectionCard>
    );
}

function TextField({
    control,
    name,
}: {
    control: Control<RulebookFormValues>;
    name: TextFieldName;
}) {
    const text = useText('propAccountPages.rulebook');
    return (
        <SpecField
            control={control}
            copy={textFieldCopy(text, name)}
            name={name}
            spec={TEXT_FIELDS[name]}
        />
    );
}

function typedShapeOf(kind: FieldKind): TypedNumberShape {
    return kind === FieldKind.Fractions
        ? TypedNumberShape.List
        : TypedNumberShape.Single;
}

function useRulebookReset() {
    const { t } = useText('propAccountPages.rulebook');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const resetRulebook = useMutation(
        api.propAccounts.rulebook.reset.mutationOptions(),
    );
    const reset = async (onReset?: () => void) => {
        try {
            await resetRulebook.mutateAsync();
            onReset?.();
            toast.success(t('reset.done'));
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };
    return { isPending: resetRulebook.isPending, reset };
}
