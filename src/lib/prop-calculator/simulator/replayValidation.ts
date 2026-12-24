import { SIM_INPUTS_REFUSAL_PREFIX } from './dayPolicyValidation';
import { type ReplaySimInputs } from './types';

export function assertReplaySupported(inputs: ReplaySimInputs): void {
    if (inputs.replay === undefined) return;
    const ignored = [
        ['idleDayProbability', (inputs.idleDayProbability ?? 0) > 0],
        ['intradayPathStepsPerR', inputs.intradayPathStepsPerR !== undefined],
        ['liveTransferHazard', (inputs.liveTransferHazard ?? 0) > 0],
        ['stopPoints', inputs.stopPoints !== undefined],
        ['commissionPerRoundTrip', (inputs.commissionPerRoundTrip ?? 0) > 0],
    ] as const;
    const set = ignored.filter(([, isSet]) => isSet).map(([name]) => name);
    if (set.length === 0) return;
    throw new Error(
        `${SIM_INPUTS_REFUSAL_PREFIX}${set.join(', ')} cannot be combined with a trade replay: the trade file and the replay itself carry the days, the paths, the stops and the commission`,
    );
}
