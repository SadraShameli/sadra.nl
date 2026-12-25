'use client';

import { useId } from 'react';
import { Controller, useFormState, useWatch } from 'react-hook-form';

import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { useAreStoredValuesPending } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/StoredFormValues';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { Field, FieldError, FieldLabel, FieldRow } from '~/components/ui/field';
import { Switch } from '~/components/ui/switch';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import { compareText, usdCents, usdCentsText } from '~/lib/prop-accounts';
import { recordedAtLiveText } from '~/lib/prop-accounts/firms';
import {
    DayStopRuleKind,
    type FirmId,
    fraction,
    LISTED_FIRM_IDS,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    EvalSizingMode,
    HARD_RULE_2_MIN_RETAINED_CUSHION_CENTS,
    LadderFractionSource,
    ReviewWeekday,
    RiskDisplayUnit,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';
import { edgePlausibilityNoteText } from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { cn } from '~/lib/utilities';

import { DeviationCard } from './DeviationCard';
import {
    FieldKind,
    hazardFieldLabel,
    hazardFieldName,
    hazardFieldSpec,
    type MeasuredHazard,
    parseText,
    type RulebookFieldName,
} from './rulebookFormValues';
import {
    ChoiceField,
    type RulebookControl,
    SectionCard,
    SettingInput,
    SettingLayout,
    TextField,
} from './SettingFields';
import { useMeasuredHazards } from './useMeasuredHazards';

const FIRMS_BY_NAME: readonly FirmId[] = LISTED_FIRM_IDS.toSorted(
    (left, right) =>
        compareText(hazardFieldLabel(left), hazardFieldLabel(right)),
);

const WEEKDAY_ORDER: readonly ReviewWeekday[] = [
    ReviewWeekday.Monday,
    ReviewWeekday.Tuesday,
    ReviewWeekday.Wednesday,
    ReviewWeekday.Thursday,
    ReviewWeekday.Friday,
    ReviewWeekday.Saturday,
    ReviewWeekday.Sunday,
];

export function AlertsSection({ control }: { control: RulebookControl }) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <>
            <SectionCard title={t('section.alerts')}>
                <div className="flex flex-col">
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="alerts.evalDaysRemainingWarning"
                    />
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="alerts.evalNearFloorDrawdownFraction"
                    />
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="alerts.fundedNearFloorRiskMultiple"
                    />
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="alerts.payoutReadyLossFraction"
                    />
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="alerts.payoutReadyRiskAboveRungCents"
                    />
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="alerts.dayLossBankrollFraction"
                    />
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="alerts.firmProfitConcentrationCount"
                    />
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="alerts.firmProfitConcentrationShare"
                    />
                </div>
            </SectionCard>
            <SectionCard title={t('section.plausibility')}>
                <div className="flex flex-col">
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="plausibility.typicalMaxExpectancyR"
                    />
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="plausibility.strongMaxExpectancyR"
                    />
                </div>
            </SectionCard>
            <SectionCard
                description={t('samplesDescription')}
                title={t('section.samples')}
            >
                <FieldRow className="md:grid-cols-5" isPairedOnPhone>
                    <TextField
                        control={control}
                        name="samples.minEvalAttempts"
                    />
                    <TextField
                        control={control}
                        name="samples.minFundedAccounts"
                    />
                    <TextField
                        control={control}
                        name="samples.minEndedAccounts"
                    />
                    <TextField control={control} name="samples.minTrades" />
                    <TextField
                        control={control}
                        name="samples.minClosedRounds"
                    />
                </FieldRow>
            </SectionCard>
        </>
    );
}

