import { describe, expect, it } from 'vitest';

import {
    AdviceDisplayKind,
    adviceViewModel,
    type PersonalLimits,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/adviceViewModel';
import { hasFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { errorText } from '~/lib/i18n/ErrorText';
import { Locale } from '~/lib/i18n/Locale';
import {
    type AccountState,
    ApexVariant,
    dollars,
    findFirm,
    FirmId,
    type Plan,
    SIM_INPUTS_REFUSAL_PREFIX,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    type Advice,
    AdviceSource,
    DEFAULT_RULEBOOK,
    EvalSizingAdvisor,
    NO_PENDING_PAYOUT_COUNTS,
    NO_PERSONAL_CAPS,
    PayoutRequestDecisionKind,
    PayoutSizeSweepResultKind,
    PayoutWaitBasis,
} from '~/lib/prop-calculator/advisor';

import { DUTCH_ACCOUNT_DETAIL_TEXT } from '../../../../stubs/accountDetailText';
import { adviceTextsIn } from '../../../../stubs/adviceTexts';
import { NO_PERSONAL_LIMITS } from './personalLimitsFixture';

const DUTCH = adviceTextsIn(Locale.Dutch);

const PLAN = apexEod();

function adviceOf(changes: Partial<Advice> = {}): Advice {
    const state: AccountState = PLAN.initialState();
    const advisor = new EvalSizingAdvisor({
        account: {
            assumptions: [],
            contractLimit: null,
            cushion: dollars(state.balance - state.threshold),
            fundedTracker: null,
            kind: TradingPhase.Eval,
            plan: PLAN,
            resolvedDailyLossLimit: null,
            state,
            ...NO_PENDING_PAYOUT_COUNTS,
        },
        maxEvalDays: 150,
        rulebook: DEFAULT_RULEBOOK,
        sims: 5,
        snapshotAsOf: '2026-09-23',
        substate: null,
        today: '2026-09-23',
    });
    return { ...advisor.assemble([]), ...changes };
}

function apexEod(): Plan {
    const plan = findFirm(FirmId.Apex)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Apex,
        variant: ApexVariant.Eod,
    });
    if (!plan) throw new Error('the Apex EOD 50K plan is missing');
    return plan;
}

function plain(text: string | undefined): string {
    return (text ?? '').replaceAll('\u{A0}', ' ');
}

function readyViewOf(advice: Advice, limits = NO_PERSONAL_LIMITS) {
    const view = adviceViewModel(DUTCH, advice, limits);
    if (view.kind !== AdviceDisplayKind.Ready) {
        throw new Error('expected ready advice');
    }
    return view;
}

describe('the advice view model in Dutch', () => {
    it('writes the headline date and the limits of the day in Dutch', () => {
        const limits: PersonalLimits = {
            caps: { ...NO_PERSONAL_CAPS, dailyProfitCap: dollars(750) },
            dailyLossLimit: dollars(1250.5),
            viewContext: { placement: null, plan: PLAN },
        };
        const view = readyViewOf(adviceOf(), limits);

        expect(view.headline).toMatch(/, met je saldo van 23 sep 2026\.$/u);
        expect(view.dailyPlanCard?.stopReasonText).toMatch(
            /^Het plan stopt na \d+ trades?/u,
        );
    });

    it('keeps the amounts, the basis and the missing profit of a payout exact', () => {
        const wait = readyViewOf(
            adviceOf({
                payoutAdvice: {
                    assumptions: [],
                    caps: [],
                    documented: {
                        kind: PayoutRequestDecisionKind.Wait,
                        sources: [],
                        wait: {
                            basis: PayoutWaitBasis.Profit,
                            profitStillNeeded: dollars(1234.5),
                        },
                    },
                    engineHorizonCredit: null,
                    highestPayout: dollars(1500),
                    netAfterSplit: null,
                    ruleCappedWithdrawable: dollars(2500),
                },
            }),
        ).payoutAdvice;

        expect(plain(wait?.documentedText)).toBe(
            'Je hebt nog $ 1.234,50 winst nodig.',
        );
        expect(wait?.highestPayout).toBe(1500);
    });

    it('decodes an engine error before it is shown', () => {
        const [row] = readyViewOf(
            adviceOf({
                optima: [
                    {
                        source: AdviceSource.PayoutSizeSweep,
                        sweep: {
                            issue: `${SIM_INPUTS_REFUSAL_PREFIX}${errorText('propEngine.start.evalBusted')}`,
                            kind: PayoutSizeSweepResultKind.NoOptimum,
                        },
                    },
                ],
            }),
        ).optima;

        expect(row?.text).toMatch(
            /^Niet berekend: .*het account is al verloren$/u,
        );
    });
});

describe('values the language must not change', () => {
    it('treats the Dutch missing figure as missing', () => {
        expect(hasFigure(DUTCH_ACCOUNT_DETAIL_TEXT.format.notApplicable)).toBe(
            false,
        );
        expect(hasFigure('n/a')).toBe(false);
    });
});
