import { describePlanOptIn, PlanOptIn } from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';
import {
    DEFAULT_RUNG_SIZING,
    type RungSizing,
    SIM_DEFAULTS,
} from '~/lib/prop-calculator';

import { DayStopRuleStyle, describeDayStopRule } from './describeDayStopRule';
import { readablePlanName } from './readablePlanName';
import { riskPercentToDollars } from './riskConversion';
import { type ToolPagesText } from './ToolPagesText';
import { type ToolsText } from './ToolsText';
import { type CalculatorState, SizingMode } from './types';

export enum InputsSummaryField {
    Firm = 'firm',
    FundedHorizon = 'funded-horizon',
    OptIns = 'opt-ins',
    Plan = 'plan',
    RebuyLag = 'rebuy-lag',
    RewardToRisk = 'reward-to-risk',
    Risk = 'risk',
    RungSizing = 'rung-sizing',
    TradesPerDay = 'trades-per-day',
    Winrate = 'winrate',
}

export interface InputsSummaryRow {
    field: InputsSummaryField;
    label: string;
    value: string;
}

export function describeAppliedEvalLadder(
    toolsText: ToolsText,
    state: Pick<CalculatorState, 'evalDayPolicy'>,
): null | string {
    const { format, t } = toolsText;
    const policy = state.evalDayPolicy;
    if (policy === null) return null;
    const summary = {
        rungs: policy.ladder.map((rung) => format.currency(rung)).join(' / '),
        stop: describeDayStopRule(
            toolsText,
            policy.stopRule,
            DayStopRuleStyle.Prose,
        ),
    };
    return policy.maxLossesPerDay === null
        ? t('appliedLadder.summary', summary)
        : t('appliedLadder.summaryWithLossCap', {
              ...summary,
              losses: String(policy.maxLossesPerDay),
          });
}

export function describeNonDefaultRungSizing(
    { t }: ToolsText,
    rungSizing: RungSizing,
): null | string {
    return rungSizing === DEFAULT_RUNG_SIZING
        ? null
        : t('rungSizing.nonDefault', {
              label: t(`rungSizing.label.${rungSizing}`),
          });
}

export function inputsSummaryRows(
    toolsText: ToolsText,
    accountsText: AccountsText,
    pagesText: ToolPagesText,
    state: CalculatorState,
): InputsSummaryRow[] {
    const { format, t } = toolsText;
    const values: { field: InputsSummaryField; value: string }[] = [
        { field: InputsSummaryField.Firm, value: state.firm.displayName },
        {
            field: InputsSummaryField.Plan,
            value: readablePlanName(pagesText, state.plan),
        },
        ...optInRows(accountsText, state),
        {
            field: InputsSummaryField.Winrate,
            value: format.exactPercent(state.winrate),
        },
        {
            field: InputsSummaryField.RewardToRisk,
            value: format.ratio(state.rrRatio),
        },
        {
            field: InputsSummaryField.TradesPerDay,
            value: String(state.tradesPerDay),
        },
        {
            field: InputsSummaryField.Risk,
            value: describeRisk(toolsText, state),
        },
        {
            field: InputsSummaryField.FundedHorizon,
            value: String(state.fundedHorizonDays),
        },
    ];
    if (state.rebuyLagDays > SIM_DEFAULTS.rebuyLagDays) {
        values.push({
            field: InputsSummaryField.RebuyLag,
            value: format.days(state.rebuyLagDays),
        });
    }
    const rungSizing = describeNonDefaultRungSizing(
        toolsText,
        state.rungSizing,
    );
    if (rungSizing !== null) {
        values.push({
            field: InputsSummaryField.RungSizing,
            value: rungSizing,
        });
    }
    return values.map(({ field, value }) => ({
        field,
        label: t(`inputsSummary.field.${field}`),
        value,
    }));
}

function describeRisk(
    { format, t }: ToolsText,
    state: CalculatorState,
): string {
    switch (state.sizingMode) {
        case SizingMode.Dollar: {
            return t('inputsSummary.riskDollars', {
                amount: format.currency(state.riskDollars),
            });
        }
        case SizingMode.Percent: {
            const dollars = riskPercentToDollars(
                state.riskPercent,
                state.plan.accountSize,
            );
            return t('inputsSummary.riskPercent', {
                amount: format.currency(dollars),
                percent: format.exactPercent(state.riskPercent / 100),
            });
        }
    }
}

function optInRows(
    accountsText: AccountsText,
    state: CalculatorState,
): { field: InputsSummaryField; value: string }[] {
    const taken = takenOptIns(state);
    return taken.length === 0
        ? []
        : [
              {
                  field: InputsSummaryField.OptIns,
                  value: taken
                      .map((optIn) => describePlanOptIn(accountsText, optIn))
                      .join(', '),
              },
          ];
}

function takenOptIns(state: CalculatorState): PlanOptIn[] {
    const taken: PlanOptIn[] = [];
    if (state.takesFundedReset) taken.push(PlanOptIn.FundedReset);
    if (state.takesOneTimeEarlyWithdrawal) {
        taken.push(PlanOptIn.OneTimeEarlyWithdrawal);
    }
    return taken;
}
