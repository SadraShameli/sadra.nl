import { describe, expect, it } from 'vitest';

import { planHeadline, planRuleLines } from '~/cli/commands/prop/plans/command';
import { planResolver } from '~/cli/commands/prop/shared';
import {
    AlphaFuturesVariant,
    ApexVariant,
    contracts,
    dollars,
    E8FuturesVariant,
    FirmId,
    fraction,
    FtmoFuturesVariant,
    FundedNextVariant,
    MffuVariant,
    type PayoutCountSplitTier,
    PayoutCountTieredPayoutSplit,
    PayoutFloorEffect,
    type Plan,
    type PlanId,
    TopStepVariant,
    TradeifyVariant,
} from '~/lib/prop-calculator/core';
import {
    describePayoutSplit,
    describePlanRules,
    formatPlanRuleLine,
} from '~/lib/prop-calculator/describe';
import { findFirm } from '~/lib/prop-calculator/firms';

import { ENGINE_TEXT } from '../../../stubs/engineText';

function linesFor(planId: PlanId): string[] {
    return planRuleLines(planFor(planId));
}

function planFor(planId: PlanId): Plan {
    const plan = findFirm(planId.firm)?.findPlan(planId);
    if (!plan) throw new Error(`plan not found: ${JSON.stringify(planId)}`);
    return plan;
}

function singleSplit(share: number): PayoutCountSplitTier {
    return {
        fromPayoutIndex: 0,
        tiers: [{ thresholdProfit: dollars(0), traderShare: fraction(share) }],
    };
}

function splitStep(
    fromPayoutIndex: number,
    share: number,
): PayoutCountSplitTier {
    return { ...singleSplit(share), fromPayoutIndex };
}

const ftmoGrowth = {
    accountSize: 50_000,
    firm: FirmId.FtmoFutures,
    variant: FtmoFuturesVariant.Growth,
} as const;
const ftmoPro = {
    accountSize: 50_000,
    firm: FirmId.FtmoFutures,
    variant: FtmoFuturesVariant.Pro,
} as const;
const topStepXfa = {
    accountSize: 50_000,
    firm: FirmId.TopStep,
    variant: TopStepVariant.StandardStandard,
} as const;
const topStepPro = {
    accountSize: 50_000,
    firm: FirmId.TopStep,
    variant: TopStepVariant.ProAccount,
} as const;
const signatureE8 = {
    accountSize: 50_000,
    firm: FirmId.E8Futures,
    variant: E8FuturesVariant.Signature,
} as const;
const zeroMaxE8 = {
    accountSize: 50_000,
    firm: FirmId.E8Futures,
    variant: E8FuturesVariant.ZeroMax80,
} as const;
const apexEod = {
    accountSize: 50_000,
    firm: FirmId.Apex,
    variant: ApexVariant.Eod,
} as const;
const mffPro = {
    accountSize: 50_000,
    firm: FirmId.Mffu,
    variant: MffuVariant.Pro,
} as const;
const tpt = { accountSize: 50_000, firm: FirmId.Tpt } as const;
const legacy = {
    accountSize: 50_000,
    firm: FirmId.FundedNext,
    variant: FundedNextVariant.Legacy,
} as const;
const selectFlex = {
    accountSize: 50_000,
    firm: FirmId.Tradeify,
    variant: TradeifyVariant.SelectFlex,
} as const;
const alphaStandard = {
    accountSize: 50_000,
    firm: FirmId.AlphaFutures,
    variant: AlphaFuturesVariant.Standard,
} as const;
const alphaAdvanced = {
    accountSize: 50_000,
    firm: FirmId.AlphaFutures,
    variant: AlphaFuturesVariant.Advanced,
} as const;

describe('planHeadline', () => {
    it('names the plan with its --firm and --variant flags', () => {
        expect(planHeadline(planFor(ftmoGrowth))).toBe(
            '$50K · Growth  --firm ftmo-futures --variant growth',
        );
    });
});

