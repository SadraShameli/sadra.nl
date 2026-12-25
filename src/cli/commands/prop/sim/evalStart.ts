import type { ArgsDef } from 'citty';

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
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    AccountReconstruction,
    DashboardBalanceConvention,
    DEFAULT_RULEBOOK,
    NO_PENDING_PAYOUT_COUNTS,
    SizingStage,
} from '~/lib/prop-calculator/advisor';

export interface EvalStartArguments {
    balance?: string;
    'eval-best-day'?: string;
    'highest-balance'?: string;
    'trading-days'?: string;
}

interface EvalStartFigures {
    readonly balance: Dollars;
    readonly bestDay: Dollars | undefined;
    readonly highest: Dollars | undefined;
    readonly tradingDays: number;
}

class EvalStartRefused extends Error {}

export const evalStartArguments = {
    balance: {
        description:
            'Start in the middle of the evaluation: the balance the account has now, before a session. Needs --trading-days, --highest-balance on a plan with a trailing drawdown and --eval-best-day on a plan with a consistency rule in the evaluation. Prints how the evaluation ends from there, with days to pass counted from now; --eval-days stays the total since the evaluation began',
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
    'trading-days': {
        description:
            'With --balance: days traded so far in this evaluation. They are taken off --eval-days; past sessions without a trade are not known and not counted',
        type: 'string',
    },
} satisfies ArgsDef;

export function moneyText(amount: number): string {
    return formatCurrency(amount, 2);
}

export function readEvalStart(
    arguments_: EvalStartArguments,
    plan: Plan,
    maxEvalDays: number,
): AccountState | null {
    if (arguments_.balance === undefined) {
        const orphan = (
            ['highest-balance', 'trading-days', 'eval-best-day'] as const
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
    assertConsistent(plan, figures);
    const state = stateOf(plan, figures);
    assertOpen(plan, state, maxEvalDays);
    return state;
}

function assertComplete(plan: Plan, figures: EvalStartFigures): void {
    const { drawdown } = plan;
    if (
        figures.highest === undefined &&
        drawdown.kind !== DrawdownKind.Static
    ) {
        throw new EvalStartRefused(
            `--balance needs --highest-balance: the floor of ${plan.label} follows ${highestName(drawdown)}`,
        );
    }
    if (
        figures.bestDay === undefined &&
        figures.tradingDays > 0 &&
        plan.evalConsistencyRule() !== null
    ) {
        throw new EvalStartRefused(
            `--balance needs --eval-best-day: ${plan.label} has a consistency rule in the evaluation`,
        );
    }
}

function assertConsistent(plan: Plan, figures: EvalStartFigures): void {
    const { balance, bestDay, highest, tradingDays } = figures;
    if (highest !== undefined && highest < balance) {
        throw new EvalStartRefused(
            `--highest-balance ${moneyText(highest)} is below --balance ${moneyText(balance)}, which the account already reached`,
        );
    }
    const { accountSize } = plan;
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
    const profit = balance - accountSize;
    if (bestDay !== undefined && profit > bestDay * tradingDays + ONE_CENT) {
        throw new EvalStartRefused(
            `--eval-best-day ${moneyText(bestDay)} cannot be: ${tradingDays} trading days of at most that make less than the profit of ${moneyText(profit)}`,
        );
    }
}

function assertOpen(
    plan: Plan,
    state: AccountState,
    maxEvalDays: number,
): void {
    if (plan.isBust(state, TradingPhase.Eval)) {
        throw new EvalStartRefused(
            `--balance ${moneyText(state.balance)} is not above the floor of ${moneyText(state.threshold)}: the account is already lost`,
        );
    }
    if (plan.isPassed(state)) {
        throw new EvalStartRefused(
            `--balance ${moneyText(state.balance)} is at or above the target of ${moneyText(state.startingBalance + plan.profitTarget)} and every other rule is met: the evaluation is already passed`,
        );
    }
    const dayCap = plan.evalDayCap(maxEvalDays);
    if (state.tradingDays >= dayCap) {
        throw new EvalStartRefused(
            `--trading-days ${state.tradingDays} leaves no day of the ${dayCap} the evaluation may take (--eval-days, or less where the plan has its own limit)`,
        );
    }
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
        'eval-best-day': bestDay,
        'highest-balance': highest,
        'trading-days': tradingDays,
    } = arguments_;
    if (tradingDays === undefined) {
        throw new EvalStartRefused('--balance needs --trading-days');
    }
    return {
        balance: dollars(readNonNegativeNumber(balance, 'balance')),
        bestDay:
            bestDay === undefined
                ? undefined
                : dollars(readNonNegativeNumber(bestDay, 'eval-best-day')),
        highest:
            highest === undefined
                ? undefined
                : dollars(readNonNegativeNumber(highest, 'highest-balance')),
        tradingDays: readNonNegativeInteger(tradingDays, 'trading-days'),
    };
}

function stateOf(plan: Plan, figures: EvalStartFigures): AccountState {
    const { balance, bestDay, highest, tradingDays } = figures;
    const isIntraday = plan.drawdown.kind === DrawdownKind.IntradayTrailing;
    const account = AccountReconstruction.rebuild(
        {
            asOf: localIsoDate(new Date()),
            balance,
            dashboardConvention: DashboardBalanceConvention.Nominal,
            evalBestDayProfit: bestDay,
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
    return account.state;
}
