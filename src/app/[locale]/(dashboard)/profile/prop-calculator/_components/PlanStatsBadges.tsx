'use client';

import { DetailList, type DetailListItem } from '~/components/DetailList';
import { Badge } from '~/components/ui/badge';
import { useText } from '~/lib/i18n/useText';
import { AccountStage } from '~/lib/prop-accounts/core';
import {
    type DrawdownStrategy,
    type PayoutTier,
    type Plan,
    TradingPhase,
} from '~/lib/prop-calculator';
import { planConsistencyLabels } from '~/lib/prop-calculator/describe';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { modeledLivePlan } from '~/lib/prop-calculator/firms';
import { cn } from '~/lib/utilities';

import { describeConsistencyBadge } from './consistencyBadge';
import { dailyLossLimitLabel } from './dailyLossLimitLabel';
import { formatPtdd, planPtdd, ptddBench } from './ptddBench';
import { stagedLabel } from './stagedLabel';
import { type ToolsText } from './ToolsText';

enum PlanStatId {
    Consistency = 'consistency',
    DailyLoss = 'daily-loss',
    Drawdown = 'drawdown',
    MinDays = 'min-days',
    Payout = 'payout',
    ProfitTargetToDrawdown = 'ptdd',
}

interface PlanStat {
    id: PlanStatId;
    label: string;
    value: string;
    valueClassName?: string;
}

interface PlanStatsBadgesProperties {
    plan: Plan;
    stage?: AccountStage;
}

export default function PlanStatsBadges({
    plan,
    stage,
}: PlanStatsBadgesProperties) {
    const toolsText = useText('propTools');
    const engineText = useText('propEngine');
    const stats = statsAt(toolsText, engineText, plan, stage);
    return (
        <div
            className={cn(
                'app-prop-calculator__plan-stats-badges',
                '@container',
            )}
        >
            <DetailList
                className="@2xl:hidden"
                items={stats.map(detailItem)}
                label={toolsText.t('planStats.label')}
            />
            <div className="flex flex-wrap items-center gap-2 @max-2xl:hidden">
                {stats.map((stat) => (
                    <Badge className="gap-1.5 font-normal" key={stat.id}>
                        <span className="text-muted-foreground">
                            {stat.label}
                        </span>
                        <PlanStatValue
                            className="font-semibold tabular-nums"
                            stat={stat}
                        />
                    </Badge>
                ))}
            </div>
        </div>
    );
}

function consistencyStat(
    { t }: ToolsText,
    value: null | string,
): readonly PlanStat[] {
    return value === null
        ? []
        : [
              {
                  id: PlanStatId.Consistency,
                  label: t('planStats.consistency'),
                  value,
              },
          ];
}

function dailyLossLabelAt(
    { t }: ToolsText,
    engineText: EngineText,
    plan: Plan,
    phase: TradingPhase,
): null | string {
    if (phase === TradingPhase.Eval && plan.isInstantFunded) return null;
    const limit = dailyLossLimitLabel(
        engineText,
        plan.dailyLossLimitFor(phase),
    );
    return limit !== null && plan.isDailyLossLimitTerminating(phase)
        ? t('planStats.dailyLossHard', { limit })
        : limit;
}

function dailyLossStat(
    { t }: ToolsText,
    value: null | string,
): readonly PlanStat[] {
    return value === null
        ? []
        : [
              {
                  id: PlanStatId.DailyLoss,
                  label: t('planStats.dailyLoss'),
                  value,
              },
          ];
}

function detailItem(stat: PlanStat): DetailListItem {
    return {
        id: stat.id,
        label: stat.label,
        value: <PlanStatValue stat={stat} />,
    };
}

function drawdownLabel(
    engineText: EngineText,
    { kind }: Pick<DrawdownStrategy, 'kind'>,
): string {
    return engineText.t(`describe.drawdownKind.${kind}`);
}

function drawdownStat({ t }: ToolsText, value: string): PlanStat {
    return {
        id: PlanStatId.Drawdown,
        label: t('planStats.drawdown'),
        value,
        valueClassName: 'inline-block first-letter:uppercase',
    };
}

function evalOnlyStats(
    { format, t }: ToolsText,
    plan: Plan,
): Readonly<Record<'minDays' | 'target', readonly PlanStat[]>> {
    const ptdd = planPtdd(plan);
    return {
        minDays:
            plan.minTradingDays > 0
                ? [
                      {
                          id: PlanStatId.MinDays,
                          label: t('planStats.minDays'),
                          value: String(plan.minTradingDays),
                      },
                  ]
                : [],
        target: [
            {
                id: PlanStatId.ProfitTargetToDrawdown,
                label: t('planStats.ptdd'),
                value: t('planStats.ptddValue', {
                    bench: t(`ptddBench.${ptddBench(ptdd)}`),
                    ratio: formatPtdd(format, ptdd),
                }),
            },
        ],
    };
}

