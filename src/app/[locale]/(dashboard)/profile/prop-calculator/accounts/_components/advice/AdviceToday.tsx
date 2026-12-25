'use client';

import { type ReactNode, useMemo } from 'react';

import { isOutdatedByPlanRules } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountValueColumns';
import { FiguresRun } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FiguresRun';
import { isPayoutAfterBalance } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/isPayoutAfterBalance';
import {
    payoutPlannerLinkForAccount,
    PayoutPlannerLinkKind,
    PayoutPlannerLinkRefusal,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/payoutPlannerLinkForAccount';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { InfoNote } from '~/components/InfoNote';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    AccountAction,
    AdviceStalenessKind,
} from '~/lib/prop-calculator/advisor';

import { AcceptRiskButton } from './AcceptRiskButton';
import { todayAssumptionsOf, todaySizingNotesOf } from './adviceNotes';
import { AdviceKind, type ReadyAdvice, useAdvice } from './AdviceProvider';
import {
    AdviceDisplayKind,
    type ReadyAdviceViewModel,
} from './adviceViewModel';
import { AssumptionsList } from './AssumptionsList';
import { DailyPlanCardView } from './DailyPlanCardView';
import { DecisionLog } from './DecisionLog';
import { PayoutFigures, PayoutPath, PayoutStake } from './PayoutCard';
import { payoutPathItemsOf } from './payoutPathItems';
import { PendingAdviceToday } from './PendingAdvice';
import { ProposedRiskCheck } from './ProposedRiskCheck';
import { RiskCheckInputKind } from './riskCheckModel';
import { AdviceValuesPhase } from './useAccountAdvice';

export function AdviceToday() {
    const advice = useAdvice();
    switch (advice.kind) {
        case AdviceKind.Notice: {
            return advice.notice;
        }
        case AdviceKind.Pending: {
            return <PendingAdviceToday />;
        }
        case AdviceKind.Ready: {
            return <ReadyToday advice={advice} />;
        }
    }
}

function cushionLeftOf({ input, riskCheck }: ReadyAdvice): null | number {
    const { cushion } = input.account;
    const { lostToday } = riskCheck;
    if (cushion === null || lostToday === null) return null;
    return lostToday > 0 && input.balanceOn === input.today
        ? null
        : cushion - lostToday;
}

function DecisionsCard({ advice }: { readonly advice: ReadyAdvice }) {
    const { t } = useText('propAccountDetail');
    const { decisions, decisionsError } = advice;
    if (decisionsError === null && decisions?.length === 0) return null;
    return (
        <ToolPanel title={t('advicePanel.section.decisions')}>
            {decisionsError !== null && (
                <QueryErrorNotice
                    canRetry
                    message={decisionsError}
                    title={t('records.decisionLogFailed')}
                />
            )}
            {(decisionsError === null || decisions !== undefined) && (
                <DecisionLog
                    decisions={decisions}
                    stepCents={advice.input.stepCents}
                />
            )}
        </ToolPanel>
    );
}

function PayoutPanel({
    advice,
    view,
}: {
    readonly advice: ReadyAdvice;
    readonly view: null | ReadyAdviceViewModel;
}) {
    const { format, t } = useText('propAccountDetail');
    const toolText = useText('propToolPages');
    const { input, riskCheck, state, views } = advice;
    const { account, payoutPlan, spec } = input;
    const path = useMemo(
        () => payoutPathItemsOf(toolText, account, spec),
        [account, spec, toolText],
    );
    const link =
        payoutPlan === null ? null : payoutPlannerLinkForAccount(payoutPlan);
    const payoutAdvice = view?.payoutAdvice ?? null;
    const hasLink = link?.kind === PayoutPlannerLinkKind.Link;
    if (
        isPayoutAfterBalance(account) ||
        (!hasLink && payoutAdvice === null && path.length === 0)
    ) {
        return null;
    }
    const isReady = view?.action === AccountAction.RequestPayout;
    const isCalculating = state.values.phase === AdviceValuesPhase.Loading;
    const horizonCredit = payoutAdvice?.engineHorizonCredit ?? null;
    return (
        <ToolPanel
            actions={
                hasLink && (
                    <Button asChild size="sm" variant="outline">
                        <Link href={link.href}>
                            {t('state.planPayout.button')}
                        </Link>
                    </Button>
                )
            }
            info={
                horizonCredit === null
                    ? undefined
                    : t('advicePanel.payout.horizonCredit', {
                          amount: format.currency(horizonCredit, 2),
                      })
            }
            title={t('advicePanel.section.payout')}
        >
            {!isReady && path.length > 0 && <PayoutPath items={path} />}
            {path.length === 0 && payoutAdvice !== null && (
                <p className="text-sm">{payoutAdvice.documentedText}</p>
            )}
            {payoutAdvice !== null && <PayoutFigures view={payoutAdvice} />}
            {isReady && (
                <>
                    {isCalculating && <FiguresRun last={null} />}
                    <PayoutStake
                        excess={riskCheck.flagExcess}
                        isLoading={isCalculating}
                        stake={views.valueView.stake}
                    />
                    {path.length > 0 && <PayoutPath items={path} />}
                </>
            )}
            {link?.kind === PayoutPlannerLinkKind.Refused &&
                link.refusal !==
                    PayoutPlannerLinkRefusal.PayoutAfterSnapshot && (
                    <InfoNote>
                        {t(`state.planPayout.refusal.${link.refusal}`)}
                    </InfoNote>
                )}
        </ToolPanel>
    );
}

