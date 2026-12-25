import type { ArgsDef } from 'citty';

import { ui } from '~/cli/ui';
import {
    formatCurrency,
    formatExactPercent,
    formatSimulatedShareWithError,
} from '~/lib/format';
import {
    type Fraction0to1,
    type Plan,
    type ReplaySimInputs,
    roomDayPolicy,
    type SimOutputs,
    simulate,
    TradingPhase,
} from '~/lib/prop-calculator';
import { botConductOf } from '~/lib/prop-calculator/firms/BotConduct';
import { ReplayTally } from '~/lib/prop-calculator/replay';

import { takenText } from './replayFlags';
import { formatCurrencyWithSe, readFraction, TablePrinter } from './shared';

export interface RoomShareArguments {
    'funded-room-share'?: string;
    'room-share'?: string;
}

export interface RoomShares {
    readonly evaluation: Fraction0to1;
    readonly funded: Fraction0to1;
}

export interface SizedPlan {
    readonly out: SimOutputs;
    readonly plan: Plan;
    readonly simInputs: ReplaySimInputs;
}

export const roomShareArguments = {
    'funded-room-share': {
        description:
            'With --room-share: another share of the room for the funded stage',
        type: 'string',
    },
    'room-share': {
        description:
            'With --trades: price a second way of sizing beside the fixed risk, side by side. Each trade then risks this share [0,1] of the room left, the smaller of the distance to the drawdown floor and the rest of the daily limit, less the risk already open. The output says which of the two the firm allows for a bot',
        type: 'string',
    },
} satisfies ArgsDef;

export function printSizingPolicies(
    plans: readonly SizedPlan[],
    shares: RoomShares,
): void {
    ui.heading('fixed risk and risk by the room left, side by side');
    ui.muted(
        `  the room policy risks ${formatExactPercent(shares.evaluation)} of the room left in the evaluation and ${formatExactPercent(shares.funded)} when funded; every row trades the same days`,
    );
    const table = new TablePrinter([
        { align: 'left', label: 'plan', width: 34 },
        { align: 'left', label: 'risk', width: 6 },
        { align: 'left', label: 'for a bot', width: 10 },
        { label: 'eval pass', width: 18 },
        { label: 'EV per attempt', width: 22 },
        { label: 'monthly net', width: 12 },
        { label: 'signals', width: 18 },
    ]);
    table.printHeader();
    const notes = new Map<string, string>();
    for (const sized of plans) {
        const { plan } = sized;
        const conduct = botConductOf(plan);
        notes.set(plan.id.firm, conduct.note);
        const room = roomSized(sized, shares);
        table.printRow(policyRow(sized, 'fixed', conduct.evenRisk));
        table.printRow(policyRow(room, 'room', conduct.roomSized));
    }
    for (const [firm, note] of notes) ui.muted(`  ${firm}: ${note}`);
}

export function readRoomShares(
    arguments_: RoomShareArguments,
    hasTrades: boolean,
): null | RoomShares {
    const share = arguments_['room-share'];
    const funded = arguments_['funded-room-share'];
    if (share === undefined) {
        if (funded === undefined) return null;
        throw new TypeError('--funded-room-share needs --room-share');
    }
    if (!hasTrades) throw new TypeError('--room-share needs --trades');
    const evaluation = readFraction(share, 'room-share');
    return {
        evaluation,
        funded:
            funded === undefined
                ? evaluation
                : readFraction(funded, 'funded-room-share'),
    };
}

function policyRow(
    { out, plan, simInputs }: SizedPlan,
    policy: string,
    verdict: string,
): readonly string[] {
    const { attemptPassProbability, expectedNetPerAttempt } = out.estimates;
    const tally = simInputs.replayTally;
    return [
        plan.label,
        policy,
        verdict,
        formatSimulatedShareWithError(
            attemptPassProbability.value,
            attemptPassProbability.standardError,
            out.netValues.length,
        ),
        formatCurrencyWithSe(
            expectedNetPerAttempt.value,
            expectedNetPerAttempt.standardError,
        ),
        formatCurrency(out.expectedMonthlyNet),
        tally === undefined ? '' : takenText(tally),
    ];
}

function roomSized(sized: SizedPlan, shares: RoomShares): SizedPlan {
    const { simInputs } = sized;
    const { plan, tradesPerDay } = simInputs;
    const policyFor = (phase: TradingPhase, share: Fraction0to1) =>
        roomDayPolicy({
            maxTrades: tradesPerDay,
            phase,
            plan,
            share,
            stopRule: simInputs.dayStop,
        });
    const roomInputs: ReplaySimInputs = {
        ...simInputs,
        evalDayPolicy: policyFor(TradingPhase.Eval, shares.evaluation),
        fundedDayPolicy: policyFor(TradingPhase.Funded, shares.funded),
        fundedRiskPerTrade: undefined,
        fundedTradesPerDay: undefined,
        replayTally: new ReplayTally(),
    };
    return {
        out: simulate(roomInputs),
        plan: sized.plan,
        simInputs: roomInputs,
    };
}