function liveStats(
    toolsText: ToolsText,
    engineText: EngineText,
    plan: Plan,
): readonly PlanStat[] {
    const livePlan = modeledLivePlan(plan.id);
    if (livePlan === null) return [];
    const dailyLossLimit = livePlan.dailyLossLimitFor(livePlan.initialState());
    return [
        ...(livePlan.liveDrawdown === null
            ? []
            : [
                  drawdownStat(
                      toolsText,
                      drawdownLabel(engineText, livePlan.liveDrawdown),
                  ),
              ]),
        payoutStat(toolsText, livePlan.payoutTiers),
        ...dailyLossStat(
            toolsText,
            dailyLossLimit === null
                ? null
                : toolsText.format.wholeOrCentsCurrency(dailyLossLimit),
        ),
    ];
}

function payoutStat(
    { format, t }: ToolsText,
    tiers: readonly Pick<PayoutTier, 'traderShare'>[],
): PlanStat {
    const first = format.percent(tiers[0]?.traderShare ?? 1, 0);
    const last = format.percent(tiers.at(-1)?.traderShare ?? 1, 0);
    return {
        id: PlanStatId.Payout,
        label: t('planStats.payout'),
        value: first === last ? first : `${first}–${last}`,
    };
}

function planPayoutStat(toolsText: ToolsText, plan: Plan): PlanStat {
    return payoutStat(
        toolsText,
        plan.payoutSplit.schedule.flatMap((step) => step.tiers.slice(0, 1)),
    );
}

function planStats(
    toolsText: ToolsText,
    engineText: EngineText,
    plan: Plan,
): readonly PlanStat[] {
    const { minDays, target } = evalOnlyStats(toolsText, plan);
    const evalDrawdown = drawdownLabel(engineText, plan.drawdown);
    const fundedDrawdown = drawdownLabel(engineText, plan.fundedDrawdown);
    return [
        ...target,
        drawdownStat(
            toolsText,
            plan.isInstantFunded
                ? fundedDrawdown
                : (stagedLabel(toolsText, evalDrawdown, fundedDrawdown) ??
                      evalDrawdown),
        ),
        planPayoutStat(toolsText, plan),
        ...minDays,
        ...consistencyStat(
            toolsText,
            describeConsistencyBadge(toolsText, engineText, plan),
        ),
        ...dailyLossStat(
            toolsText,
            stagedLabel(
                toolsText,
                dailyLossLabelAt(
                    toolsText,
                    engineText,
                    plan,
                    plan.isInstantFunded
                        ? TradingPhase.Funded
                        : TradingPhase.Eval,
                ),
                dailyLossLabelAt(
                    toolsText,
                    engineText,
                    plan,
                    TradingPhase.Funded,
                ),
            ),
        ),
    ];
}

function PlanStatValue({
    className,
    stat,
}: {
    className?: string;
    stat: PlanStat;
}) {
    return (
        <span className={cn(className, stat.valueClassName)}>{stat.value}</span>
    );
}

function statsAt(
    toolsText: ToolsText,
    engineText: EngineText,
    plan: Plan,
    stage: AccountStage | undefined,
): readonly PlanStat[] {
    if (stage === undefined) return planStats(toolsText, engineText, plan);
    const consistency = planConsistencyLabels(engineText, plan);
    switch (stage) {
        case AccountStage.Eval: {
            const { minDays, target } = evalOnlyStats(toolsText, plan);
            return [
                ...target,
                drawdownStat(
                    toolsText,
                    drawdownLabel(engineText, plan.drawdown),
                ),
                planPayoutStat(toolsText, plan),
                ...minDays,
                ...consistencyStat(toolsText, consistency.eval),
                ...dailyLossStat(
                    toolsText,
                    dailyLossLabelAt(
                        toolsText,
                        engineText,
                        plan,
                        TradingPhase.Eval,
                    ),
                ),
            ];
        }
        case AccountStage.Funded: {
            return [
                drawdownStat(
                    toolsText,
                    drawdownLabel(engineText, plan.fundedDrawdown),
                ),
                planPayoutStat(toolsText, plan),
                ...consistencyStat(toolsText, consistency.funded),
                ...dailyLossStat(
                    toolsText,
                    dailyLossLabelAt(
                        toolsText,
                        engineText,
                        plan,
                        TradingPhase.Funded,
                    ),
                ),
            ];
        }
        case AccountStage.Live: {
            return liveStats(toolsText, engineText, plan);
        }
    }
}
