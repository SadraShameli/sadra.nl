import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { z } from 'zod';

import {
    askingPayoutsFrom,
    keepingRoom,
    tradeFilePlanResolver,
} from '~/cli/commands/prop/shared';
import {
    FirmId,
    type InstrumentSymbol,
    type Plan,
} from '~/lib/prop-calculator';
import {
    type FarmCell,
    type FarmCellPlan,
    farmCellSchema,
    type FarmConduct,
    farmConductOf,
    type FarmPlan,
    type FarmResult,
    FarmSegments,
    runFarm,
    type SegmentSource,
    WinningDays,
} from '~/lib/prop-calculator/farm';
import { payoutTimingOf } from '~/lib/prop-calculator/firms/PayoutTiming';
import {
    type EdgeReport,
    edgeReportsOf,
    type HistoryRange,
    parseTradeFile,
    ReplayCalendars,
    type ReplayTrade,
    TradeReplay,
} from '~/lib/prop-calculator/replay';

export interface FarmCellOutput {
    readonly conduct: FarmConduct;
    readonly edges: readonly EdgeReport[];
    readonly id: string;
    readonly result: FarmResult;
}

export interface FarmRunSettings {
    readonly blockDays: number;
    readonly evalDays: number;
    readonly horizonDays: number;
    readonly instrument: InstrumentSymbol;
    readonly range: HistoryRange;
    readonly seed: number;
    readonly startLagDays: number;
    readonly trials: number;
}

export interface TradeFileInput {
    readonly alias: string;
    readonly path: string;
}

export interface WorkerMemory {
    collect(): void;
    free(): number;
    used(): number;
}

interface LoadedTradeFile extends TradeFileInput {
    readonly sha256: string;
    readonly trades: readonly ReplayTrade[];
}

const cellLineSchema = z.string().transform((line, context): unknown => {
    try {
        return JSON.parse(line);
    } catch {
        context.addIssue({ code: 'custom', message: 'is not valid JSON' });
        return z.NEVER;
    }
});

class UsesByCell {
    private readonly cellsByKey = new Map<string, number[]>();

    constructor(keysByCell: readonly (readonly string[])[]) {
        for (const [index, keys] of keysByCell.entries()) {
            for (const key of keys) {
                const cells = this.cellsByKey.get(key);
                if (cells === undefined) this.cellsByKey.set(key, [index]);
                else cells.push(index);
            }
        }
    }

    nextFrom(index: number, key: string): null | number {
        return this.cellsByKey.get(key)?.find((cell) => cell >= index) ?? null;
    }
}

export class FarmBatch {
    private readonly calendars = new ReplayCalendars();

    private readonly edges = new WeakMap<TradeReplay, readonly EdgeReport[]>();

    private readonly plans = new Map<string, Plan>();

    private readonly replays = new Map<string, TradeReplay>();

    private readonly segments: FarmSegments;

    constructor(
        private readonly files: readonly LoadedTradeFile[],
        private readonly settings: FarmRunSettings,
    ) {
        this.segments = new FarmSegments({
            horizonDays: settings.horizonDays,
            maxEvalDays: settings.evalDays,
            seed: settings.seed,
        });
    }

    private edgesOf(plans: readonly FarmPlan[]): readonly EdgeReport[] {
        const reports = new Map<string, EdgeReport>();
        for (const { replay } of plans) {
            let own = this.edges.get(replay);
            if (own === undefined) {
                own = edgeReportsOf(replay.trades);
                this.edges.set(replay, own);
            }
            for (const report of own) reports.set(report.strategy, report);
        }
        return reports.values().toArray();
    }

    private fileOf(own: FarmCellPlan): LoadedTradeFile {
        const [only] = this.files;
        const file =
            own.trades === undefined && this.files.length === 1
                ? only
                : this.files.find(({ alias }) => alias === own.trades);
        if (file === undefined) {
            throw new Error(
                `trades "${own.trades ?? ''}" names no file; --trades has ${this.files.map(({ alias }) => alias).join(', ')}`,
            );
        }
        return file;
    }

