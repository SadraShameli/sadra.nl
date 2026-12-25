import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { DisclosureTrigger } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/DisclosureTrigger';
import { DetailList, type DetailListItem } from '~/components/DetailList';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Collapsible, CollapsibleContent } from '~/components/ui/collapsible';
import { useText } from '~/lib/i18n/useText';
import {
    AccountStage,
    describePlanOptIn,
    offeredPlanOptIns,
    planOptInField,
} from '~/lib/prop-accounts';
import { accountsMessage, accountsPartText } from '~/lib/prop-accounts/core';
import {
    type ConsistencyStatus,
    ConsistencyStatusKind,
} from '~/lib/prop-accounts/metrics';
import { type Plan, type PlanOptIns } from '~/lib/prop-calculator';
import {
    describePlanRules,
    firmDataProvenance,
    PlanRuleSegmentKind,
} from '~/lib/prop-calculator/describe';
import { cn } from '~/lib/utilities';

import { LiveRulesCardKind, type LiveRulesCardView } from './detailState';

const LONG_VALUE = 20;

const EVAL_RULES: ReadonlySet<PlanRuleSegmentKind> = new Set([
    PlanRuleSegmentKind.EvalBreach,
    PlanRuleSegmentKind.EvalConsistency,
    PlanRuleSegmentKind.EvalContracts,
    PlanRuleSegmentKind.EvalDailyLossLimit,
    PlanRuleSegmentKind.EvalDrawdown,
    PlanRuleSegmentKind.EvalFee,
    PlanRuleSegmentKind.EvalTime,
    PlanRuleSegmentKind.InstantFunded,
    PlanRuleSegmentKind.MinTradingDays,
    PlanRuleSegmentKind.MonthlyFee,
    PlanRuleSegmentKind.ProfitTarget,
    PlanRuleSegmentKind.ResetFee,
]);

