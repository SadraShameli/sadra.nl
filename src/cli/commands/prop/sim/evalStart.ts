import type { ArgsDef } from 'citty';

import { englishErrorText } from '~/cli/commands/prop/engineText';
import {
    readNonNegativeInteger,
    readNonNegativeNumber,
} from '~/cli/commands/prop/shared';
import { formatCurrency } from '~/lib/format';
import { localIsoDate } from '~/lib/localDate';
import {
    type AccountState,
    dollars,
    type Dollars,
    DrawdownKind,
    type DrawdownStrategy,
    ONE_CENT,
    type Plan,
    simStartIssue,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    AccountReconstruction,
    DashboardBalanceConvention,
    DEFAULT_RULEBOOK,
    NO_PENDING_PAYOUT_COUNTS,
    SizingStage,
} from '~/lib/prop-calculator/advisor';

export interface EvalStart {
    readonly figures: EvalStartFigures;
    readonly state: AccountState;
}

export interface EvalStartArguments {
    balance?: string;
    'elapsed-days'?: string;
    'eval-best-day'?: string;
    'highest-balance'?: string;
    'idle-days'?: string;
    'trading-days'?: string;
}

interface EvalStartFigures {
    readonly balance: Dollars;
    readonly bestDay: Dollars | null;
    readonly elapsedDays: number;
    readonly highest: Dollars | null;
    readonly idleDays: null | number;
    readonly tradingDays: number;
}

class EvalStartRefused extends Error {}

export const evalStartArguments = {
    balance: {
        description:
            'Start in the middle of the evaluation: the balance the account has now, before a session. Needs --trading-days and --elapsed-days; also --highest-balance on a plan with a trailing drawdown, --eval-best-day on a plan with a consistency rule in the evaluation and --idle-days on a plan that closes an idle evaluation. Prints how the evaluation ends from there, with days to pass counted from now; --eval-days stays the total since the evaluation began',
        type: 'string',
    },
    'elapsed-days': {
        description:
            'With --balance: sessions gone by since the evaluation began, with and without a trade. They are taken off --eval-days and off the limit of days of the plan',
        type: 'string',
    },
    'eval-best-day': {
        description:
            'With --balance: the profit of the best day of the evaluation so far (0 if no day made money)',
        type: 'string',
    },
    'highest-balance': {
        description:
            "With --balance: the highest balance that counts for the plan's drawdown so far. End-of-day trailing: the highest close. Intraday trailing: the highest balance during any session, open profit included. A fixed drawdown does not need it",
        type: 'string',
    },
    'idle-days': {
        description:
            'With --balance: sessions in a row without a trade up to now (0 if the last session had one)',
        type: 'string',
    },
    'trading-days': {
        description:
            'With --balance: days traded so far in this evaluation, for a minimum of trading days',
        type: 'string',
    },
} satisfies ArgsDef;

export function freshEvalStart(plan: Plan): EvalStart {
    return {
        figures: {
            balance: plan.accountSize,
            bestDay: dollars(0),
            elapsedDays: 0,
            highest: plan.accountSize,
            idleDays: 0,
            tradingDays: 0,
        },
        state: plan.initialState(),
    };
}

export function moneyText(amount: number): string {
    return formatCurrency(amount, 2);
}

export function readEvalStart(
    arguments_: EvalStartArguments,
    plan: Plan,
    maxEvalDays: number,
): EvalStart | null {
    if (arguments_.balance === undefined) {
        const orphan = (
            [
                'highest-balance',
                'trading-days',
                'elapsed-days',
                'idle-days',
                'eval-best-day',
            ] as const
        ).find((name) => arguments_[name] !== undefined);
        if (orphan === undefined) return null;
        throw new EvalStartRefused(`--${orphan} needs --balance`);
    }
    if (plan.isInstantFunded) {
        throw new EvalStartRefused(
            `--balance starts in the middle of an evaluation, and ${plan.label} has none: it is funded at once`,
        );
    }
    const figures = readFigures(arguments_, arguments_.balance);
    assertComplete(plan, figures);
    assertDays(figures);
    assertHighest(plan, figures);
    assertBestDay(plan, figures);
    const state = stateOf(plan, figures);
    assertOpen(plan, state, maxEvalDays);
    assertNotPassedBefore(plan, figures, state);
    return { figures, state };
}

