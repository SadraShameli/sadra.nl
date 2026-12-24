import { describe, expect, it } from 'vitest';

import {
    AlertKind,
    AlertSeverity,
    AlertSubjectKind,
    BankrollLossRiskAboveThresholdRule,
} from '~/lib/prop-accounts/alerts';
import {
    type RealizedLossRisk,
    RealizedSampleKind,
} from '~/lib/prop-accounts/bankroll';
import { accountsMessage } from '~/lib/prop-accounts/core';
import { dollars } from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { EconomicsReason } from '~/lib/prop-calculator/economics';

import { alertsOf } from './alertFixtures';

const rule = new BankrollLossRiskAboveThresholdRule();

const RULEBOOK_WITH_THRESHOLD = {
    ...DEFAULT_RULEBOOK,
    bankroll: { ...DEFAULT_RULEBOOK.bankroll, lossRiskThreshold: 0.05 },
    samples: { ...DEFAULT_RULEBOOK.samples, minEvalAttempts: 5 },
};

function noEdgeRisk(
    overrides: Partial<RealizedLossRisk> = {},
): RealizedLossRisk {
    return riskOf({
        attempts: null,
        batchLossProbability: null,
        meanNetPerAttemptCents: -5000,
        reason: EconomicsReason.NoPositiveEdge,
        ...overrides,
    });
}

function riskOf(overrides: Partial<RealizedLossRisk> = {}): RealizedLossRisk {
    return {
        attemptPaysRate: null,
        attempts: 10,
        batchLossProbability: { standardError: 0.02, value: 0.1 },
        meanNetPerAttemptCents: 5000,
        minimumBudget: { disclosures: [], reason: null, value: dollars(0) },
        noPayoutProbability: null,
        reason: null,
        sampleCount: 20,
        sampleNote: null,
        toFirstPayoutDays: 30,
        toFirstPayoutMeasured: true,
        ...overrides,
    };
}

describe('BankrollLossRiskAboveThresholdRule', () => {
    it('is silent with no threshold set', () => {
        expect(
            alertsOf(rule, {
                realizedLossRisk: riskOf(),
                rulebook: DEFAULT_RULEBOOK,
            }),
        ).toEqual([]);
    });

    it('is silent with no realized figure', () => {
        expect(
            alertsOf(rule, {
                realizedLossRisk: null,
                rulebook: RULEBOOK_WITH_THRESHOLD,
            }),
        ).toEqual([]);
    });

    it('is silent below the threshold', () => {
        expect(
            alertsOf(rule, {
                realizedLossRisk: riskOf({
                    batchLossProbability: { standardError: 0.01, value: 0.03 },
                }),
                rulebook: RULEBOOK_WITH_THRESHOLD,
            }),
        ).toEqual([]);
    });

    it('is silent when the eval-attempts sample level is None (n = 0) even with a threshold set', () => {
        expect(
            alertsOf(rule, {
                realizedLossRisk: riskOf({ sampleCount: 0 }),
                rulebook: RULEBOOK_WITH_THRESHOLD,
            }),
        ).toEqual([]);
    });

    it.each([
        [-12_345.4, '-$123.45'],
        [0, '$0'],
    ])(
        'fires on a realized edge of zero or below (mean %d cents), without a probability',
        (meanNetPerAttemptCents, figure) => {
            const alerts = alertsOf(rule, {
                realizedLossRisk: noEdgeRisk({ meanNetPerAttemptCents }),
                rulebook: RULEBOOK_WITH_THRESHOLD,
            });
            expect(alerts).toHaveLength(1);
            expect(alerts[0]?.kind).toBe(
                AlertKind.BankrollLossRiskAboveThreshold,
            );
            expect(alerts[0]?.severity).toBe(AlertSeverity.Warning);
            expect(alerts[0]?.message).toContain(`${figure} per attempt`);
            expect(alerts[0]?.message).toContain('n=20');
            expect(alerts[0]?.message).toContain('no positive edge');
            expect(alerts[0]?.message).not.toContain('P(batch net < 0)');
        },
    );

    it('keeps the threshold and sample gates without a positive edge', () => {
        expect(
            alertsOf(rule, {
                realizedLossRisk: noEdgeRisk(),
                rulebook: DEFAULT_RULEBOOK,
            }),
        ).toEqual([]);
        expect(
            alertsOf(rule, {
                realizedLossRisk: noEdgeRisk({
                    meanNetPerAttemptCents: 0,
                    sampleCount: 0,
                }),
                rulebook: RULEBOOK_WITH_THRESHOLD,
            }),
        ).toEqual([]);
    });

    it('fires a Warning above the threshold, naming the realized figure and the sample', () => {
        const alerts = alertsOf(rule, {
            realizedLossRisk: riskOf(),
            rulebook: RULEBOOK_WITH_THRESHOLD,
        });
        expect(alerts).toHaveLength(1);
        expect(alerts[0]?.kind).toBe(AlertKind.BankrollLossRiskAboveThreshold);
        expect(alerts[0]?.severity).toBe(AlertSeverity.Warning);
        expect(alerts[0]?.subject.kind).toBe(AlertSubjectKind.Portfolio);
        expect(alerts[0]?.message).toContain('10.0%');
        expect(alerts[0]?.message).toContain('5.0%');
    });

    it.each([null, 5])(
        'warns with the plain fact that every attempt lost, with minimum %s',
        (minEvalAttempts) => {
            const [alert] = alertsOf(rule, {
                realizedLossRisk: noEdgeRisk({
                    sampleNote: {
                        kind: RealizedSampleKind.AllLost,
                        message: accountsMessage('sampleNote.allLost', {
                            count: 20,
                        }),
                    },
                }),
                rulebook: {
                    ...RULEBOOK_WITH_THRESHOLD,
                    samples: { ...DEFAULT_RULEBOOK.samples, minEvalAttempts },
                },
            });
            expect(alert?.severity).toBe(AlertSeverity.Warning);
            expect(alert?.message).toBe(
                'All 20 attempts lost money (copied accounts count once), so no bankroll can be shown to meet your 5.0% loss-risk threshold',
            );
        },
    );

    it.each([RealizedSampleKind.NoneLost, RealizedSampleKind.TooFew])(
        'says the threshold cannot be checked yet for %s, without a probability',
        (kind) => {
            const [alert] = alertsOf(rule, {
                realizedLossRisk: riskOf({
                    batchLossProbability: null,
                    sampleNote: {
                        kind,
                        message: accountsMessage('sampleNote.tooFewForRate', {
                            count: '4',
                        }),
                    },
                }),
                rulebook: {
                    ...RULEBOOK_WITH_THRESHOLD,
                    samples: DEFAULT_RULEBOOK.samples,
                },
            });
            expect(alert?.severity).toBe(AlertSeverity.Info);
            expect(alert?.kind).toBe(AlertKind.BankrollLossRiskNotChecked);
            expect(alert?.message).toBe(
                'n = 4, too few for a rate; your 5.0% loss-risk threshold cannot be checked yet',
            );
        },
    );

    it('says in every text that copied accounts count once', () => {
        for (const realizedLossRisk of [riskOf(), noEdgeRisk()]) {
            const [alert] = alertsOf(rule, {
                realizedLossRisk,
                rulebook: RULEBOOK_WITH_THRESHOLD,
            });
            expect(alert?.message).toContain(
                'n=20, copied accounts count once',
            );
        }
    });
});