export function AccountRules({
    alias,
    consistency,
    liveRules,
    optIns,
    plan,
    stage,
}: {
    readonly alias: null | string;
    readonly consistency: ConsistencyStatus | null;
    readonly liveRules: LiveRulesCardView | null;
    readonly optIns: PlanOptIns;
    readonly plan: Plan;
    readonly stage: AccountStage;
}) {
    const text = useText('propAccountDetail');
    const { format, t } = text;
    const engineText = useText('propEngine');
    const accountsText = useText('propAccounts');
    const takenOptIns = offeredPlanOptIns(plan).filter(
        (optIn) => optIns[planOptInField(optIn)],
    );
    const rules = describePlanRules(engineText, plan)
        .flat()
        .filter((segment) => segment.value !== format.notApplicable)
        .map((segment) => ({
            id: segment.kind,
            isLongText: segment.value.length > LONG_VALUE,
            label: engineText.t(`describe.segmentLabel.${segment.kind}`),
            value: (
                <span className="block first-letter:uppercase">
                    {segment.value}
                </span>
            ),
        }));
    const liveItems = liveRuleItems(text, engineText, liveRules);
    const provenance = firmDataProvenance(plan.id.firm);
    return (
        <>
            {consistency !== null && (
                <ConsistencyLine consistency={consistency} />
            )}
            <div className="grid gap-x-8 gap-y-6 lg:grid-cols-2">
                <RuleColumn
                    isCurrent={stage === AccountStage.Eval}
                    items={rules.filter(({ id }) => EVAL_RULES.has(id))}
                    title={t('state.planRules.eval')}
                />
                <RuleColumn
                    isCurrent={stage === AccountStage.Funded}
                    items={[
                        ...rules.filter(({ id }) => !EVAL_RULES.has(id)),
                        ...(takenOptIns.length === 0
                            ? []
                            : [
                                  {
                                      id: 'options',
                                      label: t('state.planRules.optionsTaken'),
                                      value: takenOptIns
                                          .map((optIn) =>
                                              describePlanOptIn(
                                                  accountsText,
                                                  optIn,
                                              ),
                                          )
                                          .join(', '),
                                  },
                              ]),
                    ]}
                    title={t('state.planRules.funded')}
                />
                {stage === AccountStage.Live && (
                    <RuleColumn
                        className="lg:col-span-2"
                        isCurrent
                        items={liveItems}
                        note={liveNoteOf(text, liveRules)}
                        title={t('state.section.liveRules')}
                    />
                )}
            </div>
            <div className="flex flex-col gap-1 text-sm text-ink-muted">
                {alias !== null && (
                    <p className="wrap-anywhere">
                        {t('state.dashboardName', { alias })}
                    </p>
                )}
                <p>
                    {t('state.planRules.checkedOn', {
                        date: format.date(provenance.verifiedOn),
                    })}
                </p>
                {provenance.openItems.length > 0 && (
                    <Collapsible className="flex flex-col">
                        <DisclosureTrigger>
                            {t('state.planRules.openItems', {
                                count: provenance.openItems.length,
                            })}
                        </DisclosureTrigger>
                        <CollapsibleContent>
                            <ul className="flex list-disc flex-col gap-1 pl-4">
                                {provenance.openItems.map((item) => (
                                    <li key={item}>
                                        {engineText.t(
                                            `describe.firmOpenItem.${item}`,
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </CollapsibleContent>
                    </Collapsible>
                )}
            </div>
        </>
    );
}

function ConsistencyLine({
    consistency,
}: {
    readonly consistency: ConsistencyStatus;
}) {
    const { format, t } = useText('propAccountDetail');
    const engineText = useText('propEngine');
    const accountsText = useText('propAccounts');
    switch (consistency.kind) {
        case ConsistencyStatusKind.Evaluated: {
            const values = {
                bestDay: format.currency(consistency.bestDayProfit),
                rule: consistency.rule.shareLabel(engineText),
                total: format.currency(consistency.totalProfit),
            };
            return (
                <StatusRow
                    detail={
                        <>
                            {t('state.consistency.evaluated', values)}
                            {consistency.doublesTarget &&
                                ` ${accountsPartText(
                                    accountsText,
                                    accountsMessage(
                                        'metricNote.consistencyTargetDoubles',
                                    ),
                                )}`}
                        </>
                    }
                    title={t(
                        consistency.isViolated
                            ? 'state.consistency.broken'
                            : 'state.consistency.met',
                    )}
                    tone={
                        consistency.isViolated
                            ? StatusTone.Fail
                            : StatusTone.Pass
                    }
                />
            );
        }
        case ConsistencyStatusKind.NoRule: {
            return null;
        }
        case ConsistencyStatusKind.NotEvaluated: {
            return (
                <p className="text-sm text-ink-muted">
                    {t('state.consistency.notEvaluated', {
                        rule: consistency.rule.shareLabel(engineText),
                    })}
                </p>
            );
        }
    }
}

function liveNoteOf(
    { t }: AccountDetailText,
    view: LiveRulesCardView | null,
): null | string {
    switch (view?.kind) {
        case LiveRulesCardKind.Modeled: {
            return view.isApproximation ? t('state.live.approximation') : null;
        }
        case LiveRulesCardKind.NotModeled: {
            return t('state.live.notModeled');
        }
        case LiveRulesCardKind.Pending:
        case undefined: {
            return t('state.live.pending');
        }
    }
}

function liveRuleItems(
    { format, t }: AccountDetailText,
    engineText: ReturnType<typeof useText<'propEngine'>>,
    view: LiveRulesCardView | null,
): readonly DetailListItem[] {
    if (view?.kind !== LiveRulesCardKind.Modeled) return [];
    const contracts = [
        view.contractLimit.minis === null
            ? null
            : t('state.live.minis', {
                  count: String(view.contractLimit.minis),
              }),
        view.contractLimit.micros === null
            ? null
            : t('state.live.micros', {
                  count: String(view.contractLimit.micros),
              }),
    ].filter((part) => part !== null);
    return [
        ...(view.drawdown === null
            ? []
            : [
                  {
                      id: 'drawdown',
                      label: t('state.live.drawdown'),
                      value: t('state.live.drawdownValue', {
                          amount: format.currency(view.drawdown.amount),
                          kind: engineText.t(
                              `describe.drawdownKind.${view.drawdown.kind}`,
                          ),
                      }),
                  },
              ]),
        ...(view.dailyLossLimit === null
            ? []
            : [
                  {
                      id: 'daily-loss-limit',
                      label: t('state.live.dailyLossLimit'),
                      value: format.currency(view.dailyLossLimit),
                  },
              ]),
        {
            id: 'cushion-percent',
            label: t('state.live.riskPerTrade'),
            value: t('state.live.ofCushion', {
                share: format.percent(view.cushionPercent, 0),
            }),
        },
        {
            id: 'requires-lock-for-withdrawal',
            label: t('state.live.requiresLock'),
            value: t(
                view.requiresLockForWithdrawal
                    ? 'state.live.yes'
                    : 'state.live.no',
            ),
        },
        {
            id: 'payout-share',
            label: t('state.live.payoutShare'),
            value: view.payoutShares
                .map((share) => format.percent(share, 0))
                .join(' / '),
        },
        ...(view.minPayoutRequest === 0
            ? []
            : [
                  {
                      id: 'minimum-payout-request',
                      label: t('state.live.minimumPayout'),
                      value: format.currency(view.minPayoutRequest),
                  },
              ]),
        ...(contracts.length === 0
            ? []
            : [
                  {
                      id: 'contract-limit',
                      label: t('state.live.contractLimit'),
                      value: contracts.join(' / '),
                  },
              ]),
    ];
}

function RuleColumn({
    className,
    isCurrent,
    items,
    note = null,
    title,
}: {
    readonly className?: string;
    readonly isCurrent: boolean;
    readonly items: readonly DetailListItem[];
    readonly note?: null | string;
    readonly title: string;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <section
            className={cn(
                'flex flex-col gap-3',
                isCurrent && 'order-first',
                className,
            )}
        >
            <PanelSubheading>
                {isCurrent ? t('state.planRules.current', { title }) : title}
            </PanelSubheading>
            {items.length > 0 && <DetailList items={items} />}
            {note !== null && <p className="text-sm text-ink-muted">{note}</p>}
        </section>
    );
}
