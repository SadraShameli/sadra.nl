'use client';

import { DetailList, type DetailListItem } from '~/components/DetailList';
import { Badge } from '~/components/ui/badge';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import { type Plan, TradingPhase } from '~/lib/prop-calculator';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { cn } from '~/lib/utilities';

import { describeConsistencyBadge } from './consistencyBadge';
import { dailyLossLimitLabel } from './dailyLossLimitLabel';
import { formatPtdd, planPtdd, ptddBench } from './ptddBench';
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
}

export default function PlanStatsBadges({ plan }: PlanStatsBadgesProperties) {
    const toolsText = useText('propTools');
    const engineText = useText('propEngine');
    const stats = planStats(toolsText, engineText, plan);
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
                            className="font-mono font-semibold"
                            stat={stat}
                        />
                    </Badge>
                ))}
            </div>
        </div>
    );
}

function detailItem(stat: PlanStat): DetailListItem {
    return {
        id: stat.id,
        label: stat.label,
        value: <PlanStatValue stat={stat} />,
    };
}

function payoutShareLabel(format: LocaleFormat, plan: Plan): string {
    const schedule = plan.payoutSplit.schedule;
    const first = schedule[0]?.tiers[0]?.traderShare ?? 1;
    const last = schedule.at(-1)?.tiers[0]?.traderShare ?? first;
    const firstPct = format.fixed(first * 100, 0);
    const lastPct = format.fixed(last * 100, 0);
    return firstPct === lastPct ? `${firstPct}%` : `${firstPct}–${lastPct}%`;
}

function planStats(
    toolsText: ToolsText,
    engineText: EngineText,
    plan: Plan,
): PlanStat[] {
    const { format, t } = toolsText;
    const ptdd = planPtdd(plan);
    const consistencyLabel = describeConsistencyBadge(
        toolsText,
        engineText,
        plan,
    );
    const dailyLossLimitValue = dailyLossLimitLabel(
        engineText,
        plan.fundedDailyLossLimit,
    );
    const isDailyLossLimitHard = plan.isDailyLossLimitTerminating(
        TradingPhase.Funded,
    );
    return [
        {
            id: PlanStatId.ProfitTargetToDrawdown,
            label: t('planStats.ptdd'),
            value: t('planStats.ptddValue', {
                bench: t(`ptddBench.${ptddBench(ptdd)}`),
                ratio: formatPtdd(format, ptdd),
            }),
        },
        {
            id: PlanStatId.Drawdown,
            label: t('planStats.drawdown'),
            value: engineText.t(`describe.drawdownKind.${plan.drawdown.kind}`),
            valueClassName: 'inline-block first-letter:uppercase',
        },
        {
            id: PlanStatId.Payout,
            label: t('planStats.payout'),
            value: payoutShareLabel(format, plan),
        },
        ...(plan.minTradingDays > 0
            ? [
                  {
                      id: PlanStatId.MinDays,
                      label: t('planStats.minDays'),
                      value: String(plan.minTradingDays),
                  },
              ]
            : []),
        ...(consistencyLabel === null
            ? []
            : [
                  {
                      id: PlanStatId.Consistency,
                      label: t('planStats.consistency'),
                      value: consistencyLabel,
                  },
              ]),
        ...(dailyLossLimitValue === null
            ? []
            : [
                  {
                      id: PlanStatId.DailyLoss,
                      label: t('planStats.dailyLoss'),
                      value: isDailyLossLimitHard
                          ? t('planStats.dailyLossHard', {
                                limit: dailyLossLimitValue,
                            })
                          : dailyLossLimitValue,
                  },
              ]),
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