    private makeRoom(
        index: number,
        uses: UsesByCell,
        needed: number,
        memory: WorkerMemory,
    ): void {
        if (memory.free() >= needed) return;
        memory.collect();
        while (memory.free() < needed) {
            const spare = this.segments.held
                .map((key) => ({
                    key,
                    next: uses.nextFrom(index, key) ?? index,
                }))
                .filter(({ next }) => next > index)
                .toSorted((a, b) => b.next - a.next)
                .map(({ key }) => key);
            if (spare.length === 0) return;
            this.segments.forget(spare.slice(0, Math.ceil(spare.length / 2)));
            memory.collect();
        }
    }

    private planOf(cell: FarmCell, own: FarmCellPlan): Plan {
        const key = [own.firm, own.variant, payoutKeyOf(cell, own)].join('|');
        const known = this.plans.get(key);
        if (known !== undefined) return known;
        const plan = farmCellPlan(cell, own);
        this.plans.set(key, plan);
        return plan;
    }

    private replayKeyOf(cell: FarmCell, own: FarmCellPlan): string {
        const { edgeShape, edgeShare, extraCostR, tradeCost } = cell;
        const { commission, spread, strategies, streams } = own;
        return JSON.stringify([
            this.fileOf(own).alias,
            commission,
            spread,
            strategies,
            streams,
            edgeShare === 1 ? null : edgeShape,
            edgeShare,
            extraCostR,
            tradeCost,
        ]);
    }

    private replayOf(cell: FarmCell, own: FarmCellPlan): TradeReplay {
        const key = this.replayKeyOf(cell, own);
        const known = this.replays.get(key);
        if (known !== undefined) return known;
        const { edgeShape, edgeShare, extraCostR, tradeCost } = cell;
        const { commission, spread, strategies, streams } = own;
        const replay = new TradeReplay({
            blockDays: this.settings.blockDays,
            calendars: this.calendars,
            commissionPerContract: commission,
            costBasis: tradeCost,
            edgeShape,
            edgeShare,
            extraCostR,
            fallbackInstrument: this.settings.instrument,
            range: this.settings.range,
            spread,
            strategies,
            streams,
            trades: this.fileOf(own).trades,
        });
        this.replays.set(key, replay);
        return replay;
    }

    private sourceOf(cell: FarmCell, own: FarmCellPlan): SegmentSource {
        return {
            ...farmStagesOf(own),
            payoutKey: payoutKeyOf(cell, own),
            plan: this.planOf(cell, own),
            replayKey: this.replayKeyOf(cell, own),
        };
    }

    farmPlansOf(cell: FarmCell): FarmPlan[] {
        return cell.plans.map((own) => {
            const source = this.sourceOf(cell, own);
            return {
                ...source,
                budgetShare: own.budgetShare,
                evalsPerFreePlace:
                    own.evalsPerFreePlace ?? cell.evalsPerFreePlace,
                payoutLagDays: payoutLagDaysOf(own, source.plan),
                replay: this.replayOf(cell, own),
            };
        });
    }

    *runAll(
        cells: readonly FarmCell[],
        workers: number,
        memory: WorkerMemory,
    ): Generator<FarmCellOutput> {
        const segmentUses = new UsesByCell(
            cells.map((cell) =>
                cell.plans.flatMap((own) =>
                    FarmSegments.keysOf(this.sourceOf(cell, own)),
                ),
            ),
        );
        const replayUses = new UsesByCell(
            cells.map((cell) =>
                cell.plans.map((own) => this.replayKeyOf(cell, own)),
            ),
        );
        let largestGrowth = 0;
        for (const [index, cell] of cells.entries()) {
            for (const key of this.replays.keys()) {
                if (replayUses.nextFrom(index, key) === null) {
                    this.replays.delete(key);
                }
            }
            this.segments.forget(
                this.segments.held.filter(
                    (key) => segmentUses.nextFrom(index, key) === null,
                ),
            );
            this.makeRoom(index, segmentUses, workers * largestGrowth, memory);
            const before = memory.used();
            const output = this.run(cell);
            largestGrowth = Math.max(largestGrowth, memory.used() - before);
            yield output;
        }
    }

