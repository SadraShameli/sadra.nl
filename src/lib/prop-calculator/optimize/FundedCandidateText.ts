import {
    ContractLimitKind,
    formatOneContractRisk,
    formatWholeCentDollars,
    fundedContractLimit,
    placedFundedRiskAt,
    type Plan,
    type PositionSizingConfig,
    TRADING_DAYS_PER_MONTH,
} from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    resolveCopyAccounts,
    SIM_DEFAULTS,
    type SimInputs,
    type SimOutputs,
} from '~/lib/prop-calculator/simulator';

import {
    type BuiltFundedCandidates,
    fundedPlacementText,
} from './FundedCandidate';
import { FundedSortKey, survivorCount } from './FundedCandidateSweep';

export function belowOneContractClause(
    text: EngineText,
    positionSizing: PositionSizingConfig,
): string {
    return text.t('optimize.note.belowOneContract', {
        contractRisk: formatOneContractRisk(text, positionSizing),
        stop: text.format.exact(positionSizing.stopPoints),
        symbol: positionSizing.instrument.symbol,
    });
}

export function flatsBelowOneContractNote(
    text: EngineText,
    dollars: readonly number[],
    positionSizing: null | PositionSizingConfig,
): null | string {
    return positionSizing === null || dollars.length === 0
        ? null
        : text.t('optimize.note.flatsLeftOut', {
              amounts: wholeCentList(text, dollars),
              reason: belowOneContractClause(text, positionSizing),
          });
}

export function fundedPlacementNotes(
    text: EngineText,
    build: Pick<BuiltFundedCandidates, 'flatsBelowOneContract' | 'placedFlats'>,
    positionSizing: PositionSizingConfig,
    plan: Plan,
): string[] {
    const belowOneContract = flatsBelowOneContractNote(
        text,
        build.flatsBelowOneContract,
        positionSizing,
    );
    return [
        ...(belowOneContract === null ? [] : [belowOneContract]),
        text.t('optimize.note.placement', {
            stop: text.format.exact(positionSizing.stopPoints),
            symbol: positionSizing.instrument.symbol,
        }),
        ...collapsedFlatNotes(text, build.placedFlats, positionSizing, plan),
    ];
}

export function fundedRowCells(
    { format }: EngineText,
    label: string,
    out: SimOutputs,
    trials: number,
): string[] {
    return [
        label,
        format.currency(out.expectedNet),
        format.currency(out.expectedHorizonCredit),
        format.currency(out.expectedMonthlyNet),
        format.currency(out.expectedMonthlyRealizedNet),
        format.simulatedShare(out.fundedBustProbability, trials),
        `${survivorCount(out, trials)}/${trials}`,
    ];
}

export function fundedRowHeaders({ t }: EngineText): readonly string[] {
    return [
        t('optimize.rowHeader.fundedPolicy'),
        t('optimize.rowHeader.perCycleNet'),
        t('optimize.rowHeader.horizonCredit'),
        t('optimize.rowHeader.monthlyNet'),
        t('optimize.rowHeader.monthlyExCredit'),
        t('optimize.rowHeader.bustWhenFunded'),
        t('optimize.rowHeader.survivors'),
    ];
}

export function fundedRowStandardErrors(
    { format }: EngineText,
    out: Pick<SimOutputs, 'estimates'>,
    trials: number,
): (null | string)[] {
    const { estimates } = out;
    return [
        null,
        format.currency(estimates.expectedNet.standardError),
        format.currency(estimates.expectedHorizonCredit.standardError),
        format.currency(estimates.expectedMonthlyNet.standardError),
        format.currency(estimates.expectedMonthlyRealizedNet.standardError),
        format.percent(estimates.fundedBustProbability.standardError),
        format.number(
            estimates.fundedSurvivalProbability.standardError * trials,
            1,
        ),
    ];
}

export function fundedSortDescription(
    { format, t }: EngineText,
    sort: FundedSortKey,
    base: SimInputs,
): string {
    switch (sort) {
        case FundedSortKey.Cycle: {
            return t('optimize.sortDescription.cycle', {
                evalDays: format.exact(base.maxEvalDays),
                fundedDays: format.exact(base.fundedHorizonDays),
            });
        }
        case FundedSortKey.Monthly: {
            const rebuyLagDays = base.rebuyLagDays ?? SIM_DEFAULTS.rebuyLagDays;
            const copyAccounts = resolveCopyAccounts(base.copyAccounts);
            const slots =
                copyAccounts > 1
                    ? t('optimize.sortDescription.slots', {
                          count: String(copyAccounts),
                      })
                    : t('optimize.sortDescription.oneSlot');
            return t('optimize.sortDescription.monthly', {
                fundedDays: String(base.fundedHorizonDays),
                monthDays: String(TRADING_DAYS_PER_MONTH),
                rebuyLagDays: format.exact(rebuyLagDays),
                slots,
            });
        }
    }
}

export function fundedSurvivorsNote(
    { format, t }: EngineText,
    trials: number,
): string {
    return t('optimize.survivors', { trials: format.exact(trials) });
}

export function ladderRungsBelowOneContractText(
    text: EngineText,
    rungs: readonly number[],
    positionSizing: PositionSizingConfig,
): string {
    return text.t('optimize.note.ladderRungsBelowOneContract', {
        amounts: wholeCentList(text, rungs),
        reason: belowOneContractClause(text, positionSizing),
    });
}

function collapsedFlatNotes(
    text: EngineText,
    dollars: readonly number[],
    positionSizing: PositionSizingConfig,
    plan: Plan,
): string[] {
    if (hasTieredFundedContractLimit(plan, positionSizing)) return [];
    const groups = Map.groupBy(dollars, (dollar) =>
        fundedPlacementText(
            text,
            [placedFundedRiskAt(dollar, positionSizing, plan)],
            positionSizing.instrument.symbol,
        ),
    );
    return [...groups]
        .filter(([, group]) => group.length > 1)
        .map(([placement, group]) =>
            text.t('optimize.note.collapsedFlats', {
                amounts: text.format.conjunctionList(
                    group.map((dollar) => formatWholeCentDollars(text, dollar)),
                ),
                placement,
            }),
        );
}

function hasTieredFundedContractLimit(
    plan: Plan,
    positionSizing: PositionSizingConfig,
): boolean {
    return (
        fundedContractLimit(
            plan.contractLimits,
            positionSizing.instrument.isMicro,
        )?.kind === ContractLimitKind.Tiered
    );
}

function wholeCentList(text: EngineText, dollars: readonly number[]): string {
    return dollars
        .map((dollar) => formatWholeCentDollars(text, dollar))
        .join(', ');
}
