import { defineCommand } from 'citty';

import { failureText } from '~/cli/commands/prop/engineText';
import {
    readReplayRun,
    replayArguments,
    replayHeaderLines,
} from '~/cli/commands/prop/replayFlags';
import {
    askingPayoutsFrom,
    commissionArgument,
    keepingRoom,
    monteCarloArguments,
    planArguments,
    readFraction,
    readInteger,
    readNonNegativeInteger,
    readNonNegativeNumber,
    readPositiveInteger,
    readPositiveNumber,
    TablePrinter,
    tradeFilePlanResolver,
} from '~/cli/commands/prop/shared';
import { ui } from '~/cli/ui';
import { formatWholeOrCentsCurrency } from '~/lib/format';
import {
    fraction,
    initialEvalFee,
    isoDateOfDay,
    monthlySubscriptionFee,
    type Plan,
    TRADING_DAYS_PER_MONTH,
    TRADING_DAYS_PER_YEAR,
    TradingPhase,
    weekdayAfter,
} from '~/lib/prop-calculator';
import {
    type FarmRisk,
    FarmRiskKind,
    FarmSegments,
    type FollowedAccount,
    FundedEnd,
} from '~/lib/prop-calculator/farm';
import {
    type DiaryDay,
    type DiaryPayout,
    type DiarySignal,
    SignalOutcome,
} from '~/lib/prop-calculator/replay';

const MAX_TRIALS_SEARCHED = 100_000;

const command = defineCommand({
    args: {
        ...planArguments,
        ...commissionArgument,
        ...replayArguments,
        days: {
            default: String(TRADING_DAYS_PER_YEAR),
            description: 'Trading days to follow the account for at most',
            type: 'string',
        },
        'give-up-below': {
            default: '0',
            description:
                'Give the account up when its room at a close is below this many dollars',
            type: 'string',
        },
        instrument: monteCarloArguments.instrument,
        'keep-room': {
            description:
                "Dollars above the floor that a payout leaves in the account. Default: the plan's own, usually its whole drawdown, which is this engine's caution and no firm's rule",
            type: 'string',
        },
        'paid-first': {
            default: false,
            description:
                'With --phase funded: follow the first account from --trial on that was paid and later lost',
            type: 'boolean',
        },
        'payout-from-share': {
            description:
                'Ask for a payout from a profit of this share [0,1] of the account, or from the minimum of the plan when that is more',
            type: 'string',
        },
        phase: {
            default: TradingPhase.Eval,
            description:
                'Which part of the account to follow; funded starts on its first funded day',
            options: Object.values(TradingPhase),
            type: 'enum',
        },
        risk: {
            description: 'Risk per trade in dollars (or give --room-share)',
            type: 'string',
        },
        'room-share': {
            description: 'Risk per trade as a share [0,1] of the room left',
            type: 'string',
        },
        seed: monteCarloArguments.seed,
        'stuck-days': {
            default: '0',
            description:
                'Follow the first account from --trial on that placed nothing in its last this many days',
            type: 'string',
        },
        trial: {
            default: '0',
            description: 'Which drawn account to follow',
            type: 'string',
        },
    },
    meta: {
        description:
            'Follow one account through a trade file day by day: the signals, what was placed or not and why, the floor, the room, the fees and the payouts',
        name: 'follow',
    },
    run(context) {
        try {
            const { args } = context;
            const { phase } = args;
            const plan = askingPayoutsFrom(
                keepingRoom(
                    tradeFilePlanResolver.resolveOne(args),
                    args['keep-room'] === undefined
                        ? undefined
                        : readNonNegativeNumber(args['keep-room'], 'keep-room'),
                ),
                args['payout-from-share'] === undefined
                    ? undefined
                    : readFraction(
                          args['payout-from-share'],
                          'payout-from-share',
                      ),
            );
            const run = readReplayRun(args, context.rawArgs);
            if (run === null) {
                throw new TypeError('prop trades follow needs --trades');
            }
            const maxDays = readPositiveInteger(args.days, 'days');
            const segments = new FarmSegments({
                horizonDays: maxDays,
                maxEvalDays: maxDays,
                seed: readInteger(args.seed, 'seed'),
            });
            const stage = {
                giveUpBelowRoom: readNonNegativeNumber(
                    args['give-up-below'],
                    'give-up-below',
                ),
                risk: readRisk(args.risk, args['room-share']),
            };
            const { replay } = run;
            const stuckDays = readNonNegativeInteger(
                args['stuck-days'],
                'stuck-days',
            );
            const { followed, trial } = firstMatch(
                (index) =>
                    segments.follow(phase, {
                        plan,
                        replay,
                        replayKey: run.source.sha256,
                        stage,
                        startDay: 0,
                        stream: 0,
                        trial: index,
                    }),
                readNonNegativeInteger(args.trial, 'trial'),
                (account) =>
                    isStuckFor(account, stuckDays) &&
                    (!args['paid-first'] || isPaidThenLost(account)),
            );
            ui.heading(`${plan.label}: ${phase} account ${trial}`);
            for (const line of replayHeaderLines(run)) ui.muted(line);
            for (const line of startLines(plan, phase)) ui.muted(line);
            const table = new TablePrinter([
                { label: 'day', width: 5 },
                { align: 'left', label: 'played', width: 12 },
                { label: 'fee', width: 8 },
                { label: 'result', width: 11 },
                { label: 'balance', width: 12 },
                { label: 'floor', width: 12 },
                { label: 'room', width: 10 },
                { label: 'winning', width: 8 },
                { align: 'left', label: '  signals', width: 0 },
            ]);
            table.printHeader();
            const { days, payouts } = followed.diary;
            for (const [index, day] of days.entries()) {
                table.printRow([
                    String(index + 1),
                    isoDateOfDay(
                        weekdayAfter(replay.range.firstDay, day.sourceDay),
                    ),
                    feeText(plan, phase, index),
                    ...dayColumns(day),
                ]);
                const payout = payouts.find((paid) => paid.day === index + 1);
                if (payout !== undefined) ui.note(payoutText(payout));
            }
            ui.success(endText(plan, phase, followed));
        } catch (error) {
            ui.fail(failureText(error));
            process.exitCode = 1;
        }
    },
});