describe('planHeadline call-up tag (D3)', () => {
    it('tags the TopStep Pro Account call-up only', () => {
        const headline = planHeadline(
            planFor({
                accountSize: 50_000,
                firm: FirmId.TopStep,
                variant: TopStepVariant.ProAccount,
            }),
        );
        expect(headline.endsWith('[By invitation]')).toBe(true);
    });

    it('does not tag a purchasable XFA plan', () => {
        const headline = planHeadline(
            planFor({
                accountSize: 50_000,
                firm: FirmId.TopStep,
                variant: TopStepVariant.StandardStandard,
            }),
        );
        expect(headline).not.toContain('call-up');
    });
});

describe('planRuleLines renders the shared describe library (PT-31a)', () => {
    it('indents each describe line by four spaces for every plan', () => {
        const plans = planResolver.resolveMany({});
        for (const plan of plans) {
            expect(planRuleLines(plan)).toEqual(
                describePlanRules(ENGINE_TEXT, plan).map(
                    (line) => `    ${formatPlanRuleLine(line)}`,
                ),
            );
        }
    });
});

describe('planRuleLines: payout caps (R1-44)', () => {
    it('shows the FTMO Growth 50% of total profit cap next to its $2,500 request cap', () => {
        expect(linesFor(ftmoGrowth)).toContain(
            '    largest payout 50% of all profit, at most $2,500 per payout',
        );
    });

    it('shows the FTMO Pro 100% of total profit cap next to its $5,000 request cap', () => {
        expect(linesFor(ftmoPro)).toContain(
            '    largest payout 100% of all profit, at most $5,000 per payout',
        );
    });

    it('shows the 50% of total profit cap on Tradeify Select Flex and TopStep XFA', () => {
        for (const planId of [selectFlex, topStepXfa]) {
            expect(
                linesFor(planId).some((line) =>
                    line.includes('50% of all profit'),
                ),
            ).toBe(true);
        }
    });

    it('shows the E8 Signature cap steps by payout number', () => {
        expect(linesFor(signatureE8)).toContain(
            '    largest payout from payout 1: at most $1,250 per payout; from payout 3: at most $2,000 per payout',
        );
    });

    it('shows the FundedNext Legacy cap lifting at exactly 30 benchmark days', () => {
        expect(linesFor(legacy)).toContain(
            '    largest payout from payout day 0: 50% of all profit, at most $6,000 per payout; from payout day 30: no limit',
        );
    });

    it('shows the Alpha Futures Standard Qualified consistency rule as inclusive and failing on a net-losing cycle', () => {
        const ruleLine = linesFor(alphaStandard).find((line) =>
            line.includes('consistency rule eval'),
        );

        expect(ruleLine).toContain(
            '| funded 40% (exactly this share is too much, no payout after a loss)',
        );
    });

    it('keeps a plain exclusive consistency rule as a bare percentage', () => {
        const ruleLine = linesFor(topStepXfa).find((line) =>
            line.includes('consistency rule eval'),
        );

        expect(ruleLine).toContain('consistency rule eval 55%');
    });

    it('shows the Alpha Futures 50% of account profit cap', () => {
        expect(linesFor(alphaStandard)).toContain(
            '    largest payout 50% of all profit, at most $3,000 per payout',
        );
    });

    it('prints no payout cap line for an uncapped plan', () => {
        expect(
            linesFor(apexEod).some((line) => line.startsWith('    payout cap')),
        ).toBe(false);
    });

    it('never prints the old per-request cap dollar line', () => {
        const plans = planResolver.resolveMany({});
        for (const plan of plans) {
            expect(
                planRuleLines(plan).some((line) =>
                    line.includes('per-request cap $'),
                ),
            ).toBe(false);
        }
    });
});

