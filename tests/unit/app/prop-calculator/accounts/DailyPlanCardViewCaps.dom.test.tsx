import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    AdviceDisplayKind,
    adviceViewModel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/adviceViewModel';
import { DailyPlanCardView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/DailyPlanCardView';
import {
    type AccountState,
    dollars,
    findFirm,
    FirmId,
    newFundedCycleTracker,
    type Plan,
    serializePlanId,
    TopStepVariant,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    ConsistencyCeilingNote,
    type DailyPlanCard,
    DayStopReason,
    DEFAULT_RULEBOOK,
    type DocumentedRung,
    FundedSizingAdvisor,
    NO_PENDING_PAYOUT_COUNTS,
    SizingConstraint,
} from '~/lib/prop-calculator/advisor';

import { ADVICE_TEXTS } from '../../../../stubs/adviceTexts';
import { NO_PERSONAL_LIMITS } from './personalLimitsFixture';

function baseAdvice() {
    const state: AccountState = {
        balance: 51_500,
        bestDayProfit: 0,
        consecutiveIdleDays: 0,
        intradayHighProfit: 0,
        peakDayCloseProfit: 0,
        peakIntradayProfit: 0,
        qualifyingDays: 20,
        startingBalance: 50_000,
        threshold: 48_000,
        thresholdLocked: false,
        todayPnL: 0,
        tradingDays: 20,
    };
    return new FundedSizingAdvisor({
        account: {
            assumptions: [],
            contractLimit: null,
            cushion: 3500,
            fundedTracker: newFundedCycleTracker({
                ...state,
                balance: state.startingBalance,
            }),
            kind: TradingPhase.Funded,
            plan: plan(),
            resolvedDailyLossLimit: null,
            state,
            ...NO_PENDING_PAYOUT_COUNTS,
        },
        fundedHorizonDays: 90,
        rulebook: DEFAULT_RULEBOOK,
        snapshotAsOf: '2026-09-26',
        substate: null,
        today: '2026-09-26',
        trials: 20,
    }).assemble([]);
}

function baseCard(): DailyPlanCard {
    const { dailyPlanCard } = baseAdvice();
    if (dailyPlanCard === null) throw new Error('expected a daily plan card');
    return dailyPlanCard;
}

function plan(): Plan {
    const id = {
        accountSize: 50_000,
        firm: FirmId.TopStep,
        variant: TopStepVariant.StandardStandard,
    } as const;
    const found = findFirm(id.firm)?.findPlan(id);
    if (!found) throw new Error(`${serializePlanId(id)} missing`);
    return found;
}

function rung(risk: number, takeProfit: number): DocumentedRung {
    return {
        cappedBy: [],
        risk: dollars(risk),
        runningLossAfter: dollars(risk),
        runningLossBefore: dollars(0),
        takeProfit: dollars(takeProfit),
    };
}

describe('the daily plan card shows the window rule, the caps and the consistency ceiling (PT-108 step 8, F-127, F-146, F-154)', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(overrides: Partial<DailyPlanCard>) {
        const card = cardViewOf({ ...baseCard(), ...overrides });
        act(() => {
            root.render(<DailyPlanCardView card={card} sizing={null} />);
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('prints the trade window rule', () => {
        render({ maxTradesPerWindow: 1 });

        expect(container.textContent).toContain('At most one trade per window');
    });

    it('pluralises the window rule above one trade', () => {
        render({ maxTradesPerWindow: 2 });

        expect(container.textContent).toContain('At most 2 trades per window');
    });

    it('leaves the window rule out when one day allows no more trades than one window, so two limits never disagree', () => {
        render({ maxTradesPerDay: 1, maxTradesPerWindow: 2 });
        expect(container.textContent).not.toMatch(/2 trades per/u);
    });

    it('says when the plan ends for trades still to be made, never that the day has stopped', () => {
        render({
            rungs: [rung(100, 200)],
            stopReason: DayStopReason.MaxTrades,
        });
        expect(container.textContent).toContain(
            'The plan stops after 1 trade, your maximum for one day.',
        );
        expect(container.textContent).not.toContain('Stopped');
    });

    it('never says a cushion stays intact beside a loss limit that is the whole cushion', () => {
        render({
            dailyLossCap: {
                amount: dollars(3460),
                constraint: SizingConstraint.CushionCap,
            },
        });
        expect(container.textContent).toContain(
            'today. This is all that is left above the drawdown limit; losing it ends the',
        );
        expect(container.textContent).not.toContain('intact');
    });

    it('prints the daily loss cap with the constraint that sets it', () => {
        render({
            dailyLossCap: {
                amount: dollars(1500),
                constraint: SizingConstraint.DailyLossCap,
            },
        });

        expect(container.textContent).toContain(
            'You can lose at most $1,500 today. Because of the daily loss limit.',
        );
    });

    it('prints the daily profit ceiling and the ConsistencyCap text with its figure', () => {
        const ceiling = {
            amount: dollars(400),
            constraint: SizingConstraint.ConsistencyCap,
        };
        render({
            dailyProfitCeiling: ceiling,
            profitCeiling: ceiling,
            rungs: [rung(200, 400)],
        });

        const text = container.textContent;
        expect(text).toContain('Stop at a profit of $400 today.');
        expect(text).toContain(
            'More than $400 profit today would delay your payout.',
        );
        expect(text).not.toContain('Because of the consistency rule.');
    });

    it('prints one ceiling line when the daily ceiling and the rule ceiling are the same', () => {
        const ceiling = {
            amount: dollars(400),
            constraint: SizingConstraint.ConsistencyCap,
        };
        render({
            dailyProfitCeiling: ceiling,
            profitCeiling: ceiling,
            rungs: [rung(200, 400)],
        });

        expect(container.textContent.split('Stop at a profit of')).toHaveLength(
            2,
        );
    });

    it('prints both ceilings when a personal cap makes the daily ceiling tighter than the rule ceiling', () => {
        render({
            dailyProfitCeiling: {
                amount: dollars(200),
                constraint: SizingConstraint.PersonalCap,
            },
            profitCeiling: {
                amount: dollars(400),
                constraint: SizingConstraint.CeilingCap,
            },
            rungs: [rung(100, 200)],
        });

        const text = container.textContent;
        expect(text).toContain(
            'Stop at a profit of $200 today. Because of your own limit.',
        );
        expect(text).toContain(
            'The rules allow at most $400 profit. Because of the profit you stop at today.',
        );
    });

    it('prints no ceiling line when no ceiling applies', () => {
        render({ dailyProfitCeiling: null, profitCeiling: null });

        expect(container.textContent).not.toContain('profit ceiling');
    });

    it('never says "No trade is placeable today" for a consistency ceiling alone', () => {
        render({
            dailyProfitCeiling: {
                amount: dollars(0.5),
                constraint: SizingConstraint.ConsistencyCap,
            },
            profitCeiling: {
                amount: dollars(0.5),
                constraint: SizingConstraint.ConsistencyCap,
            },
            rungs: [],
            stopReason: DayStopReason.CeilingReached,
        });

        const text = container.textContent;
        expect(text).not.toContain('You cannot take a trade today.');
        expect(text).toContain(
            'No trade fits the consistency rule today. You may trade, but your payout then comes later.',
        );
        expect(text).toContain(
            'More than $0.50 profit today would delay your payout.',
        );
    });

    it('still says "No trade is placeable today" when a loss cap leaves no room', () => {
        render({
            dailyProfitCeiling: null,
            profitCeiling: null,
            rungs: [],
            stopReason: DayStopReason.NoLossRoom,
        });

        expect(container.textContent).toContain(
            'You cannot take a trade today.',
        );
    });

    it('still says "No trade is placeable today" when a non-consistency ceiling is reached', () => {
        render({
            dailyProfitCeiling: {
                amount: dollars(0),
                constraint: SizingConstraint.CeilingCap,
            },
            profitCeiling: {
                amount: dollars(0),
                constraint: SizingConstraint.CeilingCap,
            },
            rungs: [],
            stopReason: DayStopReason.CeilingReached,
        });

        expect(container.textContent).toContain(
            'You cannot take a trade today.',
        );
    });

    it("says the payout is already pushed out by this cycle's best day", () => {
        render({ consistencyNote: ConsistencyCeilingNote.AlreadyPushedOut });

        expect(container.textContent).toContain(
            'Your best day already delays the payout, so today has no profit to stop at.',
        );
    });

    it('carries the fresh-cycle note that the rule is checked at the request', () => {
        render({ consistencyNote: ConsistencyCeilingNote.FreshCycle });

        const text = container.textContent;
        expect(text).toContain('no profit yet');
        expect(text).toContain(
            'There is no profit yet since the last payout, so today has no profit to stop at.',
        );
    });

    it('prints no consistency note when the card carries none', () => {
        render({ consistencyNote: null });

        expect(container.textContent).not.toContain(
            'Your best day already delays the payout, so today has no profit to stop at.',
        );
        expect(container.textContent).not.toContain('no profit yet');
    });
});

function cardViewOf(card: DailyPlanCard) {
    const advice = {
        ...baseAdvice(),
        dailyPlanCard: card,
    };
    const view = adviceViewModel(ADVICE_TEXTS, advice, NO_PERSONAL_LIMITS);
    if (view.kind !== AdviceDisplayKind.Ready || view.dailyPlanCard === null) {
        throw new Error('expected a ready card');
    }
    return view.dailyPlanCard;
}
