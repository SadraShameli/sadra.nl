import { defineCommand } from 'citty';
import { readFileSync, writeFileSync } from 'node:fs';
import { z } from 'zod';

import { readEngineRef } from '~/cli/commands/prop/engineRef';
import { failureText } from '~/cli/commands/prop/engineText';
import { readPositiveNumber } from '~/cli/commands/prop/shared';
import { ui } from '~/cli/ui';
import { serializePlanId, TradingPhase } from '~/lib/prop-calculator';
import {
    type FarmCell,
    type FarmCellPlan,
    stageRiskTable,
} from '~/lib/prop-calculator/farm';
import { botConductOf } from '~/lib/prop-calculator/firms/BotConduct';

import {
    farmCellPlan,
    farmStagesOf,
    payoutLagDaysOf,
    readFarmCells,
} from './FarmBatch';

const EXPORT_VERSION = 1;

const HOW_TO_READ = {
    contracts:
        'under whole-contracts: round the risk down to whole contracts and keep to contractLimits, which some plans raise with the profit; a trade of which one contract risks more than the risk or the room is left out',
    dailyLossLimit:
        'the limit as the firm sets it, before the profit or loss of the day is added; some plans change it with the profit',
    room: 'dollars from the balance to the drawdown floor, or to the daily limit with the profit or loss of the day added, whichever is nearer, less the risk of the open trades',
    steps: 'take the highest step not above the room; above the last step the rule in risk holds: the dollars, or the share of the room',
};

const tradeFileSchema = z.object({ alias: z.string(), sha256: z.string() });

const headerSchema = z.object({
    engine: z.object({
        commit: z.string(),
        hasUncommittedChanges: z.boolean(),
    }),
    files: z.array(tradeFileSchema),
    settings: z.looseObject({}),
});

const resultSchema = z.looseObject({ id: z.string() });

const command = defineCommand({
    args: {
        cells: {
            description: 'The file with farms that was given to bankroll farm',
            required: true,
            type: 'string',
        },
        id: {
            description: 'Id of the chosen farm',
            required: true,
            type: 'string',
        },
        out: {
            description: 'File to write, JSON',
            required: true,
            type: 'string',
        },
        results: {
            description:
                'The file bankroll farm wrote with --out; its settings, trade files and engine commit and the result of the farm go into the export',
            required: true,
            type: 'string',
        },
        'room-step': {
            default: '50',
            description:
                'Dollars between two steps of the risk table. A room between two steps takes the risk of the lower one; below the first step nothing is traded; above the last step the rule itself holds',
            type: 'string',
        },
    },
    meta: {
        description:
            'Write a chosen farm as a small file for a trading bot: per plan and stage the risk for each step of room left, with the engine commit and every input it came from',
        name: 'export',
    },
    run(context) {
        try {
            const { args } = context;
            const cell = readFarmCells(
                readFileSync(args.cells, 'utf8'),
                args.cells,
            ).find(({ id }) => id === args.id);
            if (cell === undefined) {
                throw new Error(`${args.cells} has no farm ${args.id}`);
            }
            const roomStep = readPositiveNumber(args['room-step'], 'room-step');
            const { header, result } = readRun(args.results, args.id);
            const policy = {
                calculatedBy: header,
                farm: cell,
                how: HOW_TO_READ,
                plans: cell.plans.map((own) => planPolicy(cell, own, roomStep)),
                result,
                roomStep,
                version: EXPORT_VERSION,
                writtenBy: readEngineRef(),
            };
            writeFileSync(args.out, `${JSON.stringify(policy, null, 2)}\n`);
            ui.success(`wrote ${args.id} to ${args.out}`);
        } catch (error) {
            ui.fail(failureText(error));
            process.exitCode = 1;
        }
    },
});

export default command;

function planPolicy(cell: FarmCell, own: FarmCellPlan, roomStep: number) {
    const plan = farmCellPlan(cell, own);
    const { evaluation, funded } = farmStagesOf(own);
    return {
        accountSize: plan.accountSize,
        botRules: botConductOf(plan),
        contractLimits: plan.contractLimits,
        evalsPerFreePlace: own.evalsPerFreePlace ?? cell.evalsPerFreePlace,
        evaluation: plan.isInstantFunded
            ? null
            : stageRiskTable(plan, TradingPhase.Eval, evaluation, roomStep),
        firm: own.firm,
        funded: stageRiskTable(plan, TradingPhase.Funded, funded, roomStep),
        keepsRoomAfterPayout: plan.defaultRetainedCushion(),
        label: plan.label,
        payoutFromProfit: plan.minPayoutProfit,
        payoutLagDays: payoutLagDaysOf(own, plan),
        plan: serializePlanId(plan.id),
        sizing: plan.isSizedInContracts ? 'whole-contracts' : 'money',
        spread: own.spread,
        strategies: own.strategies ?? null,
        streams: own.streams,
        trades: own.trades ?? null,
    };
}

function readRun(path: string, id: string) {
    const [first = '', ...lines] = readFileSync(path, 'utf8').split('\n');
    const header = headerSchema.parse(JSON.parse(first));
    for (const line of lines) {
        if (line === '') continue;
        const result = resultSchema.parse(JSON.parse(line));
        if (result.id === id) return { header, result };
    }
    throw new Error(`${path} has no result of farm ${id}`);
}