function assertBestDay(plan: Plan, figures: EvalStartFigures): void {
    const { balance, bestDay, highest, tradingDays } = figures;
    if (bestDay === null) return;
    const refuse = (reason: string): never => {
        throw new EvalStartRefused(
            `--eval-best-day ${moneyText(bestDay)} cannot be: ${reason}`,
        );
    };
    const { accountSize, drawdown } = plan;
    const onlyDay = Math.max(0, balance - accountSize);
    if (tradingDays === 1 && Math.abs(bestDay - onlyDay) > ONE_CENT) {
        refuse(`the only day traded made ${moneyText(onlyDay)}`);
    }
    const { close, days } = highestClose(plan, figures);
    const profit = close - accountSize;
    if (profit > bestDay * days + ONE_CENT) {
        refuse(
            `${days} trading days of at most that do not carry a close to ${moneyText(close)}`,
        );
    }
    if (highest === null || drawdown.kind === DrawdownKind.Static) return;
    const lowest = drawdown.initialThreshold(accountSize);
    if (bestDay > highest - lowest) {
        refuse(
            `from the first floor of ${moneyText(lowest)} it ends above the highest balance of ${moneyText(highest)}`,
        );
    }
}

function assertComplete(plan: Plan, figures: EvalStartFigures): void {
    const { drawdown } = plan;
    if (figures.highest === null && drawdown.kind !== DrawdownKind.Static) {
        throw new EvalStartRefused(
            `--balance needs --highest-balance: the floor of ${plan.label} follows ${highestName(drawdown)}`,
        );
    }
    if (figures.bestDay === null && plan.evalConsistencyRule() !== null) {
        throw new EvalStartRefused(
            `--balance needs --eval-best-day: ${plan.label} has a consistency rule in the evaluation`,
        );
    }
    const idleLimit = plan.maxConsecutiveIdleDaysFor(TradingPhase.Eval);
    if (idleLimit !== null && figures.idleDays === null) {
        throw new EvalStartRefused(
            `--balance needs --idle-days: ${plan.label} closes an evaluation after ${idleLimit} sessions in a row without a trade`,
        );
    }
}

function assertDays(figures: EvalStartFigures): void {
    const { elapsedDays, idleDays, tradingDays } = figures;
    if (elapsedDays < tradingDays) {
        throw new EvalStartRefused(
            `--elapsed-days ${elapsedDays} is below --trading-days ${tradingDays}: every traded day is also a session gone by`,
        );
    }
    if (idleDays === null) return;
    const untraded = elapsedDays - tradingDays;
    if (idleDays > untraded || (tradingDays === 0 && idleDays < untraded)) {
        throw new EvalStartRefused(
            `--idle-days ${idleDays} cannot be: ${untraded} of the ${elapsedDays} sessions had no trade${tradingDays === 0 ? ', and no session had one' : ''}`,
        );
    }
}

function assertHighest(plan: Plan, figures: EvalStartFigures): void {
    const { balance, bestDay, highest, tradingDays } = figures;
    const { accountSize, drawdown } = plan;
    if (highest !== null && highest < balance) {
        throw new EvalStartRefused(
            `--highest-balance ${moneyText(highest)} is below --balance ${moneyText(balance)}, which the account already reached`,
        );
    }
    if (
        tradingDays === 0 &&
        (balance !== accountSize ||
            (highest ?? balance) !== accountSize ||
            (bestDay ?? 0) !== 0)
    ) {
        throw new EvalStartRefused(
            `--trading-days 0 is an account that did not trade, so --balance and --highest-balance must be ${moneyText(accountSize)} and --eval-best-day 0`,
        );
    }
    if (highest === null) return;
    if (
        drawdown.kind === DrawdownKind.IntradayTrailing &&
        highest < accountSize
    ) {
        throw new EvalStartRefused(
            `--highest-balance ${moneyText(highest)} cannot be: the first session began at ${moneyText(accountSize)}`,
        );
    }
    const { close, days } = highestClose(plan, figures);
    if (days === 0 && close > accountSize) {
        throw new EvalStartRefused(
            `--highest-balance ${moneyText(close)} cannot be: after one trading day the only close is ${moneyText(balance)}`,
        );
    }
}

