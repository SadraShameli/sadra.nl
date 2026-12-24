import { describe, expect, it } from 'vitest';

import { accountActionFor } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/accountActionModel';
import { payoutPathLinesOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/fromStateDetail';
import { PayoutEligibleRule } from '~/lib/prop-accounts/alerts';
import { AccountStage } from '~/lib/prop-accounts/core';
import {
    payoutReadinessBoardOf,
    PayoutReadinessRowKind,
} from '~/lib/prop-accounts/metrics';
import { dollars } from '~/lib/prop-calculator';
import {
    AccountAction,
    AdviceSource,
    buildEnginePolicy,
    createSizingAdvisor,
    DEFAULT_RULEBOOK,
    NextPayoutTimingKind,
    nextPayoutTimingOf,
    PayoutBlockReasonKind,
    type PayoutRequestDecision,
    PayoutRequestDecisionKind,
    runNextPayoutProjection,
} from '~/lib/prop-calculator/advisor';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';
import { accountFor, alertsOf } from './alerts/alertFixtures';
import {
    fundedReconstructed,
    liveReconstructed,
    mffProPlan,
    reconstructedEntry,
} from './reconstructionFixtures';

const TODAY = '2026-09-23';
const NEW_SNAPSHOT_TEXT =
    'Enter a new snapshot to see whether you can request again';

const plan = mffProPlan();

function adviceOf(
    account: ReturnType<typeof fundedWith> | ReturnType<typeof liveWith>,
) {
    return createSizingAdvisor(account, {
        paidPayoutsSinceLastLiveAccount: null,
        rulebook: DEFAULT_RULEBOOK,
        snapshotAsOf: TODAY,
        substate: null,
        today: TODAY,
    }).assemble([]);
}

function decisionOf(
    account: ReturnType<typeof fundedWith> | ReturnType<typeof liveWith>,
): PayoutRequestDecision | undefined {
    return adviceOf(account).payoutAdvice?.documented;
}

function fundedWith(pendingPayouts: number) {
    const funded = fundedReconstructed(plan, {
        balance: plan.accountSize + 20_000,
        cumulativePayout: 0,
        cycleBestDayProfit: 20_000,
        lastPayoutBalance: plan.accountSize,
        payoutsIssued: 1,
        pendingPayouts,
    });
    if (funded.fundedTracker === null) throw new Error('expected a tracker');
    funded.fundedTracker.sessionDaysSinceAnchor = 999;
    return funded;
}

function liveWith(pendingPayouts: number) {
    const probe = liveReconstructed(plan);
    if (probe.state === null) throw new Error('expected a live state');
    const live = liveReconstructed(plan, {
        balance: probe.state.startingBalance + 50_000,
    });
    if (live.state === null) throw new Error('expected a live state');
    live.state.qualifyingDays = 5;
    return { ...live, pendingPayouts };
}

function readinessRowWith(pendingPayouts: number) {
    return payoutReadinessBoardOf(DEFAULT_RULEBOOK, [
        reconstructedEntry('a1', plan, fundedWith(pendingPayouts)),
    ]).rows[0];
}

describe('a payout newer than the snapshot makes eligibility unknown, however large the balance', () => {
    it.each([
        ['funded', fundedWith, AccountStage.Funded],
        ['live', liveWith, AccountStage.Live],
    ] as const)(
        'gives no request in the advice and no alert on a %s account',
        (_name, accountWith, stage) => {
            const alertsWith = (pendingPayouts: number) => {
                const row = accountFor(
                    { firmId: plan.id.firm, plan },
                    { stage },
                );
                return alertsOf(new PayoutEligibleRule(), {
                    accounts: [row],
                    accountStates: [
                        reconstructedEntry(
                            row.id,
                            plan,
                            accountWith(pendingPayouts),
                        ),
                    ],
                });
            };
            expect(decisionOf(accountWith(0))?.kind).toBe(
                PayoutRequestDecisionKind.Request,
            );
            expect(decisionOf(accountWith(500))).toMatchObject({
                kind: PayoutRequestDecisionKind.NotEligible,
                reason: { kind: PayoutBlockReasonKind.PayoutPending },
            });
            const advice = adviceOf(accountWith(500));
            expect(accountActionFor(advice).action).toBe(AccountAction.Trade);
            expect(alertsWith(0)).toHaveLength(1);
            expect(alertsWith(500)).toEqual([]);
        },
    );

    it('blocks the row of the readiness board and keeps the amount taken out', () => {
        expect(readinessRowWith(0)?.kind).toBe(PayoutReadinessRowKind.Eligible);
        expect(readinessRowWith(500)).toMatchObject({
            kind: PayoutReadinessRowKind.Blocked,
            pendingAmountCents: 50_000,
            reason: { kind: PayoutBlockReasonKind.PayoutPending },
        });
    });

    it('projects no next payout, neither now nor in days', () => {
        const account = fundedWith(500);
        const { policy } = buildEnginePolicy({
            fundedHorizonDays: 30,
            plan,
            rulebook: DEFAULT_RULEBOOK,
        });
        const requests = createSizingAdvisor(account, {
            paidPayoutsSinceLastLiveAccount: null,
            rulebook: DEFAULT_RULEBOOK,
            snapshotAsOf: TODAY,
            substate: null,
            today: TODAY,
        }).optimumRequests();
        const request = requests.find(
            (entry) => entry.source === AdviceSource.NextPayoutProjection,
        );
        if (request?.source !== AdviceSource.NextPayoutProjection) {
            throw new Error('expected a next payout projection request');
        }
        expect(request.pendingPayouts).toBe(500);
        const projection = runNextPayoutProjection(plan, {
            ...request,
            policy,
        });
        expect(projection.alreadyEligible).toBe(false);
        expect(nextPayoutTimingOf(projection)).toEqual({
            kind: NextPayoutTimingKind.NeedsNewSnapshot,
        });
        const afterSnapshot = runNextPayoutProjection(plan, {
            ...request,
            pendingPayouts: dollars(0),
            policy,
        });
        expect(nextPayoutTimingOf(afterSnapshot).kind).toBe(
            NextPayoutTimingKind.AlreadyEligible,
        );
    });

    it('shows what to do instead of the path to the next payout', () => {
        const spec = {
            enginePolicy: buildEnginePolicy({
                fundedHorizonDays: 30,
                plan,
                rulebook: DEFAULT_RULEBOOK,
            }).policy,
            rulebook: DEFAULT_RULEBOOK,
            run: { maxEvalDays: 40, seed: 1, trials: 10 },
        };
        expect(
            payoutPathLinesOf(
                TOOL_PAGES_TEXT,
                ENGINE_TEXT,
                fundedWith(500),
                spec,
            ),
        ).toEqual([
            `A payout is newer than the last snapshot. ${NEW_SNAPSHOT_TEXT}`,
        ]);
        expect(
            payoutPathLinesOf(TOOL_PAGES_TEXT, ENGINE_TEXT, fundedWith(0), spec)
                ?.length,
        ).toBeGreaterThan(1);
    });
});
