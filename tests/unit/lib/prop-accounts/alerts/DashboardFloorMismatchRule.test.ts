import { describe, expect, it } from 'vitest';

import {
    AlertKind,
    AlertSeverity,
    DashboardFloorMismatchRule,
} from '~/lib/prop-accounts/alerts';
import { AccountStage } from '~/lib/prop-accounts/core';
import {
    AssumptionBias,
    AssumptionKind,
    inputAssumption,
} from '~/lib/prop-calculator/advisor';

import {
    evalReconstructed,
    fundedReconstructed,
    liveReconstructed,
    mffProPlan,
    reconstructedEntry,
} from '../reconstructionFixtures';
import { accountFor, alertsOf } from './alertFixtures';

const rule = new DashboardFloorMismatchRule();

describe('DashboardFloorMismatchRule', () => {
    it('names the entered floor as the one being used, above the engine calculated floor', () => {
        const plan = mffProPlan();
        const account = accountFor(
            { firmId: plan.id.firm, plan },
            { stage: AccountStage.Funded },
        );
        const funded = fundedReconstructed(plan, {
            assumptions: [
                inputAssumption(
                    AssumptionKind.DashboardFloorMismatch,
                    AssumptionBias.Conservative,
                ),
            ],
            balance: plan.accountSize + 5000,
            dashboardFloorMismatch: {
                engineFloor: plan.accountSize - 1000,
                enteredFloor: plan.accountSize,
            },
        });
        const alerts = alertsOf(rule, {
            accounts: [account],
            accountStates: [reconstructedEntry(account.id, plan, funded)],
        });
        expect(alerts).toHaveLength(1);
        expect(alerts[0]?.kind).toBe(AlertKind.DashboardFloorMismatch);
        expect(alerts[0]?.severity).toBe(AlertSeverity.Warning);
        expect(alerts[0]?.message).toContain(
            'You entered a drawdown limit of $50,000, higher than the $49,000 from the rules. The higher one is used',
        );
        expect(alerts[0]?.message).not.toContain('below');
        expect(alerts[0]?.message).not.toContain('the engine floor is used');
        expect(alerts[0]?.message).toContain(
            'from the rules. The higher one is used',
        );
    });

    it('names both the engine floor and the entered floor', () => {
        const plan = mffProPlan();
        const account = accountFor(
            { firmId: plan.id.firm, plan },
            { stage: AccountStage.Funded },
        );
        const funded = fundedReconstructed(plan, {
            assumptions: [
                inputAssumption(
                    AssumptionKind.DashboardFloorMismatch,
                    AssumptionBias.Conservative,
                ),
            ],
            balance: plan.accountSize + 5000,
            dashboardFloorMismatch: {
                engineFloor: 49_000,
                enteredFloor: 50_000,
            },
        });
        const alerts = alertsOf(rule, {
            accounts: [account],
            accountStates: [reconstructedEntry(account.id, plan, funded)],
        });
        expect(alerts).toHaveLength(1);
        expect(alerts[0]?.message).toContain('$49,000');
        expect(alerts[0]?.message).toContain('$50,000');
    });

    it('is silent without the reconstruction warning', () => {
        const plan = mffProPlan();
        const account = accountFor(
            { firmId: plan.id.firm, plan },
            { stage: AccountStage.Funded },
        );
        const funded = fundedReconstructed(plan, {
            balance: plan.accountSize + 5000,
        });
        const alerts = alertsOf(rule, {
            accounts: [account],
            accountStates: [reconstructedEntry(account.id, plan, funded)],
        });
        expect(alerts).toEqual([]);
    });

    it('fires for an eval account whose entered floor is above the engine floor (F-84 (7))', () => {
        const plan = mffProPlan();
        const account = accountFor(
            { firmId: plan.id.firm, plan },
            { stage: AccountStage.Eval },
        );
        const evaluating = evalReconstructed(plan, {
            assumptions: [
                inputAssumption(
                    AssumptionKind.DashboardFloorMismatch,
                    AssumptionBias.Conservative,
                ),
            ],
            balance: plan.accountSize + 1800,
            dashboardFloorMismatch: {
                engineFloor: 50_000,
                enteredFloor: 50_800,
            },
        });
        const alerts = alertsOf(rule, {
            accounts: [account],
            accountStates: [reconstructedEntry(account.id, plan, evaluating)],
        });
        expect(alerts).toHaveLength(1);
        expect(alerts[0]?.kind).toBe(AlertKind.DashboardFloorMismatch);
        expect(alerts[0]?.subject).toMatchObject({ accountId: account.id });
        expect(alerts[0]?.message).toContain('$50,000');
        expect(alerts[0]?.message).toContain('$50,800');
    });

    it('is silent for an eval account without the reconstruction warning', () => {
        const plan = mffProPlan();
        const account = accountFor(
            { firmId: plan.id.firm, plan },
            { stage: AccountStage.Eval },
        );
        const alerts = alertsOf(rule, {
            accounts: [account],
            accountStates: [
                reconstructedEntry(
                    account.id,
                    plan,
                    evalReconstructed(plan, {
                        balance: plan.accountSize + 900,
                    }),
                ),
            ],
        });
        expect(alerts).toEqual([]);
    });

    it('fires for a modeled live account whose entered floor is above the engine floor (F-109 (9))', () => {
        const plan = mffProPlan();
        const account = accountFor(
            { firmId: plan.id.firm, plan },
            { stage: AccountStage.Live },
        );
        const live = liveReconstructed(plan, {
            assumptions: [
                inputAssumption(
                    AssumptionKind.DashboardFloorMismatch,
                    AssumptionBias.Conservative,
                ),
            ],
            dashboardFloorMismatch: {
                engineFloor: 50_500,
                enteredFloor: 51_000,
            },
        });
        const alerts = alertsOf(rule, {
            accounts: [account],
            accountStates: [reconstructedEntry(account.id, plan, live)],
        });
        expect(alerts).toHaveLength(1);
        expect(alerts[0]?.message).toContain('$50,500');
        expect(alerts[0]?.message).toContain('$51,000');
    });
});
