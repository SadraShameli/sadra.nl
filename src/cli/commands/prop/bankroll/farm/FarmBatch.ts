import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { z } from 'zod';

import { keepingRoom, tradeFilePlanResolver } from '~/cli/commands/prop/shared';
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

export class FarmBatch {
    private readonly calendars = new ReplayCalendars();

    private readonly edges = new Map<TradeReplay, readonly EdgeReport[]>();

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

    private planOf(own: FarmCellPlan): Plan {
        const key = planKeyOf(own);
        const known = this.plans.get(key);
        if (known !== undefined) return known;
        const plan = farmCellPlan(own);
        this.plans.set(key, plan);
        return plan;
    }

    private replayOf(cell: FarmCell, own: FarmCellPlan): [string, TradeReplay] {
        const file = this.fileOf(own);
        const { edgeShape, edgeShare, extraCostR, tradeCost } = cell;
        const { commission, spread, strategies, streams } = own;
        const key = JSON.stringify([
            file.alias,
            commission,
            spread,
            strategies,
            streams,
            edgeShare === 1 ? null : edgeShape,
            edgeShare,
            extraCostR,
            tradeCost,
        ]);
        let replay = this.replays.get(key);
        if (replay === undefined) {
            replay = new TradeReplay({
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
                trades: file.trades,
            });
            this.replays.set(key, replay);
        }
        return [`${key}|${planKeyOf(own)}`, replay];
    }

    farmPlansOf(cell: FarmCell): FarmPlan[] {
        return cell.plans.map((own) => {
            const plan = this.planOf(own);
            const [replayKey, replay] = this.replayOf(cell, own);
            return {
                budgetShare: own.budgetShare,
                evalsPerFreePlace:
                    own.evalsPerFreePlace ?? cell.evalsPerFreePlace,
                ...farmStagesOf(own),
                payoutLagDays: payoutLagDaysOf(own, plan),
                plan,
                replay,
                replayKey,
            };
        });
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

export function farmCellPlan(own: FarmCellPlan): Plan {
    const listed = tradeFilePlanResolver.resolveOne({
        firm: own.firm,
        variant: own.variant,
    });
    const dated =
        own.winningDays === WinningDays.Drop
            ? withoutWinningDays(listed)
            : listed;
    return keepingRoom(dated, own.fundedKeepRoom);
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

function planKeyOf(own: FarmCellPlan): string {
    const { firm, fundedKeepRoom, variant, winningDays } = own;
    return [firm, variant, winningDays, fundedKeepRoom ?? 'plan'].join('|');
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
