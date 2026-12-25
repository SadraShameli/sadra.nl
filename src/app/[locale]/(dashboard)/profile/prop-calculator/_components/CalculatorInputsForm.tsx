'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { InputsBesideResults } from '~/components/InputsBesideResults';
import { ToolPanel } from '~/components/ToolPanel';
import { FieldRow } from '~/components/ui/field';
import { Separator } from '~/components/ui/separator';
import { CALCULATOR_SCALAR_BOUNDS } from '~/lib/schemas/url';

import {
    AppliedEvalLadderNotice,
    EvalLadderScope,
} from './AppliedEvalLadderNotice';
import {
    useCalculatorActions,
    useCalculatorInputs,
} from './CalculatorProvider';
import FirmPlanPicker from './FirmPlanPicker';
import PlanStats from './PlanStats';
import { RuleNumberField } from './RuleNumberField';
import { tradingInputBounds } from './tradingInputBounds';
import TradingInputs from './TradingInputs';
import { useToolRulebook } from './useToolRulebook';

interface CalculatorInputsFormProperties {
    aside?: ReactNode;
    asideOnPhone?: ReactNode;
    evalLadderScope?: EvalLadderScope;
}

export function CalculatorInputsForm({
    aside,
    asideOnPhone,
    evalLadderScope = EvalLadderScope.Applied,
}: CalculatorInputsFormProperties) {
    const t = useTranslations('propTools');
    const { firms, state } = useCalculatorInputs();
    const { rulebook } = useToolRulebook();
    const actions = useCalculatorActions();
    const bounds = tradingInputBounds();

    const tradingInputs = (
        <TradingInputs
            activationDiscountPercent={state.activationDiscountPercent}
            commissionPerRoundTrip={state.commissionPerRoundTrip}
            copyAccounts={state.copyAccounts}
            dayStop={state.dayStop}
            evalDiscountPercent={state.evalDiscountPercent}
            firmDisplayName={state.firm.displayName}
            idleDayProbability={state.idleDayProbability}
            instrument={state.instrument}
            isInWindow={aside === undefined}
            linkActivationDiscount={state.linkActivationDiscount}
            liveTransferHazard={state.liveTransferHazard}
            maxAttempts={state.maxAttempts}
            maxCopyAccounts={state.firm.maxFundedAccounts(state.plan)}
            maxEvalDays={state.maxEvalDays}
            monthlySubscriptionDiscountPercent={
                state.monthlySubscriptionDiscountPercent
            }
            onActivationDiscountPercentChange={
                actions.setActivationDiscountPercent
            }
            onCommissionPerRoundTripChange={actions.setCommissionPerRoundTrip}
            onCopyAccountsChange={actions.setCopyAccounts}
            onDayStopChange={actions.setDayStop}
            onEvalDiscountPercentChange={actions.setEvalDiscountPercent}
            onIdleDayProbabilityChange={actions.setIdleDayProbability}
            onInstrumentChange={actions.setInstrument}
            onLinkActivationDiscountChange={actions.setLinkActivationDiscount}
            onLiveTransferHazardChange={actions.setLiveTransferHazard}
            onMaxAttemptsChange={actions.setMaxAttempts}
            onMaxEvalDaysChange={actions.setMaxEvalDays}
            onMonthlySubscriptionDiscountPercentChange={
                actions.setMonthlySubscriptionDiscountPercent
            }
            onPayoutRequestSizeChange={actions.setPayoutRequestSize}
            onResetCoupon={actions.resetCoupon}
            onResetDiscountPercentChange={actions.setResetDiscountPercent}
            onRetainedCushionChange={actions.setRetainedCushion}
            onRiskDollarsChange={actions.setRiskDollars}
            onRiskPercentChange={actions.setRiskPercent}
            onRrRatioChange={actions.setRrRatio}
            onRungSizingChange={actions.setRungSizing}
            onSeedChange={actions.setSeed}
            onSizingModeChange={actions.setSizingMode}
            onStopPointsChange={actions.setStopPoints}
            onTakesFundedResetChange={actions.setTakesFundedReset}
            onTakesOneTimeEarlyWithdrawalChange={
                actions.setTakesOneTimeEarlyWithdrawal
            }
            onTradesPerDayChange={actions.setTradesPerDay}
            onTrialsChange={actions.setTrials}
            onWinrateChange={actions.setWinrate}
            payoutRequestSize={state.payoutRequestSize}
            plan={state.plan}
            plausibilityThresholds={rulebook.plausibility}
            resetDiscountPercent={state.resetDiscountPercent}
            retainedCushion={state.retainedCushion}
            riskDollars={state.riskDollars}
            riskPercent={state.riskPercent}
            rrRatio={state.rrRatio}
            rungSizing={state.rungSizing}
            seed={state.seed}
            sizingMode={state.sizingMode}
            stopPoints={state.stopPoints}
            takesFundedReset={state.takesFundedReset}
            takesOneTimeEarlyWithdrawal={state.takesOneTimeEarlyWithdrawal}
            tradesPerDay={state.tradesPerDay}
            trials={state.trials}
            winrate={state.winrate}
        >
            <Separator />
            <FieldRow columns={2} isPairedOnPhone>
                <RuleNumberField
                    id="funded-horizon-days"
                    info={t('inputs.fundedHorizonInfo')}
                    label={t('fieldLabel.fundedHorizonDays')}
                    onValid={actions.setFundedHorizonDays}
                    rule={{ ...bounds.fundedHorizonDays, isWhole: true }}
                    value={state.fundedHorizonDays}
                />
                <RuleNumberField
                    id="rebuy-lag-days"
                    info={t('inputs.rebuyLagInfo')}
                    label={t('fieldLabel.rebuyLagDays')}
                    onValid={actions.setRebuyLagDays}
                    rule={CALCULATOR_SCALAR_BOUNDS.rebuyLag}
                    value={state.rebuyLagDays}
                />
            </FieldRow>
        </TradingInputs>
    );

    const planInputs = (
        <>
            <FirmPlanPicker
                firm={state.firm}
                firms={firms}
                isStacked={aside === undefined}
                onFirmChange={actions.setFirm}
                onPlanChange={actions.setPlan}
                plan={state.plan}
            />
            <PlanStats plan={state.plan} />
        </>
    );

    return (
        <>
            <AppliedEvalLadderNotice scope={evalLadderScope} />
            {aside === undefined ? (
                <>
                    {planInputs}
                    <Separator />
                    {tradingInputs}
                </>
            ) : (
                <>
                    <ToolPanel title={t('inputs.planTitle')}>
                        {planInputs}
                    </ToolPanel>
                    <InputsBesideResults
                        inputs={
                            <>
                                {tradingInputs}
                                {asideOnPhone}
                            </>
                        }
                        results={aside}
                    />
                </>
            )}
        </>
    );
}
