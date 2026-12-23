import { ReplayTally } from '~/lib/prop-calculator/replay';
import {
    binomialStandardError,
    type Estimate,
    meanStandardError,
    percentile,
} from '~/lib/prop-calculator/stats';

import { simulate } from './engine';
import { type ReplaySimInputs, type SimOutputs } from './types';

export interface ReplayGroupMember {
    readonly out: SimOutputs;
    readonly stream: number;
    readonly tally: ReplayTally;
}

export interface ReplayGroupOutputs {
    readonly expectedMostLostInOneDay: Estimate;
    readonly expectedNet: Estimate;
    readonly members: readonly ReplayGroupMember[];
    readonly netP10: number;
    readonly netP50: number;
    readonly netP90: number;
    readonly pAllLostOnOneDay: Estimate;
    readonly pNetNegative: Estimate;
}

export function simulateReplayGroup(
    inputs: ReplaySimInputs,
    accounts: number,
): ReplayGroupOutputs {
    const { trials } = inputs;
    const lostPerDay = Array.from(
        { length: trials },
        () => new Map<number, number>(),
    );
    const members = Array.from(
        { length: accounts },
        (_, stream): ReplayGroupMember => {
            const tally = new ReplayTally();
            const out = simulate({
                ...inputs,
                recordLostDays: (trial, days) => {
                    const lost = lostPerDay[trial];
                    const lostDays = new Set(days);
                    for (const day of lostDays) {
                        lost?.set(day, (lost.get(day) ?? 0) + 1);
                    }
                },
                replayStream: stream,
                replayTally: tally,
            });
            return { out, stream, tally };
        },
    );
    const nets = Array.from({ length: trials }, (_, trial) =>
        members.reduce(
            (total, { out }) => total + (out.netValues[trial] ?? 0),
            0,
        ),
    );
    const mostLost = lostPerDay.map((lost) => Math.max(0, ...lost.values()));
    return {
        expectedMostLostInOneDay: meanOf(mostLost),
        expectedNet: meanOf(nets),
        members,
        netP10: percentile(nets, 10),
        netP50: percentile(nets, 50),
        netP90: percentile(nets, 90),
        pAllLostOnOneDay: shareOf(mostLost, (lost) => lost === accounts),
        pNetNegative: shareOf(nets, (net) => net < 0),
    };
}

function meanOf(values: readonly number[]): Estimate {
    let sum = 0;
    let squaredSum = 0;
    for (const value of values) {
        sum += value;
        squaredSum += value * value;
    }
    return {
        standardError: meanStandardError(sum, squaredSum, values.length),
        value: sum / values.length,
    };
}

function shareOf(
    values: readonly number[],
    isCounted: (value: number) => boolean,
): Estimate {
    const value =
        values.filter((item) => isCounted(item)).length / values.length;
    return {
        standardError: binomialStandardError(value, values.length),
        value,
    };
}
