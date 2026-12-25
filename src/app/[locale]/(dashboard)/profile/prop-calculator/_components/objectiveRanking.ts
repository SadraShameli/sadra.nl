import {
    CENTS_PER_DOLLAR,
    contracts,
    contractsAtStop,
    type Dollars,
    dollars,
    type LadderScore,
    type LadderSearchResult,
    type PositionSizingConfig,
    type SimOutputs,
} from '~/lib/prop-calculator';
import {
    EvalSizingMode,
    type RulebookParameters,
    SizingObjective,
} from '~/lib/prop-calculator/advisor';
import {
    objectiveApplicability,
    ObjectiveApplicabilityVerdict,
    RankingSurface,
} from '~/lib/prop-calculator/advisor/actions';
import {
    type BankrollRiskOutputs,
    type BatchLossPricing,
    priceBatchLoss,
    rankRuinFirst,
    RuinFirstFallback,
} from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import {
    rulebookOwnerText,
    type RulebookSource,
} from './bankroll/rulebookSource';
import { type ToolPagesText } from './ToolPagesText';
import { type ToolsText } from './ToolsText';

export interface ComparisonRankFigures {
    readonly out: Pick<
        SimOutputs,
        'expectedMonthlyNet' | 'expectedNet' | 'expectedNetPerAttempt'
    >;
}

export interface ComparisonRankRequest<Row> {
    readonly bankrollCents: null | number;
    readonly batchLoss: (row: Row, bankroll: Dollars) => BatchLossPricing;
    readonly objective: SizingObjective;
}

export interface LadderRungPlacement {
    readonly contracts: number;
    readonly placedRisk: number;
    readonly rung: number;
}

export interface ObjectiveOption {
    readonly label: string;
    readonly objective: SizingObjective;
}

export interface PricedComparisonRow extends ComparisonRankFigures {
    readonly out: BankrollRiskOutputs & ComparisonRankFigures['out'];
}

export interface RankedComparison<Row> {
    readonly effective: SizingObjective;
    readonly label: string;
    readonly note: null | string;
    readonly rows: Row[];
}

export interface RiskRowFigures {
    readonly cycleNet: number;
    readonly monthlyNet: number;
}

export interface RiskTableObjective {
    readonly effective: SizingObjective;
    readonly label: string;
    readonly note: null | string;
    readonly requested: SizingObjective;
}

export class BatchLossCache {
    private readonly entries = new WeakMap<
        BankrollRiskOutputs,
        { readonly key: string; readonly pricing: BatchLossPricing }
    >();

    pricing(
        out: BankrollRiskOutputs,
        bankroll: Dollars,
        seed: number,
    ): BatchLossPricing {
        const key = `${bankroll}:${seed}`;
        const cached = this.entries.get(out);
        if (cached?.key === key) return cached.pricing;
        const pricing = priceBatchLoss(out, bankroll, seed);
        this.entries.set(out, { key, pricing });
        return pricing;
    }
}

export function documentedSizingHeadline(
    { format, t }: ToolsText,
    pagesText: ToolPagesText,
    rulebook: Pick<RulebookParameters, 'eval' | 'funded'>,
    source: RulebookSource,
): string {
    const owner = rulebookOwnerText(pagesText, source);
    const funded = t('objective.fundedRisk', {
        amount: format.currency(rulebook.funded.riskCents / CENTS_PER_DOLLAR),
    });
    switch (rulebook.eval.mode) {
        case EvalSizingMode.Ladder: {
            return t('objective.evalLadder', { funded, owner });
        }
        case EvalSizingMode.MaxRisk: {
            return t('objective.evalMaxRisk', {
                funded,
                multiple: format.exact(rulebook.eval.maxRiskDailyCapMultiple),
                owner,
            });
        }
    }
}

export function ladderObjectiveStar(
    result: Pick<LadderSearchResult, 'byCost' | 'bySpeed'>,
    objective: SizingObjective,
): LadderScore | null {
    const { effectiveObjective: effective } = objectiveApplicability(
        objective,
        RankingSurface.Ladder,
    );
    switch (effective) {
        case SizingObjective.CycleCash: {
            return result.byCost[0] ?? null;
        }
        case SizingObjective.MonthlyNet:
        case SizingObjective.RuinFirst: {
            return result.bySpeed[0] ?? null;
        }
    }
}

