import {
    buildLiveToolModel,
    type LiveToolCalculatorInputs,
    type LiveToolRulebook,
    LiveToolStatus,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/live/liveToolModel';
import { buildStressScenarios } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ruleStressScenarios';
import { describeSimulationFailure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/simulationFailure';
import {
    type Dollars,
    type SimInputs,
    simulate,
    simulateLiveAccount,
} from '~/lib/prop-calculator';
import { bankrollRiskFigures } from '~/lib/prop-calculator/economics';
import {
    type PortfolioTimelineInputs,
    simulatePortfolioTimeline,
} from '~/lib/prop-calculator/portfolioTimeline';

import { type packInputs, unpackInputs } from './simulationInputs';

type Packed<T extends { plan: SimInputs['plan'] }> = ReturnType<
    typeof packInputs<T>
>;
type Simulation = Packed<SimInputs>;

function base(input: Simulation) {
    return simulate(unpackInputs(input));
}

export const simulationJobs = {
    base,
    batch: (inputs: Simulation[]) => inputs.map(base),
    cashFlow: (input: Packed<PortfolioTimelineInputs>) =>
        simulatePortfolioTimeline(unpackInputs(input)),
    live: ({
        input,
        payout,
    }: {
        input: Packed<LiveToolCalculatorInputs>;
        payout: LiveToolRulebook['payout'];
    }) => {
        const model = buildLiveToolModel(unpackInputs(input), { payout });
        if (model.status !== LiveToolStatus.Modeled)
            throw new Error(
                `simulationJobs: the live stage is ${model.status} for these inputs`,
            );
        return simulateLiveAccount(model.simInputs);
    },
    optimal: ({
        accountSize,
        bankroll,
        levels,
    }: {
        accountSize: number;
        bankroll: Dollars | null;
        levels: { input: Simulation; riskPct: number }[];
    }) =>
        levels.map(({ input, riskPct }) => {
            const out = base(input);
            return {
                accountSize,
                bankroll:
                    bankroll === null
                        ? null
                        : bankrollRiskFigures(out, bankroll, input.inputs.seed),
                out,
                riskPct,
            };
        }),
    sensitivity: ({
        input,
        ratios,
        winrates,
    }: {
        input: Simulation;
        ratios: readonly number[];
        winrates: readonly number[];
    }) => {
        const inputs = unpackInputs(input);
        return winrates.flatMap((winrate) =>
            ratios.map((rr) => {
                const result = simulate({ ...inputs, rrRatio: rr, winrate });
                return {
                    evalPass: result.evalPassProbability,
                    evPerAttempt: result.expectedNetPerAttempt,
                    fundedSurvival: result.fundedSurvivalProbability,
                    monthlyNet: result.expectedMonthlyNet,
                    rr,
                    trials: inputs.trials,
                    winrate,
                };
            }),
        );
    },
    stress: (input: Simulation) => {
        const inputs = unpackInputs(input);
        return buildStressScenarios(inputs.plan).map(
            ({ isNoOp, kind, plan }) => ({
                isNoOp,
                kind,
                out: simulate({ ...inputs, plan }),
            }),
        );
    },
};

export type JobInput<K extends JobName> = Parameters<Jobs[K]>[0];
export type JobName = keyof Jobs;
export type JobReply<T> =
    | { id: number; message: string; ok: false }
    | { id: number; ok: true; value: T };
export type JobRequest = {
    [K in JobName]: { id: number; input: JobInput<K>; job: K };
}[JobName];
export type JobResult<K extends JobName> = ReturnType<Jobs[K]>;

type Jobs = typeof simulationJobs;

export function answerSimulation(
    data: JobRequest,
): JobReply<JobResult<JobName>> {
    try {
        return { id: data.id, ok: true, value: computeSimulation(data) };
    } catch (error) {
        return {
            id: data.id,
            message: describeSimulationFailure(error),
            ok: false,
        };
    }
}

function computeSimulation(data: JobRequest) {
    switch (data.job) {
        case 'base': {
            return simulationJobs.base(data.input);
        }
        case 'batch': {
            return simulationJobs.batch(data.input);
        }
        case 'cashFlow': {
            return simulationJobs.cashFlow(data.input);
        }
        case 'live': {
            return simulationJobs.live(data.input);
        }
        case 'optimal': {
            return simulationJobs.optimal(data.input);
        }
        case 'sensitivity': {
            return simulationJobs.sensitivity(data.input);
        }
        case 'stress': {
            return simulationJobs.stress(data.input);
        }
    }
}