export function BankrollSection({ control }: { control: RulebookControl }) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <>
            <SectionCard title={t('section.bankroll')}>
                <FieldRow columns={4} isPairedOnPhone>
                    <TextField
                        control={control}
                        name="bankroll.lossRiskThreshold"
                    />
                    <TextField
                        control={control}
                        name="bankroll.objectiveSwitchCents"
                    />
                    <TextField
                        control={control}
                        name="bankroll.defaultRoundBudgetCents"
                    />
                    <TextField control={control} name="bankroll.roundGapDays" />
                </FieldRow>
                <FieldRow columns={3} isPairedOnPhone>
                    <TextField
                        control={control}
                        name="bankroll.dailyAccountCapacity"
                    />
                    <TextField
                        control={control}
                        name="bankroll.accountsPerSession"
                    />
                    <TextField
                        control={control}
                        name="bankroll.sessionHoursPerDay"
                    />
                </FieldRow>
            </SectionCard>
            <SectionCard title={t('section.targets')}>
                <div className="flex flex-col">
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="review.monthlyPayoutTargetCents"
                    />
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="review.targetMonthlyMultiple"
                    />
                </div>
            </SectionCard>
        </>
    );
}

export function BasicsSection({
    control,
    onOpenField,
    parsed,
}: {
    control: RulebookControl;
    onOpenField: (name: RulebookFieldName) => void;
    parsed: null | RulebookParameters;
}) {
    return (
        <>
            <StrategyCard control={control} />
            <FundedCard control={control} />
            <PayoutCard control={control} />
            <DeviationCard onOpenField={onOpenField} parsed={parsed} />
        </>
    );
}

export function EvalSection({ control }: { control: RulebookControl }) {
    const { t } = useText('propAccountPages.rulebook');
    const mode = useWatch({ control, name: 'eval.mode' });
    const { errors } = useFormState({ control, name: 'eval' });
    const isLadderShown =
        mode === EvalSizingMode.Ladder ||
        errors.eval?.generalDerivation !== undefined ||
        errors.eval?.mffSearchFractions !== undefined;
    return (
        <SectionCard
            info={<p>{t('eval.riskNotStored')}</p>}
            title={t('section.eval')}
        >
            <FieldRow columns={isLadderShown ? 2 : undefined}>
                <ChoiceField
                    control={control}
                    label={t('eval.mode')}
                    labelOf={(mode: EvalSizingMode) =>
                        t(`eval.modeOption.${mode}`)
                    }
                    name="eval.mode"
                    options={Object.values(EvalSizingMode)}
                    standard={DEFAULT_RULEBOOK.eval.mode}
                />
                {isLadderShown && (
                    <ChoiceField
                        control={control}
                        info={t('eval.ladderSourceHint')}
                        label={t('eval.ladderSource')}
                        labelOf={(source: LadderFractionSource) =>
                            t(`eval.ladderSourceOption.${source}`)
                        }
                        name="eval.ladderFractionSource"
                        options={Object.values(LadderFractionSource)}
                        standard={DEFAULT_RULEBOOK.eval.ladderFractionSource}
                    />
                )}
            </FieldRow>
            {isLadderShown && (
                <FieldRow columns={3} isPairedOnPhone>
                    <TextField
                        control={control}
                        name="eval.generalDerivation.firstRungFraction"
                    />
                    <TextField
                        control={control}
                        name="eval.generalDerivation.escalation"
                    />
                    <TextField
                        control={control}
                        name="eval.mffSearchFractions"
                    />
                </FieldRow>
            )}
            <div className="flex flex-col">
                <TextField
                    control={control}
                    layout={SettingLayout.Row}
                    name="eval.roundingStepCents"
                />
                <TextField
                    control={control}
                    layout={SettingLayout.Row}
                    name="eval.maxRiskDailyCapMultiple"
                />
            </div>
        </SectionCard>
    );
}

