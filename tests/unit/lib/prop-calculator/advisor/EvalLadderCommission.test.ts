import { describe, expect, it, vi } from 'vitest';

import type * as SimDefaultsModule from '~/lib/prop-calculator/simulator/SimDefaults';

import {
    ApexVariant,
    findFirm,
    FirmId,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    EvalSizingAdvisor,
    NO_PENDING_PAYOUT_COUNTS,
} from '~/lib/prop-calculator/advisor';

const { COMMISSION } = vi.hoisted(() => ({ COMMISSION: 4 }));

vi.mock(
    '~/lib/prop-calculator/simulator/SimDefaults',
    async (importOriginal) => {
        const original = await importOriginal<typeof SimDefaultsModule>();
        return {
            ...original,
            SIM_DEFAULTS: {
                ...original.SIM_DEFAULTS,
                commissionPerRoundTrip: COMMISSION,
            },
        };
    },
);

describe('the eval ladder score charges the commission of the engine policy (PT-24c)', () => {
    it('passes the policy commission into the ladder score', () => {
        const plan = findFirm(FirmId.Apex)?.findPlan({
            accountSize: 50_000,
            firm: FirmId.Apex,
            variant: ApexVariant.Eod,
        });
        if (!plan) throw new Error('Apex EOD 50K plan not found');
        const state = plan.initialState();
        const [request] = new EvalSizingAdvisor({
            account: {
                assumptions: [],
                contractLimit: null,
                cushion: state.balance - state.threshold,
                fundedTracker: null,
                kind: TradingPhase.Eval,
                plan,
                resolvedDailyLossLimit: null,
                state,
                ...NO_PENDING_PAYOUT_COUNTS,
            },
            maxEvalDays: 150,
            rulebook: DEFAULT_RULEBOOK,
            snapshotAsOf: '2026-09-26',
            substate: null,
            today: '2026-09-26',
        }).optimumRequests();
        if (request === undefined || !('score' in request)) {
            throw new Error('expected a ladder search request');
        }
        expect(request.policy.commissionPerRoundTrip).toBe(COMMISSION);
        expect(request.score.commission).toBe(COMMISSION);
    });
});