    run(cell: FarmCell): FarmCellOutput {
        const plans = this.farmPlansOf(cell);
        const { horizonDays, seed, startLagDays, trials } = this.settings;
        return {
            conduct: farmConductOf(plans),
            edges: this.edgesOf(plans),
            id: cell.id,
            result: runFarm(
                plans,
                this.segments,
                {
                    horizonDays,
                    monthlyBudget: cell.monthlyBudget,
                    refusals: {
                        closesAccount: cell.refusalCloses,
                        share: cell.refusedShare,
                    },
                    seed,
                    startLagDays,
                },
                trials,
            ),
        };
    }
}

export function farmCellPlan(cell: FarmCell, own: FarmCellPlan): Plan {
    const listed = tradeFilePlanResolver.resolveOne({
        firm: own.firm,
        variant: own.variant,
    });
    const dated =
        own.winningDays === WinningDays.Drop
            ? withoutWinningDays(listed)
            : listed;
    return askingPayoutsFrom(
        keepingRoom(dated, own.fundedKeepRoom),
        payoutShareOf(cell, own),
    );
}

export function farmStagesOf(
    own: FarmCellPlan,
): Pick<FarmPlan, 'evaluation' | 'funded'> {
    return {
        evaluation: {
            giveUpBelowRoom: own.evalGiveUpBelow,
            risk: own.evalRisk,
        },
        funded: {
            giveUpBelowRoom: own.fundedGiveUpBelow,
            risk: own.fundedRisk,
        },
    };
}

export function loadTradeFiles(
    inputs: readonly TradeFileInput[],
): LoadedTradeFile[] {
    return inputs.map(({ alias, path }) => {
        const text = readFileSync(path, 'utf8');
        return {
            alias,
            path,
            sha256: createHash('sha256').update(text).digest('hex'),
            trades: parseTradeFile(text, path),
        };
    });
}

export function payoutLagDaysOf(own: FarmCellPlan, plan: Plan): number {
    return own.payoutLagDays ?? payoutTimingOf(plan).businessDays;
}

export function readFarmCells(text: string, source: string): FarmCell[] {
    const cells = text
        .split('\n')
        .map((line, index) => ({ line: line.trim(), number: index + 1 }))
        .filter(({ line }) => line !== '')
        .map(({ line, number }) => {
            const parsed = cellLineSchema.pipe(farmCellSchema).safeParse(line);
            if (parsed.success) return parsed.data;
            throw new TypeError(
                `${source} line ${number}: ${parsed.error.issues.map((issue) => `${issue.path.join('.')} ${issue.message}`.trim()).join('; ')}`,
            );
        });
    const ids = new Set(cells.map(({ id }) => id));
    if (ids.size !== cells.length) {
        throw new TypeError(`${source}: two cells have the same id`);
    }
    if (cells.length === 0) throw new TypeError(`${source}: no cells`);
    return cells;
}

export function readTradeFileInputs(raw: string): TradeFileInput[] {
    return raw.split(',').map((part) => {
        const separator = part.indexOf('=');
        return separator === -1
            ? { alias: 'trades', path: part.trim() }
            : {
                  alias: part.slice(0, separator).trim(),
                  path: part.slice(separator + 1).trim(),
              };
    });
}

function payoutKeyOf(cell: FarmCell, own: FarmCellPlan): string {
    return [
        own.winningDays,
        own.fundedKeepRoom ?? 'plan',
        payoutShareOf(cell, own) ?? 'plan',
    ].join('|');
}

function payoutShareOf(
    cell: FarmCell,
    own: FarmCellPlan,
): FarmCellPlan['payoutFromShare'] {
    return own.payoutFromShare ?? cell.payoutFromShare;
}

function withoutWinningDays(plan: Plan): Plan {
    if (plan.id.firm !== FirmId.FtmoFutures) {
        throw new Error(
            `winningDays "${WinningDays.Drop}" is for ${FirmId.FtmoFutures} only: ${plan.label} states its winning days`,
        );
    }
    return plan.withOverrides({
        minDaysAfterPassForPayout: 0,
        minQualifyingDayProfit: null,
    });
}