export function LiveSection({ control }: { control: RulebookControl }) {
    const { t } = useText('propAccountPages.rulebook');
    const { failed, measured, pending, refreshFailed, unavailable } =
        useMeasuredHazards();
    return (
        <>
            <SectionCard title={t('section.live')}>
                <div className="flex flex-col">
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="live.cushionPercent.preLock"
                    />
                    <TextField
                        control={control}
                        isHintShown
                        layout={SettingLayout.Row}
                        name="live.cushionPercent.postLock"
                    />
                </div>
            </SectionCard>
            <SectionCard
                description={t('hazard.info')}
                isComputing={pending}
                title={t('hazard.title')}
            >
                {failed && (
                    <QueryErrorNotice
                        canRetry
                        message={t('hazard.unavailable')}
                    />
                )}
                {refreshFailed && (
                    <StatusRow
                        actions={<RetryFailedLoads />}
                        detail={t('hazard.outdatedDetail')}
                        title={t('hazard.outdatedTitle')}
                        tone={StatusTone.Warn}
                    />
                )}
                <div className="flex flex-col">
                    {FIRMS_BY_NAME.map((firmId) => (
                        <HazardRow
                            control={control}
                            firmId={firmId}
                            isMeasuredRead={!pending && !failed}
                            isOutdated={refreshFailed}
                            key={firmId}
                            measured={measured[firmId]}
                            unavailableText={unavailable[firmId]?.text}
                        />
                    ))}
                </div>
            </SectionCard>
        </>
    );
}

export function ReviewSection({ control }: { control: RulebookControl }) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <>
            <SectionCard title={t('section.review')}>
                <FieldRow className="md:grid-cols-[minmax(0,1fr)_12rem]">
                    <ChoiceField
                        control={control}
                        label={t('reviewDay')}
                        labelOf={(weekday: ReviewWeekday) =>
                            t(`weekday.${weekday}`)
                        }
                        name="review.weekday"
                        options={WEEKDAY_ORDER}
                        standard={DEFAULT_RULEBOOK.review.weekday}
                    />
                    <TextField
                        control={control}
                        name="review.fundedStaleDays"
                    />
                </FieldRow>
            </SectionCard>
            <SectionCard title={t('section.display')}>
                <FieldRow className="md:grid-cols-[minmax(0,1fr)_12rem]">
                    <ChoiceField
                        control={control}
                        info={t('riskUnit.hint')}
                        label={t('riskUnit.label')}
                        labelOf={(unit: RiskDisplayUnit) =>
                            t(`riskUnit.option.${unit}`)
                        }
                        name="display.riskUnit"
                        options={Object.values(RiskDisplayUnit)}
                        standard={DEFAULT_RULEBOOK.display.riskUnit}
                    />
                    <TextField
                        control={control}
                        name="display.nextPayoutHighlightDays"
                    />
                </FieldRow>
            </SectionCard>
        </>
    );
}

function FundedCard({ control }: { control: RulebookControl }) {
    const { t } = useText('propAccountPages.rulebook');
    const toolsText = useText('propTools');
    const stopKind = useWatch({ control, name: 'funded.stopRule.kind' });
    return (
        <SectionCard title={t('section.funded')}>
            <FieldRow columns={4} isPairedOnPhone>
                <TextField control={control} name="funded.riskCents" />
                <TextField control={control} name="funded.takeProfitCents" />
                <TextField control={control} name="funded.tradesPerDayMax" />
                <TextField
                    control={control}
                    name="execution.maxTradesPerWindow"
                />
            </FieldRow>
            <FieldRow columns={2}>
                <ChoiceField
                    className={cn(
                        stopKind !== DayStopRuleKind.AfterKLosses &&
                            stopKind !== DayStopRuleKind.AfterTarget &&
                            'md:col-span-2',
                    )}
                    control={control}
                    label={t('dayStop')}
                    labelOf={(kind: DayStopRuleKind) =>
                        toolsText.t(`dayStop.kind.${kind}`)
                    }
                    name="funded.stopRule.kind"
                    options={Object.values(DayStopRuleKind)}
                    standard={DEFAULT_RULEBOOK.funded.stopRule.kind}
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
            </FieldRow>
        </SectionCard>
    );
}

