import { defineCommand } from 'citty';

import {
    readReplayRun,
    replayArguments,
    replayHeaderLines,
    type ReplayRun,
} from '~/cli/commands/prop/replayFlags';
import {
    commissionArgument,
    monteCarloArguments,
    TablePrinter,
} from '~/cli/commands/prop/shared';
import { ui } from '~/cli/ui';
import { formatPercent } from '~/lib/format';

const command = defineCommand({
    args: {
        ...commissionArgument,
        instrument: monteCarloArguments.instrument,
        ...replayArguments,
    },
    meta: {
        description:
            'Read a trade file with the same checks as --trades and describe it per strategy',
        name: 'check',
    },
    run(context) {
        try {
            const run = readReplayRun(context.args, context.rawArgs);
            if (run === null)
                throw new TypeError('prop trades check needs --trades');
            ui.heading(run.source.path);
            for (const line of replayHeaderLines(run)) ui.muted(line);
            ui.muted(`  sha256 ${run.source.sha256}`);
            const table = new TablePrinter([
                { align: 'left', label: 'strategy', width: 32 },
                { label: 'trades', width: 8 },
                { label: 'winners', width: 9 },
                { label: 'mean R', width: 8 },
                { label: 'cost R', width: 8 },
                { label: 'worst R', width: 9 },
                { label: 'median stop', width: 12 },
            ]);
            table.printHeader();
            for (const row of tradeFileRows(run)) table.printRow(row);
        } catch (error) {
            ui.fail(error instanceof Error ? error.message : String(error));
            process.exitCode = 1;
        }
    },
});

export default command;

function tradeFileRows(run: ReplayRun): readonly string[][] {
    const { replay } = run;
    return replay.strategies.map((strategy) => {
        const trades = replay.trades.filter(
            (trade) => trade.strategy === strategy,
        );
        const count = trades.length;
        const mean = (values: readonly number[]): number =>
            values.reduce((sum, value) => sum + value, 0) / count;
        const stops = trades
            .map((trade) => trade.stopPoints)
            .toSorted((a, b) => a - b);
        return [
            strategy,
            String(count),
            formatPercent(
                trades.filter((trade) => trade.resultR > 0).length / count,
            ),
            mean(trades.map((trade) => trade.resultR)).toFixed(3),
            mean(trades.map((trade) => trade.costR)).toFixed(3),
            Math.min(...trades.map((trade) => trade.worstOpenR)).toFixed(2),
            (stops[Math.floor(count / 2)] ?? 0).toFixed(2),
        ];
    });
}