export function ladderRungPlacements(
    ladder: readonly number[],
    positionSizing: null | PositionSizingConfig,
    contractCap: null | number,
): LadderRungPlacement[] | null {
    if (positionSizing === null) return null;
    const cap = contractCap === null ? null : contracts(contractCap);
    return ladder.map((rung) => {
        const placed = contractsAtStop(rung, positionSizing, cap);
        return {
            contracts: placed.contracts,
            placedRisk: placed.placedRisk,
            rung,
        };
    });
}

export function objectiveOptions(
    engineText: EngineText,
): readonly ObjectiveOption[] {
    return Object.values(SizingObjective).map((objective) => ({
        label: engineText.t(`advisor.objective.label.${objective}`),
        objective,
    }));
}

export function rankComparison<Row extends ComparisonRankFigures>(
    engineText: EngineText,
    rows: readonly Row[],
    request: ComparisonRankRequest<Row>,
): RankedComparison<Row> {
    switch (request.objective) {
        case SizingObjective.CycleCash: {
            return rankedBy(
                engineText,
                rows,
                SizingObjective.CycleCash,
                byCycleNet,
            );
        }
        case SizingObjective.MonthlyNet: {
            return rankedBy(
                engineText,
                rows,
                SizingObjective.MonthlyNet,
                byMonthlyNet,
            );
        }
        case SizingObjective.RuinFirst: {
            const ranking = rankRuinFirst(rows, {
                bankroll:
                    request.bankrollCents === null
                        ? null
                        : dollars(request.bankrollCents / CENTS_PER_DOLLAR),
                batchLoss: request.batchLoss,
            });
            return rankedAs(
                engineText,
                isRankedRuinFirst(ranking.fallback)
                    ? SizingObjective.RuinFirst
                    : SizingObjective.MonthlyNet,
                ranking.fallback === null
                    ? null
                    : engineText.t(
                          `economics.ruinFirstFallback.${ranking.fallback}`,
                      ),
                ranking.rows,
            );
        }
    }
}

export function riskRowFigures(
    out: Pick<SimOutputs, 'expectedMonthlyNet' | 'expectedNet'>,
): RiskRowFigures {
    return {
        cycleNet: out.expectedNet,
        monthlyNet: out.expectedMonthlyNet,
    };
}

export function riskTableObjective(
    { t }: ToolsText,
    engineText: EngineText,
    requested: SizingObjective,
    surface: RankingSurface = RankingSurface.DocumentedRules,
): RiskTableObjective {
    const applicability = objectiveApplicability(requested, surface);
    return {
        effective: applicability.effectiveObjective,
        label: engineText.t(`advisor.objective.label.${requested}`),
        note:
            applicability.verdict === ObjectiveApplicabilityVerdict.Applicable
                ? null
                : t('objective.ruinFirstNote'),
        requested,
    };
}

export function starredRows<Row>(
    rows: readonly Row[],
    objective: SizingObjective,
    figures: (row: Row) => RiskRowFigures,
): ReadonlySet<Row> {
    const { effectiveObjective: effective } = objectiveApplicability(
        objective,
        RankingSurface.DocumentedRules,
    );
    const score = (row: Row): number => {
        const { cycleNet, monthlyNet } = figures(row);
        return effective === SizingObjective.CycleCash ? cycleNet : monthlyNet;
    };
    let best = -Infinity;
    for (const row of rows) best = Math.max(best, score(row));
    return new Set(rows.filter((row) => score(row) === best));
}

function byCycleNet(
    a: ComparisonRankFigures,
    b: ComparisonRankFigures,
): number {
    return b.out.expectedNet - a.out.expectedNet;
}

function byMonthlyNet(
    a: ComparisonRankFigures,
    b: ComparisonRankFigures,
): number {
    return b.out.expectedMonthlyNet - a.out.expectedMonthlyNet;
}

function isRankedRuinFirst(fallback: null | RuinFirstFallback): boolean {
    return fallback === null || fallback === RuinFirstFallback.NoPositiveEv;
}

function rankedAs<Row>(
    engineText: EngineText,
    effective: SizingObjective,
    note: null | string,
    rows: Row[],
): RankedComparison<Row> {
    return {
        effective,
        label: engineText.t(`advisor.objective.label.${effective}`),
        note,
        rows,
    };
}

function rankedBy<Row>(
    engineText: EngineText,
    rows: readonly Row[],
    effective: SizingObjective,
    compare: (a: Row, b: Row) => number,
): RankedComparison<Row> {
    return rankedAs(engineText, effective, null, rows.toSorted(compare));
}