function assertNotPassedBefore(
    plan: Plan,
    figures: EvalStartFigures,
    state: AccountState,
): void {
    const { close } = highestClose(plan, figures);
    const profit = close - plan.accountSize;
    const fewestDays =
        state.bestDayProfit > 0
            ? Math.ceil((profit - ONE_CENT) / state.bestDayProfit)
            : 1;
    if (
        plan.isPassed({
            ...state,
            balance: close,
            tradingDays: Math.max(1, fewestDays),
        })
    ) {
        throw new EvalStartRefused(
            `--highest-balance ${moneyText(close)} cannot be of an open evaluation: at that close it had already passed`,
        );
    }
}

function assertOpen(
    plan: Plan,
    state: AccountState,
    maxEvalDays: number,
): void {
    const issue = simStartIssue(
        plan,
        { phase: TradingPhase.Eval, state },
        maxEvalDays,
    );
    if (issue === null) return;
    throw new EvalStartRefused(
        `No evaluation can go on from balance ${moneyText(state.balance)} with floor ${moneyText(state.threshold)} and target ${moneyText(state.startingBalance + plan.profitTarget)}: ${englishErrorText(issue)}`,
    );
}

function highestClose(
    plan: Plan,
    { balance, highest, tradingDays }: EvalStartFigures,
): { close: number; days: number } {
    const isKnown =
        plan.drawdown.kind === DrawdownKind.EodTrailing &&
        highest !== null &&
        highest > balance;
    return isKnown
        ? { close: highest, days: tradingDays - 1 }
        : { close: balance, days: tradingDays };
}

function highestName(drawdown: DrawdownStrategy): string {
    return drawdown.kind === DrawdownKind.IntradayTrailing
        ? 'the highest balance during a session'
        : 'the highest balance at the end of a day';
}

function readFigures(
    arguments_: EvalStartArguments,
    balance: string,
): EvalStartFigures {
    const {
        'elapsed-days': elapsedDays,
        'eval-best-day': bestDay,
        'highest-balance': highest,
        'idle-days': idleDays,
        'trading-days': tradingDays,
    } = arguments_;
    if (tradingDays === undefined) {
        throw new EvalStartRefused('--balance needs --trading-days');
    }
    if (elapsedDays === undefined) {
        throw new EvalStartRefused(
            '--balance needs --elapsed-days: the days left follow from the sessions gone by, traded or not',
        );
    }
    return {
        balance: dollars(readNonNegativeNumber(balance, 'balance')),
        bestDay:
            bestDay === undefined
                ? null
                : dollars(readNonNegativeNumber(bestDay, 'eval-best-day')),
        elapsedDays: readNonNegativeInteger(elapsedDays, 'elapsed-days'),
        highest:
            highest === undefined
                ? null
                : dollars(readNonNegativeNumber(highest, 'highest-balance')),
        idleDays:
            idleDays === undefined
                ? null
                : readNonNegativeInteger(idleDays, 'idle-days'),
        tradingDays: readNonNegativeInteger(tradingDays, 'trading-days'),
    };
}

function stateOf(plan: Plan, figures: EvalStartFigures): AccountState {
    const { balance, bestDay, elapsedDays, idleDays, tradingDays } = figures;
    const highest = figures.highest ?? undefined;
    const isIntraday = plan.drawdown.kind === DrawdownKind.IntradayTrailing;
    const account = AccountReconstruction.rebuild(
        {
            asOf: localIsoDate(new Date()),
            balance,
            dashboardConvention: DashboardBalanceConvention.Nominal,
            elapsedDaysSinceAttemptStart: elapsedDays,
            evalBestDayProfit: bestDay ?? undefined,
            highestEodBalance: isIntraday ? undefined : highest,
            highestIntradayBalance: isIntraday ? highest : undefined,
            stage: SizingStage.Eval,
            tradingDays,
        },
        plan,
        null,
        NO_PENDING_PAYOUT_COUNTS,
        DEFAULT_RULEBOOK.live.cushionPercent,
    );
    if (account.kind !== TradingPhase.Eval) {
        throw new TypeError(
            `${plan.label}: an evaluation was rebuilt as ${account.kind}`,
        );
    }
    return { ...account.state, consecutiveIdleDays: idleDays ?? 0 };
}
