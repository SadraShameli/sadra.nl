import type { ArgsDef } from 'citty';

import { defineCommand } from 'citty';
import { spawn } from 'node:child_process';
import {
    appendFileSync,
    existsSync,
    readFileSync,
    writeFileSync,
} from 'node:fs';
import { availableParallelism, freemem, loadavg } from 'node:os';
import { createInterface } from 'node:readline';
import { z } from 'zod';

import { readEngineRef } from '~/cli/commands/prop/engineRef';
import { failureText } from '~/cli/commands/prop/engineText';
import { edgeLine } from '~/cli/commands/prop/replayFlags';
import {
    formatCurrencyWithSe,
    monteCarloArguments,
    readInteger,
    readNonNegativeInteger,
    readPositiveInteger,
    TablePrinter,
} from '~/cli/commands/prop/shared';
import { ui } from '~/cli/ui';
import {
    formatCurrency,
    formatExactPercent,
    formatPercent,
    formatSimulatedShare,
    formatSimulatedShareWithError,
} from '~/lib/format';
import {
    dayNumberOf,
    InstrumentSymbol,
    TRADING_DAYS_PER_YEAR,
} from '~/lib/prop-calculator';
import { type FarmCell } from '~/lib/prop-calculator/farm';
import { DEFAULT_BLOCK_DAYS } from '~/lib/prop-calculator/replay';

import {
    FarmBatch,
    type FarmCellOutput,
    type FarmRunSettings,
    loadTradeFiles,
    readFarmCells,
    readTradeFileInputs,
} from './FarmBatch';
import { farmShards } from './farmShards';

const farmArguments = {
    'block-days': {
        default: String(DEFAULT_BLOCK_DAYS),
        description:
            'Length in trading days of the blocks of real history a year is put together from',
        type: 'string',
    },
    cells: {
        description:
            'File with one farm per line, as JSON: {"id":"a","monthlyBudget":1500,"edgeShare":0.5,"refusedShare":0.1,"plans":[{"firm":"lucid","variant":"flex","evalRisk":{"dollars":200},"fundedRisk":{"roomShare":0.35},"commission":1.74}]}. Optional per farm: edgeShape, tradeCost, extraCostR, refusalCloses, evalsPerFreePlace, payoutFromShare (a payout is asked from a profit of this share of the account, or from the minimum of the plan when that is more). Optional per plan: budgetShare, strategies, spread, streams, trades (file alias), evalGiveUpBelow, fundedGiveUpBelow, fundedKeepRoom (dollars above the floor that a payout leaves in the account; by default the plan of this engine keeps its whole drawdown, which no firm asks), payoutFromShare (instead of the one of the farm), payoutLagDays (trading days from the request of a payout to its money; by default what the firm writes, else 0), winningDays',
        required: true,
        type: 'string',
    },
    'eval-days': {
        default: String(TRADING_DAYS_PER_YEAR),
        description: 'Trading days after which an evaluation is given up',
        type: 'string',
    },
    'horizon-days': {
        default: String(TRADING_DAYS_PER_YEAR),
        description:
            'Trading days from a cold start; only cash paid in or out by then counts',
        type: 'string',
    },
    instrument: {
        default: InstrumentSymbol.MNQ,
        description:
            'Instrument of the trades that name none in the file, for the size of one contract',
        options: Object.values(InstrumentSymbol),
        type: 'enum',
    },
    out: {
        description:
            'File for the results, one JSON line per farm after a first line with the run settings. A run into an existing file goes on where it stopped, if the settings are the same',
        type: 'string',
    },
    seed: monteCarloArguments.seed,
    'start-lag-days': {
        default: '0',
        description:
            'Trading days between a purchase or a pass and the first trading day of the account',
        type: 'string',
    },
    trades: {
        description:
            'Trade file, or several as alias=path separated by commas (futures=a.csv,cfd=b.csv)',
        required: true,
        type: 'string',
    },
    'trades-from': {
        description: 'First session date of the history (YYYY-MM-DD)',
        required: true,
        type: 'string',
    },
    'trades-to': {
        description: 'Last session date of the history (YYYY-MM-DD)',
        required: true,
        type: 'string',
    },
    trials: monteCarloArguments.trials,
    worker: {
        default: false,
        description:
            'Set by the command itself for its worker processes, which read the ids of their farms from their input',
        type: 'boolean',
    },
} satisfies ArgsDef;