export default command;

const OUTCOME_TEXT: Readonly<Record<SignalOutcome, string>> = {
    [SignalOutcome.BelowOneContract]: 'not placed, over the risk asked',
    [SignalOutcome.DayOver]: 'not placed, day over',
    [SignalOutcome.NoRoom]: 'not placed, over the room',
    [SignalOutcome.Placed]: 'placed',
    [SignalOutcome.RoundedUp]: 'placed, rounded up',
};

function dayColumns(day: DiaryDay): readonly string[] {
    const result = day.closed.reduce((sum, pnl) => sum + pnl, 0);
    return [
        day.closed.length === 0 ? '' : money(result),
        money(day.balance),
        money(day.floor),
        money(day.balance - day.floor),
        String(day.qualifyingDays),
        `  ${day.signals.map((signal) => signalText(signal)).join('; ')}`,
    ];
}

function endText(
    plan: Plan,
    phase: TradingPhase,
    { diary, end }: FollowedAccount,
): string {
    const { days, payouts } = diary;
    const ended = `${end} after ${days.length} days`;
    switch (phase) {
        case TradingPhase.Eval: {
            const fees = days.reduce(
                (sum, _, index) => sum + feeOn(plan, index),
                0,
            );
            return `${ended}, ${money(fees)} paid`;
        }
        case TradingPhase.Funded: {
            const received = payouts.reduce(
                (sum, own) => sum + own.received,
                0,
            );
            return `${ended}, ${payouts.length} payout(s), ${money(received)} received`;
        }
    }
}

function feeOn(plan: Plan, index: number): number {
    const month =
        index % TRADING_DAYS_PER_MONTH === 0
            ? monthlySubscriptionFee(plan.fees)
            : 0;
    return index === 0 ? month + initialEvalFee(plan.fees) : month;
}

function feeText(plan: Plan, phase: TradingPhase, index: number): string {
    const fee = phase === TradingPhase.Eval ? feeOn(plan, index) : 0;
    return fee === 0 ? '' : money(fee);
}

function firstMatch(
    follow: (trial: number) => FollowedAccount,
    from: number,
    isWanted: (account: FollowedAccount) => boolean,
): { followed: FollowedAccount; trial: number } {
    for (let trial = from; trial < from + MAX_TRIALS_SEARCHED; trial++) {
        const followed = follow(trial);
        if (isWanted(followed)) return { followed, trial };
    }
    throw new Error(`none of ${MAX_TRIALS_SEARCHED} accounts went that way`);
}

function isPaidThenLost({ diary, end }: FollowedAccount): boolean {
    return end === FundedEnd.Lost && diary.payouts.length > 0;
}

function isPlaced(outcome: SignalOutcome): boolean {
    return (
        outcome === SignalOutcome.Placed || outcome === SignalOutcome.RoundedUp
    );
}

function isStuckFor({ diary }: FollowedAccount, stuckDays: number): boolean {
    const { days } = diary;
    return (
        days.length >= stuckDays &&
        days
            .slice(days.length - stuckDays)
            .every(({ signals }) =>
                signals.every(({ outcome }) => !isPlaced(outcome)),
            )
    );
}

function money(amount: number): string {
    return formatWholeOrCentsCurrency(amount);
}

function payoutText(payout: DiaryPayout): string {
    return `        payout: ${money(payout.debited)} withdrawn, ${money(payout.received)} received; balance ${money(payout.balance)}, floor ${money(payout.floor)} from the next day`;
}

function readRisk(risk?: string, roomShare?: string): FarmRisk {
    if ((risk === undefined) === (roomShare === undefined)) {
        throw new TypeError('give one of --risk and --room-share');
    }
    return roomShare === undefined
        ? {
              dollars: readPositiveNumber(risk, 'risk'),
              kind: FarmRiskKind.Even,
          }
        : {
              kind: FarmRiskKind.Room,
              share: fraction(readFraction(roomShare, 'room-share')),
          };
}

function signalText(signal: DiarySignal): string {
    const { oneContractRisk, outcome, risk, room, stopPoints, strategy } =
        signal;
    const time = new Date(signal.entryTime).toISOString().slice(11, 16);
    const size =
        oneContractRisk === null || stopPoints === null
            ? money(risk)
            : isPlaced(outcome)
              ? `${Math.round(risk / oneContractRisk)} at ${stopPoints} points, risk ${money(risk)}`
              : `one contract risks ${money(oneContractRisk)} at ${stopPoints} points, room ${money(room)}`;
    return `${strategy} ${time} ${OUTCOME_TEXT[outcome]} (${size})`;
}

function startLines(plan: Plan, phase: TradingPhase): readonly string[] {
    const start = plan.initialState();
    if (phase === TradingPhase.Funded) plan.beginFundedPhase(start);
    const limit = plan.resolvedDailyLossLimit(start, phase);
    const goal =
        phase === TradingPhase.Eval
            ? `target ${money(plan.profitTarget)}`
            : `a payout leaves ${money(plan.defaultRetainedCushion())} above the floor`;
    return [
        `  starts at ${money(start.balance)}, floor ${money(start.threshold)}, ${goal}, daily limit ${limit === null ? 'none' : money(limit)}`,
        '  the days run from the first day of the account; the date is the day of history played on it',
    ];
}