function ReadyToday({ advice }: { readonly advice: ReadyAdvice }) {
    const { t } = useText('propAccountDetail');
    const { advisor } = advice.input.input;
    const { view } = advice.views;
    const isWithoutPlan =
        advisor.isSuspended() ||
        advisor.staleness().kind === AdviceStalenessKind.Stale ||
        isPayoutAfterBalance(advice.input.account) ||
        view.kind !== AdviceDisplayKind.Ready;
    return (
        <>
            {advice.alerts}
            {isWithoutPlan ? (
                <>
                    <WithoutPlan
                        reason={t(
                            `advicePanel.withoutPlan.${withoutPlanReasonOf(advisor)}`,
                        )}
                    />
                    {!advisor.isSuspended() && (
                        <PayoutPanel advice={advice} view={null} />
                    )}
                </>
            ) : (
                <TodayPanels advice={advice} view={view} />
            )}
            <DecisionsCard advice={advice} />
        </>
    );
}

function TodayPanels({
    advice,
    view,
}: {
    readonly advice: ReadyAdvice;
    readonly view: ReadyAdviceViewModel;
}) {
    const { t } = useText('propAccountDetail');
    const engineText = useText('propEngine');
    const { accountId, entry, input, riskCheck, suggestion } = advice;
    const card = view.dailyPlanCard;
    return (
        <>
            <ToolPanel
                actions={
                    <AcceptRiskButton
                        accountId={accountId}
                        decidedOn={input.today}
                        decisions={advice.decisions}
                        risk={view.documented?.rungs[0]?.risk ?? null}
                        suggestion={suggestion}
                    />
                }
                className="app-prop-accounts__advice"
                description={view.headline}
                info={
                    <>
                        <AssumptionsList
                            assumptions={todayAssumptionsOf(view.assumptions)}
                            isFirmDataUnverified={
                                view.provenance.firmDataDate === null
                            }
                            sizing={todaySizingNotesOf(view)}
                        />
                    </>
                }
                title={t('advicePanel.section.today')}
            >
                {card === null ? (
                    <InfoNote>{t('advicePanel.headline.none')}</InfoNote>
                ) : (
                    <DailyPlanCardView
                        card={card}
                        sizing={
                            input.phase === null
                                ? null
                                : {
                                      cushionLeft: card.cushion,
                                      dailyLossRoom: card.dailyLossRoom,
                                      entry,
                                      phase: input.phase,
                                      plan: input.plan,
                                      tierContext: input.tierContext,
                                      unit: input.riskUnit,
                                  }
                        }
                        stopText={
                            riskCheck.stopReason === null
                                ? null
                                : engineText.t(
                                      `advisor.sizing.dayStopReason.${riskCheck.stopReason}`,
                                  )
                        }
                    />
                )}
            </ToolPanel>
            <ToolPanel title={t('advicePanel.section.riskCheck')}>
                <ProposedRiskCheck
                    accountId={accountId}
                    check={riskCheck.proposed}
                    cushion={cushionLeftOf(advice)}
                    inputMessage={
                        riskCheck.parsedRisk.kind === RiskCheckInputKind.Invalid
                            ? riskCheck.parsedRisk.message
                            : null
                    }
                    inputs={riskCheck.inputs}
                    notRunReason={
                        riskCheck.proposed === null &&
                        riskCheck.parsedRisk.kind === RiskCheckInputKind.Valid
                            ? t('riskCheck.notRun')
                            : null
                    }
                    occurredOn={input.today}
                    onChange={riskCheck.setInputs}
                    recorded={riskCheck.recorded}
                    risk={
                        riskCheck.parsedRisk.kind === RiskCheckInputKind.Valid
                            ? riskCheck.parsedRisk.risk
                            : null
                    }
                />
            </ToolPanel>
            <PayoutPanel advice={advice} view={view} />
        </>
    );
}

function WithoutPlan({ reason }: { readonly reason: ReactNode }) {
    const { t } = useText('propAccountDetail');
    return (
        <ToolPanel title={t('advicePanel.section.today')}>
            <InfoNote>{reason}</InfoNote>
        </ToolPanel>
    );
}

function withoutPlanReasonOf(
    advisor: ReadyAdvice['input']['input']['advisor'],
): 'outdated' | 'rulesChanged' | 'suspended' {
    if (advisor.isSuspended()) return 'suspended';
    return isOutdatedByPlanRules(advisor.staleness())
        ? 'rulesChanged'
        : 'outdated';
}
