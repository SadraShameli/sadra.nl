import { useText } from '~/lib/i18n/useText';
import { PerformanceComparabilityKind } from '~/lib/prop-accounts';
import { accountsMessage, accountsPartText } from '~/lib/prop-accounts/core';
import {
    type ConsistencyStatus,
    ConsistencyStatusKind,
    type PerformanceSinceSnapshot,
} from '~/lib/prop-accounts/metrics';

import { type PerformanceCardView } from './detailState';

export function PerformanceCard({
    view,
}: {
    readonly view: PerformanceCardView;
}) {
    return (
        <div className="flex flex-col gap-4">
            <PerformanceSummary performance={view.performance} />
            <ConsistencySummary consistency={view.consistency} />
        </div>
    );
}

function ConsistencySummary({
    consistency,
}: {
    readonly consistency: ConsistencyStatus;
}) {
    const { format, t } = useText('propAccountDetail');
    const engineText = useText('propEngine');
    const accountsText = useText('propAccounts');
    switch (consistency.kind) {
        case ConsistencyStatusKind.Evaluated: {
            return (
                <p className="text-sm">
                    {t('state.consistency.evaluated', {
                        bestDay: format.currency(consistency.bestDayProfit),
                        note: consistency.doublesTarget
                            ? accountsPartText(
                                  accountsText,
                                  accountsMessage(
                                      'metricNote.consistencyTargetDoubles',
                                  ),
                              )
                            : 'none',
                        rule: consistency.rule.shareLabel(engineText),
                        total: format.currency(consistency.totalProfit),
                        violated: consistency.isViolated ? 'yes' : 'no',
                    })}
                </p>
            );
        }
        case ConsistencyStatusKind.NoRule: {
            return (
                <p className="text-sm text-muted-foreground">
                    {t('state.consistency.noRule')}
                </p>
            );
        }
        case ConsistencyStatusKind.NotEvaluated: {
            return (
                <p className="text-sm text-muted-foreground">
                    {t('state.consistency.notEvaluated', {
                        rule: consistency.rule.shareLabel(engineText),
                    })}
                </p>
            );
        }
    }
}

function PerformanceSummary({
    performance,
}: {
    readonly performance: PerformanceSinceSnapshot;
}) {
    const { format, t } = useText('propAccountDetail');
    switch (performance.kind) {
        case PerformanceComparabilityKind.Comparable: {
            return (
                <p className="text-sm">
                    {t('state.performance.since', {
                        days:
                            performance.tradingDaysElapsed === null
                                ? 'none'
                                : format.days(performance.tradingDaysElapsed),
                        pace:
                            performance.tradingDaysElapsed === null ||
                            performance.profitPerTradingDay === null
                                ? 'none'
                                : format.currency(
                                      performance.profitPerTradingDay,
                                  ),
                        payouts:
                            performance.payoutsDebitedGross > 0
                                ? format.currency(
                                      performance.payoutsDebitedGross,
                                  )
                                : 'none',
                        profit: format.currency(
                            performance.profitSinceSnapshot,
                        ),
                    })}
                </p>
            );
        }
        case PerformanceComparabilityKind.NotComparable: {
            return (
                <p className="text-sm text-muted-foreground">
                    {t(`state.performance.incomparable.${performance.reason}`)}
                </p>
            );
        }
    }
}