const command = defineCommand({
    args: farmArguments,
    meta: {
        description:
            'Spend a monthly budget on accounts at several plans and firms that trade a trade file on the same dates: fees on their real days, limits per person, refused payouts, and the chance of a losing month to year',
        name: 'farm',
    },
    async run(context) {
        try {
            const { args } = context;
            const settings: FarmRunSettings = {
                blockDays: readPositiveInteger(
                    args['block-days'],
                    'block-days',
                ),
                evalDays: readPositiveInteger(args['eval-days'], 'eval-days'),
                horizonDays: readPositiveInteger(
                    args['horizon-days'],
                    'horizon-days',
                ),
                instrument: args.instrument,
                range: {
                    firstDay: dayNumberOf(args['trades-from']),
                    lastDay: dayNumberOf(args['trades-to']),
                },
                seed: readInteger(args.seed, 'seed'),
                startLagDays: readNonNegativeInteger(
                    args['start-lag-days'],
                    'start-lag-days',
                ),
                trials: readPositiveInteger(args.trials, 'trials'),
            };
            const files = loadTradeFiles(readTradeFileInputs(args.trades));
            const cells = readFarmCells(
                readFileSync(args.cells, 'utf8'),
                args.cells,
            );
            if (args.worker) {
                const { ids, workers } = workSchema.parse(
                    JSON.parse(readFileSync(0, 'utf8')),
                );
                const byId = new Map(cells.map((cell) => [cell.id, cell]));
                const own = ids.map((id) => {
                    const cell = byId.get(id);
                    if (cell === undefined) throw new Error(`no farm ${id}`);
                    return cell;
                });
                const batch = new FarmBatch(files, settings);
                const { gc } = globalThis;
                if (gc === undefined) {
                    throw new Error('a worker needs --expose-gc');
                }
                const outputs = batch.runAll(own, workers, {
                    collect: () => {
                        gc();
                    },
                    free: freemem,
                    used: () => process.memoryUsage.rss(),
                });
                for (const output of outputs) {
                    process.stdout.write(`${JSON.stringify(output)}\n`);
                }
                return;
            }
            const header: RunHeader = {
                engine: readEngineRef(),
                files: files.map(({ alias, sha256 }) => ({ alias, sha256 })),
                settings,
            };
            const done = readDoneIds(args.out, header);
            const open = cells.filter(({ id }) => !done.has(id));
            const [first] = open;
            if (first !== undefined && open.length === 1) {
                const output = new FarmBatch(files, settings).run(first);
                if (args.out !== undefined) {
                    writeResult(args.out, JSON.stringify(output));
                }
                printFarm(first, output, settings);
                return;
            }
            const startedAt = performance.now();
            const workers = Math.min(open.length, freeCores());
            await runWorkers(
                context.rawArgs,
                farmShards(open, workers),
                args.out,
            );
            const seconds = (performance.now() - startedAt) / 1000;
            ui.success(
                `${open.length} farm(s) in ${seconds.toFixed(1)} s on ${workers} process(es), ${((seconds * workers) / Math.max(1, open.length)).toFixed(2)} core seconds each${done.size > 0 ? `; ${done.size} were already in ${args.out ?? ''}` : ''}`,
            );
        } catch (error) {
            ui.fail(failureText(error));
            process.exitCode = 1;
        }
    },
});

export default command;

interface RunHeader {
    readonly engine: ReturnType<typeof readEngineRef>;
    readonly files: readonly { alias: string; sha256: string }[];
    readonly settings: FarmRunSettings;
}

const resultLineSchema = z.looseObject({ id: z.string() });
const workSchema = z.object({
    ids: z.array(z.string()),
    workers: z.number().int().positive(),
});

function freeCores(): number {
    const [busy = 0] = loadavg();
    return Math.max(1, availableParallelism() - Math.round(busy));
}