describe('planRuleLines: eval and funded drawdown (R1-45)', () => {
    it('shows the TPT eval EOD drawdown and the funded intraday drawdown', () => {
        const lines = linesFor(tpt);
        expect(lines[0]).toContain(
            'eval drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even',
        );
        expect(lines).toContain(
            '    funded drawdown $2,000, moves up during the day; once you are up $2,000, it stays at break-even',
        );
    });

    it('shows one drawdown line for FTMO Growth, whose drawdown is the same in both stages', () => {
        const lines = linesFor(ftmoGrowth);
        expect(lines[0]).toContain(
            'drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even',
        );
        expect(lines[0]).not.toContain('eval drawdown');
        expect(lines.some((line) => line.includes('funded drawdown'))).toBe(
            false,
        );
    });

    it('shows the E8 Zero lock-free Challenge and the funded lock that also fires on the 1st payout', () => {
        const lines = linesFor(zeroMaxE8);
        expect(lines[0]).toContain(
            'eval drawdown $1,500, moves up at the end of the day, keeps moving',
        );
        expect(lines).toContain(
            '    funded drawdown $1,500, moves up at the end of the day; once you are up $1,500, it stays at break-even (or from the first payout)',
        );
    });

    it('shows the Apex EOD eval lock floor above breakeven and a separate funded line', () => {
        const lines = linesFor(apexEod);
        expect(lines[0]).toContain(
            'eval drawdown $2,000, moves up at the end of the day; once you are up $5,000, it stays at $3,000 above the start',
        );
        expect(
            lines.some((line) => line.startsWith('    funded drawdown ')),
        ).toBe(true);
    });

    it('shows the MFF Pro eval profit lock and the funded lock that fires on the first payout (R1-51)', () => {
        const lines = linesFor(mffPro);
        expect(lines[0]).toContain(
            'eval drawdown $2,000, moves up at the end of the day; once you are up $2,100, it stays at $100 above the start',
        );
        expect(lines).toContain(
            '    funded drawdown $2,000, moves up at the end of the day; after the first payout it stays at $100 above the start',
        );
    });

    it('shows the TopStep XFA floor reset on each payout', () => {
        expect(linesFor(topStepXfa)).toContain(
            '    funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even, back to break-even after each payout',
        );
    });

    it('shows one drawdown segment for the instant-funded TopStep Pro Account', () => {
        const lines = linesFor(topStepPro);
        expect(lines[0]).toContain(
            'drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even',
        );
        expect(lines.join('\n')).not.toContain('eval drawdown');
        expect(lines.join('\n')).not.toContain('funded drawdown');
    });

    it('shows the Alpha Futures Advanced $1,750 Evaluation and $2,000 Qualified drawdowns', () => {
        const lines = linesFor(alphaAdvanced);
        expect(lines[0]).toContain(
            'eval drawdown $1,750, moves up at the end of the day; once you are up $1,750, it stays at break-even',
        );
        expect(lines).toContain(
            '    funded drawdown $2,000, moves up at the end of the day; once you are up $2,000, it stays at break-even',
        );
    });

    it('prints a funded drawdown line on every plan exactly when the funded kind, amount, lock or payout floor effect differs', () => {
        const plans = planResolver.resolveMany({});
        expect(plans.length).toBeGreaterThan(30);
        for (const plan of plans) {
            const evalLock = plan.drawdown.lock;
            const fundedLock = plan.fundedDrawdown.lock;
            const isDifferent =
                !plan.isInstantFunded &&
                (plan.drawdown.kind !== plan.fundedDrawdown.kind ||
                    plan.drawdown.amount !== plan.fundedDrawdown.amount ||
                    evalLock?.atProfit !== fundedLock?.atProfit ||
                    evalLock?.lockedThreshold(plan.accountSize) !==
                        fundedLock?.lockedThreshold(plan.accountSize) ||
                    plan.payoutFloorEffect !== PayoutFloorEffect.None);
            expect(
                planRuleLines(plan).join('\n').includes('funded drawdown'),
                plan.label,
            ).toBe(isDifferent);
        }
    });
});

