import { describe, expect, it } from 'vitest';

import { FirmId, fraction, type Plan } from '~/lib/prop-calculator';
import {
    farmConductOf,
    type FarmPlan,
    type FarmRisk,
    FarmRiskKind,
} from '~/lib/prop-calculator/farm';
import { ALL_FIRMS, CFD_FIRMS } from '~/lib/prop-calculator/firms';
import { ConductVerdict } from '~/lib/prop-calculator/firms/BotConduct';

import { replayOf, tradeOn } from '../replay/replayFixtures';

const EVEN: FarmRisk = { dollars: 200, kind: FarmRiskKind.Even };
const ROOM: FarmRisk = { kind: FarmRiskKind.Room, share: fraction(0.35) };

function farmPlan(
    firm: FirmId,
    risks: Partial<Record<'evaluation' | 'funded', FarmRisk>> = {},
    overrides: Partial<FarmPlan> = {},
): FarmPlan {
    const { evaluation = EVEN, funded = EVEN } = risks;
    return {
        budgetShare: 1,
        evalsPerFreePlace: 1,
        evaluation: { giveUpBelowRoom: 0, risk: evaluation },
        funded: { giveUpBelowRoom: 0, risk: funded },
        payoutKey: 'plan',
        payoutLagDays: 0,
        plan: planAt(firm),
        replay: replayOf([tradeOn('2024-01-08', 14, 1)]),
        replayKey: 'one',
        ...overrides,
    };
}

function planAt(firm: FirmId): Plan {
    const plan = [...ALL_FIRMS, ...CFD_FIRMS].find(({ id }) => id === firm)
        ?.plans[0];
    if (plan === undefined) throw new Error(`no plan at ${firm}`);
    return plan;
}

describe('what a firm says about a way of trading', () => {
    it.each([
        [
            'an even risk at FTMO Futures',
            [farmPlan(FirmId.FtmoFutures)],
            ConductVerdict.Allowed,
        ],
        [
            'another risk when funded at FTMO Futures',
            [
                farmPlan(FirmId.FtmoFutures, {
                    funded: { dollars: 100, kind: FarmRiskKind.Even },
                }),
            ],
            ConductVerdict.Unclear,
        ],
        [
            'room sizing at FTMO Futures',
            [farmPlan(FirmId.FtmoFutures, { evaluation: ROOM, funded: ROOM })],
            ConductVerdict.Forbidden,
        ],
        [
            'two evaluations for a place at FTMO Futures',
            [farmPlan(FirmId.FtmoFutures, {}, { evalsPerFreePlace: 2 })],
            ConductVerdict.Forbidden,
        ],
        [
            'three evaluations for a place at Lucid',
            [farmPlan(FirmId.Lucid, {}, { evalsPerFreePlace: 3 })],
            ConductVerdict.Allowed,
        ],
        [
            'room sizing at Lucid',
            [farmPlan(FirmId.Lucid, { evaluation: ROOM })],
            ConductVerdict.Unclear,
        ],
        [
            'another risk when funded at FTMO',
            [
                farmPlan(FirmId.Ftmo, {
                    funded: { dollars: 100, kind: FarmRiskKind.Even },
                }),
            ],
            ConductVerdict.Forbidden,
        ],
        [
            'room sizing at E8 Markets',
            [farmPlan(FirmId.E8Markets, { evaluation: ROOM })],
            ConductVerdict.Unclear,
        ],
        ['Tradeify alone', [farmPlan(FirmId.Tradeify)], ConductVerdict.Allowed],
        [
            'Tradeify beside another firm',
            [farmPlan(FirmId.Tradeify), farmPlan(FirmId.Lucid)],
            ConductVerdict.Forbidden,
        ],
    ])('%s', (_, plans, verdict) => {
        expect(farmConductOf(plans).verdict).toBe(verdict);
    });
});