function printFarm(
    cell: FarmCell,
    { conduct, edges, result }: FarmCellOutput,
    settings: FarmRunSettings,
): void {
    ui.heading(
        `${cell.id}: ${cell.monthlyBudget === null ? 'no budget limit' : `${formatCurrency(cell.monthlyBudget)} a month`}, ${settings.horizonDays} trading days from a cold start`,
    );
    ui.muted(
        `  ${settings.trials} trials, seed ${settings.seed}, blocks of ${settings.blockDays} days; edge share ${cell.edgeShare}${cell.edgeShare < 1 ? ` (${cell.edgeShape})` : ''}; ${formatExactPercent(cell.refusedShare)} of payouts refused${cell.refusedShare > 0 && cell.refusalCloses ? ', which closes the account' : ''}`,
    );
    ui.muted(`  this way of trading is ${conduct.verdict} by the firms`);
    for (const note of conduct.notes) ui.muted(`    ${note}`);
    for (const report of edges) ui.muted(edgeLine(report));
    const { losing, signals } = result;
    const table = new TablePrinter([
        { align: 'left', label: '', width: 34 },
        { label: '', width: 0 },
    ]);
    const taken = `on ${formatPercent(signals.taken)} of signals`;
    const rows: readonly (readonly [string, string])[] = [
        [
            'net a month, mean',
            `${formatCurrencyWithSe(result.netPerMonth.value, result.netPerMonth.standardError)} ${taken}`,
        ],
        [
            'net a month, P10 / median / P90',
            `${[result.netPerMonthP10, result.netPerMonthP50, result.netPerMonthP90].map((net) => formatCurrency(net)).join(' / ')} ${taken}`,
        ],
        [
            'fees a month',
            `${formatCurrency(result.spentPerMonth)}${result.unspentShare === null ? '' : `, ${formatPercent(result.unspentShare)} of the budget unspent`}`,
        ],
        ['payouts a month', formatCurrency(result.paidPerMonth)],
        [
            'losing month / after month 3',
            `${formatSimulatedShare(losing.month, settings.trials)} / ${formatSimulatedShare(losing.monthAfterFirstQuarter, settings.trials)}`,
        ],
        [
            'losing quarter / half year',
            `${formatSimulatedShare(losing.quarter, settings.trials)} / ${formatSimulatedShare(losing.halfYear, settings.trials)}`,
        ],
        [
            'losing year',
            formatSimulatedShareWithError(
                losing.year.value,
                losing.year.standardError,
                settings.trials,
            ),
        ],
        [
            'reserve needed, median / P95',
            `${formatCurrency(result.reserveP50)} / ${formatCurrency(result.reserveP95)}`,
        ],
        [
            'days to the first payout, median',
            result.firstPayoutDayP50 === null
                ? 'none in half of the runs'
                : String(result.firstPayoutDayP50),
        ],
        [
            'no payout at all',
            formatSimulatedShare(result.noPayoutShare, settings.trials),
        ],
        ['funded accounts held, mean', result.fundedAccountsHeld.toFixed(2)],
        [
            'most accounts lost on one day, mean',
            result.mostLostInOneDay.toFixed(2),
        ],
        [
            'signals not placed',
            `one contract risks more than asked ${formatPercent(signals.belowOneContract)}, no room ${formatPercent(signals.noRoom)}, day over ${formatPercent(signals.dayOver)}`,
        ],
    ];
    for (const row of rows) table.printRow(row);
    const plans = new TablePrinter([
        { align: 'left', label: 'plan', width: 36 },
        ...[
            'bought',
            'retried',
            'passed',
            'funded',
            'lost funded',
            'payouts',
            'refused',
            'fees',
            'paid out',
        ].map((label) => ({ label, width: 11 })),
    ]);
    plans.printHeader();
    for (const own of result.perPlan) {
        plans.printRow([
            own.plan,
            own.bought.toFixed(1),
            own.retried.toFixed(1),
            own.passed.toFixed(1),
            own.funded.toFixed(1),
            own.fundedLost.toFixed(1),
            own.payouts.toFixed(1),
            own.refused.toFixed(1),
            formatCurrency(own.spent),
            formatCurrency(own.paid),
        ]);
    }
}

function readDoneIds(
    out: string | undefined,
    header: RunHeader,
): ReadonlySet<string> {
    if (out === undefined) return new Set();
    const headerLine = JSON.stringify(header);
    if (!existsSync(out)) {
        writeFileSync(out, `${headerLine}\n`);
        return new Set();
    }
    const [firstLine, ...lines] = readFileSync(out, 'utf8').split('\n');
    if (firstLine !== headerLine) {
        throw new Error(
            `${out} holds results of another run (other settings, trade file or engine commit): give another --out`,
        );
    }
    return new Set(
        lines
            .filter((line) => line !== '')
            .map((line) => resultLineSchema.parse(JSON.parse(line)).id),
    );
}

async function runWorkers(
    rawArguments: readonly string[],
    shards: readonly (readonly FarmCell[])[],
    out: string | undefined,
): Promise<void> {
    const [node, entry] = process.argv;
    if (node === undefined || entry === undefined) {
        throw new Error('Cannot find the command to start worker processes');
    }
    await Promise.all(
        shards.map(async (cells, index) => {
            const child = spawn(
                node,
                [
                    ...process.execArgv,
                    '--expose-gc',
                    entry,
                    'prop',
                    'bankroll',
                    'farm',
                    ...rawArguments,
                    '--worker',
                ],
                { stdio: ['pipe', 'pipe', 'inherit'] },
            );
            const work: z.input<typeof workSchema> = {
                ids: cells.map(({ id }) => id),
                workers: shards.length,
            };
            child.stdin.end(JSON.stringify(work));
            const exit = new Promise<number>((resolve, reject) => {
                child.once('error', reject);
                child.once('close', (code) => {
                    resolve(code ?? 1);
                });
            });
            const lines = createInterface({ input: child.stdout });
            for await (const line of lines) {
                if (line.startsWith('{')) writeResult(out, line);
                else ui.fail(line);
            }
            const code = await exit;
            if (code !== 0) {
                throw new Error(`worker ${index} stopped with code ${code}`);
            }
        }),
    );
}

function writeResult(out: string | undefined, line: string): void {
    if (out === undefined) process.stdout.write(`${line}\n`);
    else appendFileSync(out, `${line}\n`);
}