describe('planRuleLines: contract caps', () => {
    it('shows the E8 Signature funded micro cap as well as the minis', () => {
        expect(
            linesFor(signatureE8).some((line) =>
                line.includes('funded 4 mini or 40 micro'),
            ),
        ).toBe(true);
    });

    it('shows the E8 Zero tiered funded micro cap', () => {
        expect(
            linesFor(zeroMaxE8).some((line) =>
                line.includes(
                    'funded Up to 5 mini or 50 micro, more with profit',
                ),
            ),
        ).toBe(true);
    });

    it('keeps "funded unpublished" when a plan records eval caps but no funded caps', () => {
        const lines = planRuleLines(
            planFor({
                accountSize: 50_000,
                firm: FirmId.FundedNext,
                variant: FundedNextVariant.RapidDaily,
            }).withOverrides({
                contractLimits: {
                    evalMicros: contracts(40),
                    evalMinis: contracts(4),
                    fundedMicros: null,
                    fundedMinis: null,
                },
            }),
        );
        expect(
            lines.some((line) =>
                line.includes(
                    'contracts 4 mini or 40 micro | funded Not published',
                ),
            ),
        ).toBe(true);
        expect(lines.some((line) => line.includes('? mini'))).toBe(false);
    });
});

describe('describePayoutSplit (R1-31)', () => {
    it('prints a single split as one percentage', () => {
        const split = new PayoutCountTieredPayoutSplit([singleSplit(0.9)]);
        expect(describePayoutSplit(ENGINE_TEXT, split)).toBe('90%');
    });

    it('prints a payout-number schedule with 1-based payout ranges', () => {
        const split = new PayoutCountTieredPayoutSplit([
            singleSplit(0.7),
            splitStep(2, 0.8),
            splitStep(4, 0.9),
        ]);
        expect(describePayoutSplit(ENGINE_TEXT, split)).toBe(
            '70% (payouts 1 to 2), 80% (payouts 3 to 4), 90% (from payout 5)',
        );
    });

    it('labels a one-payout step without a range', () => {
        const split = new PayoutCountTieredPayoutSplit([
            singleSplit(0.5),
            splitStep(1, 0.9),
        ]);
        expect(describePayoutSplit(ENGINE_TEXT, split)).toBe(
            '50% (payout 1), 90% (from payout 2)',
        );
    });

    it('prints the Alpha Futures split and minimum request in the payout line', () => {
        const payoutLine = linesFor(alphaStandard).find((line) =>
            line.startsWith('    your share'),
        );
        expect(payoutLine).toContain(
            'your share 70% (payouts 1 to 2), 80% (payouts 3 to 4), 90% (from payout 5)',
        );
        expect(payoutLine).toContain('first $0 | smallest payout $500');
    });
});

function payoutLineOf(planId: PlanId): string {
    const line = linesFor(planId).find((candidate) =>
        candidate.startsWith('    your share'),
    );
    if (line === undefined) throw new Error('no payout line');
    return line;
}

describe('planRuleLines: per-cycle payout profit gate (N-42)', () => {
    it("shows FundedNext Legacy's $500 per-cycle gate next to its $500 first-payout gate (N-93)", () => {
        expect(payoutLineOf(legacy)).toContain(
            'first $500 | since last payout At least $500, not for the first payout | smallest payout $250',
        );
    });

    it('prints a one-cent per-cycle gate as above $0 instead of rounding it to $0', () => {
        const centGate = planFor(legacy).withOverrides({
            minPayoutProfitPerCycle: dollars(0.01),
        });

        expect(planRuleLines(centGate).join('\n')).toContain(
            'since last payout More than $0, not for the first payout',
        );
    });

    it('prints no per-cycle segment for a plan with no per-cycle gate', () => {
        expect(payoutLineOf(alphaStandard)).not.toContain('since last payout');
    });
});

describe('planRuleLines: payout days in its own unit (N-7)', () => {
    it('prints MFF Pro as calendar days from the first trade, without a qualifying-day qualifier', () => {
        const line = payoutLineOf({
            accountSize: 50_000,
            firm: FirmId.Mffu,
            variant: MffuVariant.Pro,
        });

        expect(line).toContain(
            'days 14 calendar days from first trade, restarting at each payout',
        );
        expect(line).not.toContain('qualifying days');
        expect(line).not.toContain('Any day counts');
        expect(line).not.toContain('profit or more');
    });

    it('keeps the qualifying-day qualifier for a qualifying-day gate', () => {
        expect(payoutLineOf(legacy)).toContain(
            'days 5 payout days | A day with $200 profit or more',
        );
    });
});