function HazardRow({
    control,
    firmId,
    isMeasuredRead,
    isOutdated,
    measured,
    unavailableText,
}: {
    control: RulebookControl;
    firmId: FirmId;
    isMeasuredRead: boolean;
    isOutdated: boolean;
    measured: MeasuredHazard | undefined;
    unavailableText: string | undefined;
}) {
    const text = useText('propAccountPages.rulebook');
    const id = useId();
    const label = hazardFieldLabel(firmId);
    return (
        <Controller
            control={control}
            name={hazardFieldName(firmId)}
            render={({ field, fieldState }) => (
                <Field
                    className="grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-x-4 gap-y-2 border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0 md:grid-cols-[13rem_7rem_minmax(0,1fr)]"
                    data-invalid={fieldState.invalid}
                >
                    <FieldLabel htmlFor={id}>{label}</FieldLabel>
                    <SettingInput
                        field={field}
                        id={id}
                        isInvalid={fieldState.invalid}
                        kind={hazardFieldSpec(firmId).kind}
                        placeholder={text.t('empty.short')}
                    />
                    <div className="text-sm text-ink-muted empty:hidden max-md:col-span-2">
                        {measured === undefined ? (
                            isMeasuredRead && (
                                <>
                                    {unavailableText === undefined
                                        ? text.t('hazard.noAccounts')
                                        : text.t('hazard.notMeasured', {
                                              reason: unavailableText,
                                          })}
                                </>
                            )
                        ) : (
                            <MeasuredHazardNote
                                firmName={label}
                                isOutdated={isOutdated}
                                measured={measured}
                                setText={field.onChange}
                            />
                        )}
                    </div>
                    <FieldError
                        className="col-span-full"
                        errors={[fieldState.error]}
                    />
                </Field>
            )}
        />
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
        moved: measured.movedLiveCount,
        payouts: String(measured.paidPayouts),
        rate: format.percent(measured.rate),
    };
    return (
        <div className="flex flex-wrap items-center gap-2">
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

function PayoutCard({ control }: { control: RulebookControl }) {
    const { format, t } = useText('propAccountPages.rulebook');
    const switchId = useId();
    const minimum = usdCentsText(
        format,
        usdCents(HARD_RULE_2_MIN_RETAINED_CUSHION_CENTS),
    );
    const isLessAllowed = useWatch({
        control,
        name: 'payout.allowBelowHardRule2',
    });
    return (
        <SectionCard title={t('section.payouts')}>
            <div className="flex flex-col">
                <TextField
                    control={control}
                    layout={SettingLayout.Row}
                    name="payout.requestCents"
                />
                <TextField
                    control={control}
                    footer={
                        <Controller
                            control={control}
                            name="payout.allowBelowHardRule2"
                            render={({ field }) => (
                                <div className="flex items-center gap-2">
                                    <Switch
                                        checked={field.value}
                                        id={switchId}
                                        onCheckedChange={field.onChange}
                                        ref={field.ref}
                                    />
                                    <FieldLabel
                                        className="font-normal"
                                        htmlFor={switchId}
                                    >
                                        {t('payout.allowBelow', { minimum })}
                                    </FieldLabel>
                                </div>
                            )}
                        />
                    }
                    layout={SettingLayout.Row}
                    name="payout.retainedCushionCents"
                />
            </div>
            {isLessAllowed && (
                <StatusRow
                    detail={t('payout.breaksDetail', { minimum })}
                    title={t('payout.breaks')}
                    tone={StatusTone.Warn}
                />
            )}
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

function StrategyCard({ control }: { control: RulebookControl }) {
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
            <FieldRow columns={3} isPairedOnPhone>
                <TextField control={control} name="strategy.winrate" />
                <TextField control={control} name="strategy.rr" />
                <TextField control={control} name="strategy.tradesPerDayMax" />
            </FieldRow>
            <div className="empty:hidden" role="status">
                {note !== null && (
                    <WarningNote className="text-sm">{note}</WarningNote>
                )}
            </div>
        </SectionCard>
    );
}
